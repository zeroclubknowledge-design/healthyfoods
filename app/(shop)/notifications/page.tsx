import type { Metadata } from "next"
import { renderRich } from "@/lib/rich"
import Link from "next/link"
import { redirect } from "next/navigation"
import { Icon, type IconName } from "@/components/icons"
import { Arcs } from "@/components/orbit/Arcs"
import { currentCustomer } from "@/lib/customer"
import { getNotes, markSeen } from "@/lib/notifications"
import { getSettings } from "@/lib/settings"

export const metadata: Metadata = { title: "Notifications" }

const ICONS: Record<string, IconName> = { received: "Document", paid: "Wallet", confirmed: "Check", ready: "ChefHat", delivered: "Scooter", cancelled: "Close", message: "Bell" }

export default async function NotificationsPage() {
  const me = await currentCustomer()
  if (!me) redirect("/account?next=/notifications")
  const [s, notes] = await Promise.all([getSettings(), getNotes(me)])
  if (notes.some((n) => n.unread)) await markSeen(me.id)
  const when = (d: string) => new Intl.DateTimeFormat(s.locale, { weekday: "short", day: "numeric", month: "short", hour: "numeric", minute: "2-digit", timeZone: s.timezone }).format(new Date(d))
  return (
    <>
      <section className="o-pagehero">
        <Arcs variant="page" />
        <div className="o-shell">
          <h1 className="o-split o-split-xl" style={{ fontSize: "clamp(1.5rem, 7.2vw, 4.5rem)" }}><span className="o-thin">Your</span><span className="o-heavy">Notifications</span></h1>
          <p className="o-lede" style={{ marginTop: 12 }}>Updates on your bookings, and news from {s.founder_name || "Chef Beauty"}.</p>
        </div>
      </section>
      <div className="o-shell" style={{ maxWidth: 760, paddingBottom: "3rem" }}>
        {notes.length ? (
          <ul className="o-notes">
            {notes.map((n) => {
              const inner = (
                <>
                  <Icon name={ICONS[n.kind] ?? "Bell"} size={28} />
                  <div style={{ minWidth: 0 }}>
                    <strong>{n.title}</strong>
                    {n.body ? <div className="o-rich" dangerouslySetInnerHTML={{ __html: renderRich(n.body) }} /> : null}
                    <small>{when(n.created_at)}</small>
                  </div>
                  {n.unread ? <span className="o-note-dot" aria-label="New" /> : null}
                </>
              )
              return (
                <li key={n.id} data-kind={n.kind} data-unread={n.unread ? "true" : undefined}>
                  {n.link ? (n.link.startsWith("/") ? <Link href={n.link} className="o-note o-glass">{inner}</Link> : <a href={n.link} className="o-note o-glass" target="_blank" rel="noopener noreferrer">{inner}</a>) : <div className="o-note o-glass">{inner}</div>}
                </li>
              )
            })}
          </ul>
        ) : (
          <p className="o-lede" style={{ marginTop: 8 }}>Nothing yet. When you book, you&rsquo;ll see here when it&rsquo;s received, paid, ready and delivered.</p>
        )}
      </div>
    </>
  )
}
