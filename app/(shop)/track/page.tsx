import type { Metadata } from "next"
import { TrackForm } from "@/components/track-form"

export const metadata: Metadata = { title: "Track an order" }

export default function TrackPage() {
  return (
    <section className="section" style={{ paddingTop: "2rem" }}>
      <div className="shell" style={{ maxWidth: 520 }}>
        <h1 className="split sm"><span className="thin">Track</span><span className="heavy">your order</span></h1>
        <p className="lede" style={{ marginBottom: "1.5rem" }}>Enter the order number you got when you booked.</p>
        <TrackForm />
      </div>
    </section>
  )
}
