"use client"

import Link from "next/link"
import { useActionState, useState } from "react"
import { signIn, signUp, type AuthState } from "@/lib/customer-actions"

function Password({ id, autoComplete }: { id: string; autoComplete: string }) {
  const [show, setShow] = useState(false)
  return (
    <div className="o-auth-field">
      <label htmlFor={id}>Password</label>
      <div className="o-auth-pass">
        <input id={id} name="password" type={show ? "text" : "password"} autoComplete={autoComplete} required minLength={autoComplete === "new-password" ? 8 : undefined} placeholder={autoComplete === "new-password" ? "At least 8 characters" : "Your password"} />
        <button type="button" onClick={() => setShow(!show)} aria-label={show ? "Hide password" : "Show password"} aria-pressed={show}>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" aria-hidden="true">
            <path d="M2.5 12s3.5-6.5 9.5-6.5S21.5 12 21.5 12s-3.5 6.5-9.5 6.5S2.5 12 2.5 12z" /><circle cx="12" cy="12" r="3" />{show ? null : <path d="M4 20 20 4" />}
          </svg>
        </button>
      </div>
    </div>
  )
}

const COPY = {
  signin: { title: "Welcome back", lede: "Sign in to book faster and see all your bookings.", cta: "Sign in", busy: "Signing in…" },
  signup: { title: "Create your account", lede: "Save your details once, then book every Saturday in a few taps.", cta: "Create account", busy: "Creating…" },
}

/** Sign in and sign up on one card, with the switch between them. */
export function AuthPanel({ initial, next }: { initial: "signin" | "signup"; next: string }) {
  const [view, setView] = useState(initial)
  const [inState, inAction, inPending] = useActionState<AuthState, FormData>(signIn, {})
  const [upState, upAction, upPending] = useActionState<AuthState, FormData>(signUp, {})
  const copy = COPY[view]
  return (
    <section className="o-auth" data-view={view}>
      <div className="o-auth-panel">
        <h1 className="o-auth-title">{copy.title}</h1>
        <p className="o-auth-lede">{copy.lede}</p>
        <div className="o-auth-switch" role="tablist" aria-label="Account">
          <button type="button" role="tab" aria-selected={view === "signin"} onClick={() => setView("signin")}>Sign in</button>
          <button type="button" role="tab" aria-selected={view === "signup"} onClick={() => setView("signup")}>Sign up</button>
        </div>
        {view === "signin" ? (
          <form key="signin" action={inAction} className="o-auth-form">
            <input type="hidden" name="next" value={next} />
            <div className="o-auth-field"><label htmlFor="in-email">Email</label><input id="in-email" name="email" type="email" autoComplete="email" required defaultValue={inState.email} placeholder="you@example.com" /></div>
            <Password id="in-pass" autoComplete="current-password" />
            {inState.error ? <p className="o-auth-error" role="alert">{inState.error}</p> : null}
            <button type="submit" className="o-auth-submit" disabled={inPending}>{inPending ? copy.busy : copy.cta}</button>
          </form>
        ) : (
          <form key="signup" action={upAction} className="o-auth-form">
            <input type="hidden" name="next" value={next} />
            <div className="o-auth-field"><label htmlFor="up-name">Full name</label><input id="up-name" name="name" autoComplete="name" required defaultValue={upState.name} /></div>
            <div className="o-auth-field"><label htmlFor="up-email">Email</label><input id="up-email" name="email" type="email" autoComplete="email" required defaultValue={upState.email} placeholder="you@example.com" /></div>
            <div className="o-auth-field"><label htmlFor="up-phone">Phone (WhatsApp)</label><input id="up-phone" name="phone" type="tel" inputMode="tel" autoComplete="tel" defaultValue={upState.phone} /></div>
            <Password id="up-pass" autoComplete="new-password" />
            {upState.error ? <p className="o-auth-error" role="alert">{upState.error}</p> : null}
            <button type="submit" className="o-auth-submit" disabled={upPending}>{upPending ? copy.busy : copy.cta}</button>
          </form>
        )}
        <p className="o-auth-guest">No account needed to book.<br /><Link href="/menu">Book as a guest</Link></p>
      </div>
    </section>
  )
}
