"use client"
import { useActionState, useState } from "react"
import { login } from "@/lib/admin-auth-actions"

export function LoginForm() {
  const [state, action, pending] = useActionState(login, {})
  const [show, setShow] = useState(false)
  return (
    <form action={action} className="form">
      <div className="field"><label htmlFor="email">Email</label><input id="email" name="email" type="text" inputMode="email" autoComplete="username" autoCapitalize="none" spellCheck={false} required defaultValue={state.email} /></div>
      <div className="field">
        <label htmlFor="password">Password</label>
        <div style={{ position: "relative" }}>
          <input id="password" name="password" type={show ? "text" : "password"} autoComplete="current-password" required style={{ paddingRight: "4.5rem" }} />
          <button type="button" onClick={() => setShow((v) => !v)} style={{ position: "absolute", right: 8, top: 8, height: 34, padding: "0 .7rem", border: 0, borderRadius: 999, background: "color-mix(in oklab, var(--ink) 7%, transparent)", fontWeight: 700, fontSize: ".8rem", cursor: "pointer" }}>{show ? "Hide" : "Show"}</button>
        </div>
      </div>
      {state.error && <p className="alert" role="alert">{state.error}</p>}
      <button className="btn block" disabled={pending} style={{ minHeight: 54 }}>{pending ? "Signing in…" : "Sign in"}</button>
    </form>
  )
}
