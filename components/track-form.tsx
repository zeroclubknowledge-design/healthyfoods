"use client"
import { useActionState } from "react"
import { findBooking } from "@/lib/booking"

export function TrackForm() {
  const [state, action, pending] = useActionState(findBooking, {})
  return (
    <form action={action} className="card pad form">
      <div className="field"><label htmlFor="ref">Order number</label><input id="ref" name="ref" placeholder="HF-7Q2K9M" autoCapitalize="characters" autoComplete="off" required style={{ textTransform: "uppercase", letterSpacing: ".06em" }} /></div>
      {state.error && <p className="alert" role="alert">{state.error}</p>}
      <button className="btn block" disabled={pending}>{pending ? "Looking…" : "Find my order"}</button>
    </form>
  )
}
