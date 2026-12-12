"use server"

import { redirect } from "next/navigation"
import { clearLoginFailures, hashPassword, loginLocked, recordLoginFailure, verifyPassword } from "./auth"
import { sql } from "./db"
import { endCustomerSession, startCustomerSession } from "./customer"

export type AuthState = { error?: string; email?: string; name?: string; phone?: string }
const str = (form: FormData, key: string) => String(form.get(key) ?? "").trim()
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
/** Only go back to a page on this site. */
const back = (form: FormData) => { const n = str(form, "next"); return n.startsWith("/") && !n.startsWith("//") ? n : "/account" }

export async function signIn(_prev: AuthState, form: FormData): Promise<AuthState> {
  const email = str(form, "email").toLowerCase()
  const password = String(form.get("password") ?? "")
  const key = `customer:${email}`
  if (!EMAIL.test(email) || !password) return { error: "Enter your email and password.", email }
  if (loginLocked(key)) return { error: "Too many tries. Please wait 15 minutes and try again.", email }
  const [row] = await sql<{ id: number; password_hash: string }[]>`SELECT id, password_hash FROM customers WHERE email = ${email}`
  if (!row || !(await verifyPassword(password, row.password_hash))) {
    recordLoginFailure(key)
    await new Promise((r) => setTimeout(r, 400))
    return { error: "That email and password don't match.", email }
  }
  clearLoginFailures(key)
  await startCustomerSession(row.id)
  redirect(back(form))
}

export async function signUp(_prev: AuthState, form: FormData): Promise<AuthState> {
  const name = str(form, "name").slice(0, 120)
  const email = str(form, "email").toLowerCase().slice(0, 200)
  const phone = str(form, "phone").slice(0, 40)
  const password = String(form.get("password") ?? "")
  const keep = { name, email, phone }
  if (!name) return { ...keep, error: "Enter your name." }
  if (!EMAIL.test(email)) return { ...keep, error: "Enter a valid email address." }
  if (password.length < 8) return { ...keep, error: "Use at least 8 characters for your password." }
  if (password.length > 200) return { ...keep, error: "That password is too long." }
  const hash = await hashPassword(password)
  const [row] = await sql<{ id: number }[]>`
    INSERT INTO customers (name, email, phone, password_hash) VALUES (${name}, ${email}, ${phone}, ${hash})
    ON CONFLICT (email) DO NOTHING RETURNING id`
  if (!row) return { ...keep, error: "There's already an account with that email. Sign in instead." }
  await startCustomerSession(row.id)
  redirect(back(form))
}

export async function signOut() {
  await endCustomerSession()
  redirect("/")
}
