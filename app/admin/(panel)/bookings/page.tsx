import Link from "next/link"
import type { Metadata } from "next"
import { AutoSelect, PrintButton } from "@/components/admin/forms"
import { updateBooking } from "@/lib/admin-actions"
import { sql } from "@/lib/db"
import { weekCols, type Week } from "@/lib/data"
import { formatMoney } from "@/lib/money"
import { getSettings, whatsappLink } from "@/lib/settings"
import { formatDay } from "@/lib/week"

export const metadata: Metadata = { title: "Bookings" }

type Booking = { id: number; ref: string; customer_name: string; phone: string; email: string; fulfilment: string; address: string; notes: string; total: number; payment_status: string; status: string; created_at: Date }
type Item = { booking_id: number; meal_name: string; quantity: number }
const STATUS: [string, string][] = [["new", "New"], ["confirmed", "Confirmed"], ["ready", "Ready"], ["delivered", "Delivered"], ["cancelled", "Cancelled"]]
const PAY: [string, string][] = [["unpaid", "Not paid"], ["paid", "Paid ✓"]]

export default async function Bookings({ searchParams }: { searchParams: Promise<{ week?: string; view?: string; pay?: string }> }) {
  const [sp, s] = await Promise.all([searchParams, getSettings()])
  const weeks = await sql<Week[]>`SELECT ${weekCols} FROM weeks ORDER BY cook_date DESC LIMIT 12`
  const fallback = weeks.filter((w) => w.cook_date >= new Date().toISOString().slice(0, 10)).at(-1) ?? weeks[0]
  const week = weeks.find((w) => w.id === Number(sp.week)) ?? fallback
  const view = sp.view === "cook" || sp.view === "delivery" ? sp.view : "list"
  const money = (m: number) => formatMoney(m, s.currency, s.locale)
  if (!week) return <><div className="adm-head"><h1>Bookings</h1></div><div className="empty">No Saturday menus yet. <Link className="link" href="/admin/weeks/new">Create one</Link> and bookings will show up here.</div></>

  let bookings: Booking[] = await sql<Booking[]>`SELECT * FROM bookings WHERE week_id = ${week.id} ORDER BY created_at DESC`
  const items = await sql<Item[]>`SELECT bi.booking_id, bi.meal_name, bi.quantity FROM booking_items bi JOIN bookings b ON b.id = bi.booking_id WHERE b.week_id = ${week.id} ORDER BY bi.id`
  const live = bookings.filter((b) => b.status !== "cancelled")
  const cook = new Map<string, number>()
  for (const i of items) if (live.some((b) => b.id === i.booking_id)) cook.set(i.meal_name, (cook.get(i.meal_name) ?? 0) + i.quantity)
  if (sp.pay === "unpaid") bookings = bookings.filter((b) => b.payment_status === "unpaid" && b.status !== "cancelled")
  const q = (v: Record<string, string>) => `/admin/bookings?${new URLSearchParams({ week: String(week.id), view, ...v })}`

  return (
    <>
      <div className="adm-head">
        <div><h1>Bookings</h1><p>{formatDay(week.cook_date, s.locale)} · {live.length} booking{live.length === 1 ? "" : "s"} · {money(live.reduce((t, b) => t + b.total, 0))}</p></div>
        <PrintButton />
      </div>
      <nav className="tabs no-print" aria-label="Saturday">{weeks.map((w) => <Link key={w.id} href={`/admin/bookings?week=${w.id}&view=${view}`} aria-current={w.id === week.id ? "page" : undefined}>{formatDay(w.cook_date, s.locale, "short")}</Link>)}</nav>
      <nav className="tabs no-print" aria-label="View">
        <Link href={q({ view: "list" })} aria-current={view === "list" && !sp.pay ? "page" : undefined}>All bookings</Link>
        <Link href={q({ view: "list", pay: "unpaid" })} aria-current={sp.pay === "unpaid" ? "page" : undefined}>Not paid yet</Link>
        <Link href={q({ view: "cook" })} aria-current={view === "cook" ? "page" : undefined}>What to cook</Link>
        <Link href={q({ view: "delivery" })} aria-current={view === "delivery" ? "page" : undefined}>Deliveries</Link>
      </nav>

      {view === "cook" && (
        <div className="card pad">
          {cook.size === 0 ? <p className="muted">Nothing booked yet.</p> : (
            <table className="cook-table"><thead><tr><th>Meal</th><th>Portions</th></tr></thead>
              <tbody>{[...cook].sort((a, b) => b[1] - a[1]).map(([name, n]) => <tr key={name}><td>{name}</td><td>{n}</td></tr>)}</tbody>
              <tfoot><tr><th>Total</th><th>{[...cook.values()].reduce((a, b) => a + b, 0)}</th></tr></tfoot>
            </table>
          )}
        </div>
      )}

      {view === "delivery" && (
        <div className="list">
          {live.filter((b) => b.fulfilment === "delivery").map((b) => (
            <div key={b.id} className="bk">
              <div className="bk-top"><b>{b.customer_name}</b><span className="muted">{b.ref} · {b.payment_status === "paid" ? "Paid" : "NOT PAID"}</span></div>
              <div>{b.address}</div>
              <div className="row"><a className="link" href={`tel:${b.phone.replace(/\s/g, "")}`}>{b.phone}</a>{whatsappLink(b.phone) && <a className="link" href={whatsappLink(b.phone)!} target="_blank" rel="noopener noreferrer">WhatsApp</a>}<a className="link no-print" href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(b.address)}`} target="_blank" rel="noopener noreferrer">Map</a></div>
              <ul>{items.filter((i) => i.booking_id === b.id).map((i, n) => <li key={n}>{i.quantity} × {i.meal_name}</li>)}</ul>
            </div>
          ))}
          {live.some((b) => b.fulfilment === "pickup") && <p className="muted">Pickups: {live.filter((b) => b.fulfilment === "pickup").map((b) => `${b.customer_name} (${b.ref})`).join(", ")}</p>}
          {live.length === 0 && <div className="empty">No bookings yet.</div>}
        </div>
      )}

      {view === "list" && (
        <div className="list">
          {bookings.length === 0 && <div className="empty">{sp.pay ? "Everyone has paid. 🎉" : "No bookings yet for this Saturday."}</div>}
          {bookings.map((b) => {
            const wa = whatsappLink(b.phone, `Hello ${b.customer_name.split(" ")[0]}, this is Healthy Foods about your order ${b.ref}.`)
            return (
              <div key={b.id} className="bk" style={b.status === "cancelled" ? { opacity: .55 } : undefined}>
                <div className="bk-top"><b>{b.customer_name}</b><span><strong>{money(b.total)}</strong> <span className="muted">· {b.ref}</span></span></div>
                <ul>{items.filter((i) => i.booking_id === b.id).map((i, n) => <li key={n}>{i.quantity} × {i.meal_name}</li>)}</ul>
                <div className="muted" style={{ fontSize: ".9rem" }}>{b.fulfilment === "delivery" ? `🛵 ${b.address}` : "🏠 Pickup"}{b.notes && <><br />📝 {b.notes}</>}</div>
                <div className="row" style={{ fontSize: ".9rem" }}><a className="link" href={`tel:${b.phone.replace(/\s/g, "")}`}>{b.phone}</a>{wa && <a className="link" href={wa} target="_blank" rel="noopener noreferrer">WhatsApp</a>}{b.email && <a className="link" href={`mailto:${b.email}`}>Email</a>}<span className="muted">{new Intl.DateTimeFormat(s.locale, { weekday: "short", hour: "numeric", minute: "2-digit", timeZone: s.timezone }).format(b.created_at)}</span></div>
                {/* One form per choice, so changing one never sends a stale value for the other. */}
                <div className="bk-actions no-print">
                  <form action={updateBooking}>
                    <input type="hidden" name="id" value={b.id} />
                    <AutoSelect key={`p-${b.payment_status}`} name="payment_status" value={b.payment_status} options={PAY} label={`Payment for ${b.ref}`} />
                  </form>
                  <form action={updateBooking}>
                    <input type="hidden" name="id" value={b.id} />
                    <AutoSelect key={`s-${b.status}`} name="status" value={b.status} options={STATUS} label={`Status of ${b.ref}`} />
                  </form>
                </div>
              </div>
            )
          })}
        </div>
      )}
    </>
  )
}
