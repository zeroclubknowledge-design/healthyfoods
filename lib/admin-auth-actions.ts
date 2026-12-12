"use server"

import { headers } from "next/headers"
import { redirect } from "next/navigation"
import { clearLoginFailures, endSession, loginLocked, recordLoginFailure, startSession, verifyPassword } from "./auth"
import { sql } from "./db"

export async function login(_prev: { error?: string; email?: string }, form: FormData): Promise<{ error?: string; email?: string }> {
  const email = String(form.get("email") ?? "").trim().toLowerCase()
  const password = String(form.get("password") ?? "")
  const h = await headers()
  const key = `${(h.get("x-forwarded-for") || "local").split(",")[0].trim()}|${email}`
  if (loginLocked(key)) return { error: "Too many tries. Please wait 15 minutes and try again.", email }
  const rows = await sql<{ id: number; password_hash: string }[]>`SELECT id, password_hash FROM admins WHERE lower(email) = ${email}`
  const ok = rows[0] ? await verifyPassword(password, rows[0].password_hash) : false
  if (!ok) {
    recordLoginFailure(key)
    await new Promise((r) => setTimeout(r, 400))
    return { error: "That email and password don’t match.", email }
  }
  clearLoginFailures(key)
  await startSession(rows[0].id)
  redirect("/admin")
}

export async function logout() {
  await endSession()
  redirect("/admin/login")
}
