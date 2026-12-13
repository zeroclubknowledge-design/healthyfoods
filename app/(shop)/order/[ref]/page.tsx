import type { Metadata } from "next"
import { renderRichInline } from "@/lib/rich"
import Link from "next/link"
import { notFound } from "next/navigation"
import { ClearBasket, CopyButton } from "@/components/cart"
import { sql } from "@/lib/db"
import { formatMoney } from "@/lib/money"
import { getSettings, whatsappLink } from "@/lib/settings"
import { formatDay } from "@/lib/week"

export const metadata: Metadata = { title: "Your order", robots: { index: false } }

type Booking = { id: number; ref: string; customer_name: string; fulfilment: string; address: string; subtotal: number; delivery_fee: number; total: number; payment_status: string; status: string; cook_date: string }
const STATUS: Record<string, [string, string]> = {
  new: ["Received", "amber"], confirmed: ["Confirmed", "green"], ready: ["Ready", "green"], delivered: ["Delivered", "green"], cancelled: ["Cancelled", "red"],
}

export default async function OrderPage({ params, searchParams }: { params: Promise<{ ref: string }>; searchParams: Promise<{ new?: string }> }) {
  const { ref } = await params
  const isNew = (await searchParams).new === "1"
  const [s, rows] = await Promise.all([
    getSettings(),
    sql<Booking[]>`SELECT b.*, to_char(w.cook_date, 'YYYY-MM-DD') AS cook_date FROM bookings b JOIN weeks w ON w.id = b.week_id WHERE b.ref = ${ref.toUpperCase()}`,
  ])
  const b = rows[0]
  if (!b) notFound()
  const items = await sql<{ meal_name: string; quantity: number; unit_price: number }[]>`SELECT meal_name, quantity, unit_price FROM booking_items WHERE booking_id = ${b.id} ORDER BY id`
  const money = (m: number) => formatMoney(m, s.currency, s.locale)
  const paid = b.payment_status === "paid"
  const wa = whatsappLink(s.whatsapp || s.phone, `Hello Healthy Foods, here is my payment receipt for order ${b.ref} (${money(b.total)}).`)
  const [label, tone] = STATUS[b.status] ?? STATUS.new

  return (
    <section className="section" style={{ paddingTop: "1rem" }}>
      {isNew && <ClearBasket />}
      <div className="o-shell" style={{ maxWidth: 760 }}>
        <div className="done-hero">
          <span className="tick">✓</span>
          <h1 className="o-split o-split-lg"><span className="o-thin">{isNew ? "Booked," : "Order"}</span><span className="o-heavy">{isNew ? `thank you ${b.customer_name.split(" ")[0]}` : b.ref}</span></h1>
          <p className="muted" style={{ margin: 0 }}>Order <strong>{b.ref}</strong> · for {formatDay(b.cook_date, s.locale)}</p>
          <div className="status"><span className={`chip ${tone}`}>{label}</span><span className={`chip ${paid ? "green" : "amber"}`}>{paid ? "Paid ✓" : "Awaiting payment"}</span></div>
        </div>

        {!paid && b.status !== "cancelled" && (
          <div className="card pad" style={{ display: "grid", gap: "1rem", marginBottom: "1.25rem" }}>
            <h2 className="h3">Pay {money(b.total)}</h2>
            {s.account_number ? (
              <div className="paybox">
                <small>Bank transfer to</small>
                <strong>{s.bank_name}</strong>
                <span className="acct">{s.account_number}</span>
                <span>{s.account_name}</span>
                <CopyButton text={s.account_number} />
              </div>
            ) : null}
            <p style={{ margin: 0 }}><span className="o-rich" dangerouslySetInnerHTML={{ __html: renderRichInline(s.payment_note) }} /> Use <strong>{b.ref}</strong> as the payment reference.</p>
            {wa && <a className="btn green" href={wa} target="_blank" rel="noopener noreferrer">Send receipt on WhatsApp</a>}
          </div>
        )}

        <div className="card pad">
          <ul className="sum-lines">{items.map((i, n) => <li key={n}><span>{i.quantity} × {i.meal_name}</span><span>{money(i.quantity * i.unit_price)}</span></li>)}</ul>
          <ul className="sum-lines tot">
            <li><span>Subtotal</span><span>{money(b.subtotal)}</span></li>
            {b.fulfilment === "delivery" && <li><span>Delivery</span><span>{b.delivery_fee ? money(b.delivery_fee) : "Free"}</span></li>}
            <li><strong>Total</strong><strong>{money(b.total)}</strong></li>
          </ul>
          <p className="muted" style={{ margin: 0 }}>{b.fulfilment === "delivery" ? `Delivery to: ${b.address}` : `Pickup${s.pickup_note ? ` · ${s.pickup_note}` : ""}`}</p>
        </div>
        <p className="center hint" style={{ marginTop: "1.25rem" }}>Save this page or your order number <strong>{b.ref}</strong> to check on it later. <Link className="link" href="/track">Track an order</Link></p>
      </div>
    </section>
  )
}
