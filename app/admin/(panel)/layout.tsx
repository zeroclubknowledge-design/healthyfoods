import type { Metadata } from "next"
import "../../orbit.css"
import "../admin.css"
import { AdminNav } from "@/components/admin/nav"
import { logout } from "@/lib/admin-auth-actions"
import { requireAdmin } from "@/lib/auth"

export const metadata: Metadata = { title: { absolute: "Healthyfoods Dashboard", template: "%s · Healthyfoods Dashboard" }, robots: { index: false } }
export const dynamic = "force-dynamic"

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const admin = await requireAdmin()
  return (
    <div className="adm orbit-ui">
      <AdminNav name={admin.name} logout={<form action={logout}><button className="adm-out">Sign out</button></form>} />
      <main className="adm-main">{children}</main>
    </div>
  )
}
