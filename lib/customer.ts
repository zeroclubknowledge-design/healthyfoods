import { createHmac, timingSafeEqual } from "node:crypto"
import { cookies } from "next/headers"
import { cache } from "react"
import { sql } from "./db"

const COOKIE = "hf_user"
const MAX_AGE = 60 * 60 * 24 * 60 // two months

function secret() {
  const value = process.env.SESSION_SECRET?.trim()
  if (value && value.length >= 32) return value
  if (process.env.NODE_ENV === "production") throw new Error("SESSION_SECRET (32+ characters) is required")
  return "healthy-foods-local-development-secret-only"
}
// "customer." is part of what is signed, so a customer cookie can never pass as an admin one, or the other way round.
const sign = (value: string) => createHmac("sha256", secret()).update(`customer.${value}`).digest("base64url")

export async function startCustomerSession(id: number) {
  const expires = Math.floor(Date.now() / 1000) + MAX_AGE
  const value = `${id}.${expires}`
  ;(await cookies()).set(COOKIE, `${value}.${sign(value)}`, {
    httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", path: "/", maxAge: MAX_AGE,
  })
}

export async function endCustomerSession() {
  ;(await cookies()).delete(COOKIE)
}

export type Customer = { id: number; name: string; email: string; phone: string; address: string; photo_url: string; notifications_seen_at: string }

/** The signed-in customer, or null. */
export const currentCustomer = cache(async (): Promise<Customer | null> => {
  const raw = (await cookies()).get(COOKIE)?.value
  if (!raw) return null
  const [id, expires, mac] = raw.split(".")
  if (!id || !expires || !mac) return null
  const expected = sign(`${id}.${expires}`)
  if (mac.length !== expected.length || !timingSafeEqual(Buffer.from(mac), Buffer.from(expected))) return null
  if (Number(expires) < Date.now() / 1000) return null
  const rows = await sql<Customer[]>`SELECT id, name, email, phone, address, photo_url, notifications_seen_at FROM customers WHERE id = ${Number(id)}`
  return rows[0] ?? null
})
