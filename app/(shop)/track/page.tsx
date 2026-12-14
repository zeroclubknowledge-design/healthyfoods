import type { Metadata } from "next"
import { TrackForm } from "@/components/track-form"
import { share } from "@/lib/share"

export const metadata: Metadata = { title: "Track an order", ...share({ title: "Track an order" }) }

export default function TrackPage() {
  return (
    <section className="section" style={{ paddingTop: "2rem" }}>
      <div className="o-shell" style={{ maxWidth: 560 }}>
        <h1 className="o-split o-split-lg"><span className="o-thin">Track</span><span className="o-heavy">Your order</span></h1>
        <p className="o-lede" style={{ margin: "12px 0 1.5rem" }}>Enter the order number you got when you booked. <a className="o-link" href="/account">Sign in</a> to see all your bookings.</p>
        <TrackForm />
      </div>
    </section>
  )
}
