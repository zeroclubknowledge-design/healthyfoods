import type { Metadata } from "next"
import Link from "next/link"
import { AuthPanel } from "@/components/auth-panel"
import { Icon } from "@/components/icons"
import { Arcs } from "@/components/orbit/Arcs"
import { currentCustomer } from "@/lib/customer"
import { sql } from "@/lib/db"
import { formatMoney } from "@/lib/money"
import { getSettings } from "@/lib/settings"
import { formatDay } from "@/lib/week"

export const metadata: Metadata = { title: "Your bookings" }

type Row = { ref: string; status: string; payment_status: string; total: number; cook_date: string; items: string }
const STATUS: Record<string, string> = { new: "Received", confirmed: "Confirmed", ready: "Ready", delivered: "Delivered", cancelled: "Cancelled" }

export default async function AccountPage({ searchParams }: { searchParams: Promise<{ view?: string; next?: string }> }) {
  const [{ view, next }, customer] = await Promise.all([searchParams, currentCustomer()])
  if (!customer) {
    const safeNext = next && next.startsWith("/") && !next.startsWith("//") ? next : "/account"
    return (
      <section className="o-section o-rel" style={{ paddingTop: "clamp(1.5rem, 5vw, 3rem)" }}>
        <Arcs variant="page" />
        <div className="o-shell"><AuthPanel initial={view === "signup" ? "signup" : "signin"} next={safeNext} /></div>
      </section>
    )
  }
  const s = await getSettings()
  const bookings = await sql<Row[]>`
    SELECT b.ref, b.status, b.payment_status, b.total, w.cook_date::text AS cook_date,
      (SELECT string_agg(i.quantity || ' × ' || i.meal_name, ', ' ORDER BY i.id) FROM booking_items i WHERE i.booking_id = b.id) AS items
    FROM bookings b JOIN weeks w ON w.id = b.week_id
    WHERE b.customer_id = ${customer.id} ORDER BY b.created_at DESC LIMIT 50`
  return (
    <>
      <section className="o-pagehero">
        <Arcs variant="page" />
        <div className="o-shell">
          <h1 className="o-split o-split-xl"><span className="o-thin">Your</span><span className="o-heavy">Bookings</span></h1>
          <p className="o-lede" style={{ marginTop: 12 }}>Every meal you have booked, newest first. Tap one to see its progress.</p>
        </div>
      </section>
      <div className="o-shell" style={{ paddingBottom: "3rem" }}>
        <div className="o-band-head" style={{ display: "flex", justifyContent: "flex-end" }}>
          <Link href="/menu" className="o-btn">Book for Saturday</Link>
        </div>
        {bookings.length ? (
          <div className="o-acct-list">
            {bookings.map((b) => (
              <Link key={b.ref} href={`/order/${b.ref}`} className="o-acct-item o-glass">
                <Icon name="Calendar" size={28} />
                <div style={{ minWidth: 0 }}>
                  <strong>{formatDay(b.cook_date, s.locale)}</strong>
                  <p>{b.items}</p>
                  <small>{b.ref} · {STATUS[b.status] ?? b.status} · {b.payment_status === "paid" ? "Paid" : "Not paid yet"}</small>
                </div>
                <b>{formatMoney(b.total, s.currency, s.locale)}</b>
              </Link>
            ))}
          </div>
        ) : <p className="o-lede" style={{ marginTop: 16 }}>No bookings yet. Your bookings will show here.</p>}
      </div>
    </>
  )
}
