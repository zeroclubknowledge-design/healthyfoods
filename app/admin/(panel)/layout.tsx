import type { Metadata } from "next"
import "../admin.css"
import { AdminNav } from "@/components/admin/nav"
import { logout } from "@/lib/admin-auth-actions"
import { requireAdmin } from "@/lib/auth"

export const metadata: Metadata = { title: { absolute: "Healthyfoods Dashboard", template: "%s · Healthyfoods Dashboard" }, robots: { index: false } }
export const dynamic = "force-dynamic"

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const admin = await requireAdmin()
  return (
    <div className="adm">
      <aside className="adm-side">
        <div className="top">
          <a href="/admin"><img src="/brand/healthy-foods-logo.png" alt="Healthyfoods Dashboard" /></a>
          <form action={logout} className="out"><button className="btn ghost sm">Sign out</button></form>
        </div>
        <AdminNav />
        <div className="adm-foot">
          <span className="muted">Signed in as <b style={{ color: "var(--ink)" }}>{admin.name}</b></span>
          <a href="/" target="_blank" className="link">View the shop ↗</a>
          <form action={logout}><button className="danger">Sign out</button></form>
        </div>
      </aside>
      <main className="adm-main">{children}</main>
    </div>
  )
}
