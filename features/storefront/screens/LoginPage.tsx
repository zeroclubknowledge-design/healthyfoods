"use client"

import { useState, useActionState } from "react"
import Link from "next/link"
import { login, signUp } from "@/features/storefront/lib/data/user"

type View = "signin" | "signup"

const COPY: Record<View, { title: string; lede: string; cta: string; busy: string }> = {
  signin: { title: "Welcome back", lede: "Sign in to see your orders and check out faster.", cta: "Sign in", busy: "Signing in…" },
  signup: { title: "Create your account", lede: "Save your address once and order in a few taps every week.", cta: "Create account", busy: "Creating account…" },
}

function Eye({ off }: { off: boolean }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M2.5 12s3.5-6.5 9.5-6.5 9.5 6.5 9.5 6.5-3.5 6.5-9.5 6.5S2.5 12 2.5 12z" />
      <circle cx="12" cy="12" r="2.8" />
      {off ? <path d="M4 4l16 16" /> : null}
    </svg>
  )
}

function Field({ id, label, ...input }: { id: string; label: string } & React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <div className="o-auth-field">
      <label htmlFor={id}>{label}</label>
      <input id={id} {...input} />
    </div>
  )
}

function PasswordField({ id, autoComplete }: { id: string; autoComplete: string }) {
  const [shown, setShown] = useState(false)
  return (
    <div className="o-auth-field">
      <label htmlFor={id}>Password</label>
      <div className="o-auth-pass">
        <input id={id} name="password" type={shown ? "text" : "password"} autoComplete={autoComplete} required minLength={autoComplete === "new-password" ? 8 : undefined} />
        <button type="button" onClick={() => setShown((s) => !s)} aria-label={shown ? "Hide password" : "Show password"} aria-pressed={shown}>
          <Eye off={shown} />
        </button>
      </div>
    </div>
  )
}

const PERKS = ["Pay Monday to Friday, eat fresh on Saturday", "Your address saved for every order", "Track this week's order and past ones"]

export default function LoginPage() {
  const [view, setView] = useState<View>("signin")
  const [signinError, signinAction, isSigninPending] = useActionState(login, null)
  const [signupError, signupAction, isSignupPending] = useActionState(signUp, null)
  const copy = COPY[view]
  // Keep what was typed when an attempt fails (React resets forms after an action).
  const [email, setEmail] = useState("")
  const raw = view === "signin" ? signinError : signupError
  const error = raw && /authentication failed/i.test(String(raw)) ? "That email and password don’t match. Please try again." : raw
  const pending = view === "signin" ? isSigninPending : isSignupPending

  return (
    <section className="o-auth" data-view={view}>
      <aside className="o-auth-brand" aria-hidden="true">
        <img src="/brand/healthy-foods-logo.png" alt="" className="o-auth-logo" />
        <p className="o-auth-tagline">Fresh meals,<br /><b>cooked every Saturday.</b></p>
        <ul>
          {PERKS.map((perk) => (
            <li key={perk}>
              <span><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5" /></svg></span>
              {perk}
            </li>
          ))}
        </ul>
      </aside>

      <div className="o-auth-panel">
        <h1 className="o-auth-title">{copy.title}</h1>
        <p className="o-auth-lede">{copy.lede}</p>

        <div className="o-auth-switch" role="tablist" aria-label="Account">
          {(["signin", "signup"] as View[]).map((v) => (
            <button key={v} type="button" role="tab" aria-selected={view === v} onClick={() => setView(v)}>
              {v === "signin" ? "Sign in" : "Create account"}
            </button>
          ))}
        </div>

        {view === "signin" ? (
          <form key="signin" action={signinAction} className="o-auth-form">
            <Field id="email" name="email" label="Email" type="email" inputMode="email" autoComplete="email" placeholder="you@example.com" required value={email} onChange={(e) => setEmail(e.target.value)} />
            <PasswordField id="password" autoComplete="current-password" />
            {error ? <p className="o-auth-error" role="alert">{error}</p> : null}
            <button type="submit" className="o-auth-submit" disabled={pending}>{pending ? copy.busy : copy.cta}</button>
          </form>
        ) : (
          <form key="signup" action={signupAction} className="o-auth-form">
            <Field id="signup-name" name="name" label="Full name" autoComplete="name" placeholder="Your name" required />
            <Field id="signup-email" name="email" label="Email" type="email" inputMode="email" autoComplete="email" placeholder="you@example.com" required value={email} onChange={(e) => setEmail(e.target.value)} />
            <Field id="signup-phone" name="phone" label="Phone number" type="tel" inputMode="tel" autoComplete="tel" placeholder="080 0000 0000" required />
            <PasswordField id="signup-password" autoComplete="new-password" />
            {error ? <p className="o-auth-error" role="alert">{error}</p> : null}
            <button type="submit" className="o-auth-submit" disabled={pending}>{pending ? copy.busy : copy.cta}</button>
          </form>
        )}

        <p className="o-auth-guest">
          Just ordering? You don&rsquo;t need an account. <Link href="/menu">See this week&rsquo;s menu</Link>
        </p>
      </div>
    </section>
  )
}
