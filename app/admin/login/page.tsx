import type { Metadata } from "next"
import { redirect } from "next/navigation"
import { currentAdmin } from "@/lib/auth"
import { LoginForm } from "./form"

export const metadata: Metadata = { title: { absolute: "Sign in · Healthyfoods Dashboard" }, robots: { index: false } }
export const dynamic = "force-dynamic"

export default async function AdminLogin() {
  if (await currentAdmin()) redirect("/admin")
  return (
    <main style={{ minHeight: "100dvh", display: "grid", placeItems: "center", padding: "1.5rem", background: "radial-gradient(circle at 80% 0%, color-mix(in oklab, var(--green) 14%, transparent), transparent 50%), var(--bg)" }}>
      <div className="card" style={{ width: "100%", maxWidth: 420, padding: "clamp(1.5rem, 5vw, 2.5rem)" }}>
        <img src="/brand/healthy-foods-logo.png" alt="Healthy Foods" style={{ height: 48, width: "auto", marginBottom: "1.5rem" }} />
        <h1 style={{ margin: 0, fontSize: "1.6rem", letterSpacing: "-.02em" }}>Healthyfoods Dashboard</h1>
        <p className="muted" style={{ margin: ".3rem 0 1.5rem" }}>Sign in to manage meals, bookings, the blog and videos.</p>
        <LoginForm />
      </div>
    </main>
  )
}
