import type { Metadata } from "next"
import { CheckoutForm } from "@/components/checkout-form"
import { getCurrentWeek } from "@/lib/data"
import { getSettings } from "@/lib/settings"
import { formatDay } from "@/lib/week"

export const metadata: Metadata = { title: "Book your meals" }

export default async function CheckoutPage() {
  const [s, week] = await Promise.all([getSettings(), getCurrentWeek()])
  return (
    <section className="section" style={{ paddingTop: "2rem" }}>
      <div className="shell">
        <h1 className="split sm" style={{ marginBottom: "1.5rem" }}><span className="thin">Book for</span><span className="heavy">Saturday</span></h1>
        <CheckoutForm deliveryEnabled={s.delivery_enabled} pickupEnabled={s.pickup_enabled} deliveryFee={s.delivery_fee} deliveryAreas={s.delivery_areas} pickupNote={s.pickup_note} cookDay={week ? formatDay(week.cook_date, s.locale) : "Saturday"} />
      </div>
    </section>
  )
}
