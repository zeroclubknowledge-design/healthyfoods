"use client"

import Link from "next/link"
import { useActionState, useState } from "react"
import { useFormStatus } from "react-dom"
import { useCart } from "./cart"
import { placeBooking, type BookingState } from "@/lib/booking"

type Opts = { prefill?: { name: string; phone: string; email: string; address: string } | null; deliveryEnabled: boolean; pickupEnabled: boolean; deliveryFee: number; deliveryAreas: string; pickupNote: string; cookDay: string }

function Submit({ total }: { total: string }) {
  const { pending } = useFormStatus()
  return <button className="btn block" disabled={pending} style={{ minHeight: 54 }}>{pending ? "Booking…" : `Book · ${total}`}</button>
}

export function CheckoutForm(o: Opts) {
  const { lines, subtotal, money, canOrder } = useCart()
  const [state, action] = useActionState<BookingState, FormData>(placeBooking, {})
  const f: Record<string, string> = state.fields ?? (o.prefill ? { ...o.prefill } : {})
  const [mode, setMode] = useState(f.fulfilment || (o.deliveryEnabled ? "delivery" : "pickup"))
  const fee = mode === "delivery" ? o.deliveryFee : 0

  if (!lines.length) {
    return <div className="card pad center"><p className="muted">Your basket is empty.</p><Link className="btn" href="/menu">See this week’s menu</Link></div>
  }
  return (
    <form action={action} className="checkout-grid">
      <input type="hidden" name="basket" value={JSON.stringify(lines.map((l) => ({ id: l.id, qty: l.qty })))} />
      <div className="card pad form">
        <h2 className="h3">Your details</h2>
        <div className="field"><label htmlFor="name">Full name</label><input id="name" name="name" autoComplete="name" required defaultValue={f.name} /></div>
        <div className="grid2">
          <div className="field"><label htmlFor="phone">Phone (WhatsApp)</label><input id="phone" name="phone" type="tel" inputMode="tel" autoComplete="tel" required defaultValue={f.phone} /></div>
          <div className="field"><label htmlFor="email">Email <span className="hint">(optional)</span></label><input id="email" name="email" type="email" autoComplete="email" defaultValue={f.email} /></div>
        </div>
        <h2 className="h3" style={{ marginTop: ".5rem" }}>How do you want it?</h2>
        <div className="seg" role="radiogroup">
          {o.deliveryEnabled && <label><input type="radio" name="fulfilment" value="delivery" checked={mode === "delivery"} onChange={() => setMode("delivery")} /> Delivery{o.deliveryFee ? ` · ${money(o.deliveryFee)}` : ""}</label>}
          {o.pickupEnabled && <label><input type="radio" name="fulfilment" value="pickup" checked={mode === "pickup"} onChange={() => setMode("pickup")} /> Pickup</label>}
        </div>
        {mode === "delivery"
          ? <div className="field"><label htmlFor="address">Delivery address</label><textarea id="address" name="address" autoComplete="street-address" required defaultValue={f.address} placeholder="House number, street, area, landmark" />{o.deliveryAreas && <span className="hint">We deliver to: {o.deliveryAreas}</span>}</div>
          : o.pickupNote && <p className="ok" style={{ margin: 0 }}>{o.pickupNote}</p>}
        <div className="field"><label htmlFor="notes">Anything we should know? <span className="hint">(optional)</span></label><textarea id="notes" name="notes" defaultValue={f.notes} placeholder="Allergies, less pepper, gate code…" /></div>
      </div>
      <aside className="card pad summary">
        <h2 className="h3">Your order</h2>
        <p className="muted" style={{ margin: ".25rem 0 1rem" }}>For {o.cookDay}</p>
        <ul className="sum-lines">{lines.map((l) => <li key={l.id}><span>{l.qty} × {l.name}</span><span>{money(l.qty * l.price)}</span></li>)}</ul>
        <ul className="sum-lines tot">
          <li><span>Subtotal</span><span>{money(subtotal)}</span></li>
          {mode === "delivery" && <li><span>Delivery</span><span>{fee ? money(fee) : "Free"}</span></li>}
          <li><strong>Total</strong><strong>{money(subtotal + fee)}</strong></li>
        </ul>
        {state.error && <p className="alert" role="alert">{state.error}</p>}
        {canOrder ? <Submit total={money(subtotal + fee)} /> : <p className="alert">Booking is closed right now.</p>}
        <p className="hint center" style={{ marginTop: ".8rem" }}>You’ll get our bank details on the next screen.</p>
      </aside>
    </form>
  )
}
