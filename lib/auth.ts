import { createHmac, randomBytes, scrypt as scryptCb, timingSafeEqual } from "node:crypto"
import { promisify } from "node:util"
import { cookies } from "next/headers"
import { redirect } from "next/navigation"
import { sql } from "./db"

const scrypt = promisify(scryptCb) as (password: string, salt: Buffer, keylen: number, options: { N: number; r: number; p: number }) => Promise<Buffer>
const COOKIE = "hf_admin"
const MAX_AGE = 60 * 60 * 24 * 14 // two weeks

function secret() {
  const value = process.env.SESSION_SECRET?.trim()
  if (value && value.length >= 32) return value
  if (process.env.NODE_ENV === "production") throw new Error("SESSION_SECRET (32+ characters) is required")
  return "healthy-foods-local-development-secret-only"
}

/** "scrypt$N$r$p$salt$hash", all base64. Same format as scripts/hash-password.mjs. */
export async function hashPassword(password: string) {
  const salt = randomBytes(16)
  const N = 16384, r = 8, p = 1
  const hash = await scrypt(password, salt, 32, { N, r, p })
  return `scrypt$${N}$${r}$${p}$${salt.toString("base64")}$${hash.toString("base64")}`
}

export async function verifyPassword(password: string, stored: string) {
  const [kind, N, r, p, salt, hash] = String(stored).split("$")
  if (kind !== "scrypt" || !salt || !hash) return false
  const expected = Buffer.from(hash, "base64")
  const actual = await scrypt(password, Buffer.from(salt, "base64"), expected.length, { N: Number(N), r: Number(r), p: Number(p) })
  return actual.length === expected.length && timingSafeEqual(actual, expected)
}

function sign(value: string) {
  return createHmac("sha256", secret()).update(value).digest("base64url")
}

export async function startSession(adminId: number) {
  const expires = Math.floor(Date.now() / 1000) + MAX_AGE
  const value = `${adminId}.${expires}`
  ;(await cookies()).set(COOKIE, `${value}.${sign(value)}`, {
    httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", path: "/", maxAge: MAX_AGE,
  })
}

export async function endSession() {
  ;(await cookies()).delete(COOKIE)
}

export type Admin = { id: number; name: string; email: string }

/** The signed-in admin, or null. */
export async function currentAdmin(): Promise<Admin | null> {
  const raw = (await cookies()).get(COOKIE)?.value
  if (!raw) return null
  const [id, expires, mac] = raw.split(".")
  if (!id || !expires || !mac) return null
  const expected = sign(`${id}.${expires}`)
  if (mac.length !== expected.length || !timingSafeEqual(Buffer.from(mac), Buffer.from(expected))) return null
  if (Number(expires) < Date.now() / 1000) return null
  const rows = await sql<Admin[]>`SELECT id, name, email FROM admins WHERE id = ${Number(id)}`
  return rows[0] ?? null
}

/** For admin pages and actions: the admin, or a redirect to the sign-in page. */
export async function requireAdmin(): Promise<Admin> {
  const admin = await currentAdmin()
  if (!admin) redirect("/admin/login")
  return admin
}

// Slow down password guessing: a short pause on every failure, and a lockout after many tries.
const failures = new Map<string, { count: number; until: number }>()
export function loginLocked(key: string) {
  const entry = failures.get(key)
  return Boolean(entry && entry.count >= 8 && entry.until > Date.now())
}
export function recordLoginFailure(key: string) {
  const entry = failures.get(key) ?? { count: 0, until: 0 }
  entry.count += 1
  entry.until = Date.now() + 15 * 60 * 1000
  failures.set(key, entry)
}
export function clearLoginFailures(key: string) {
  failures.delete(key)
}
