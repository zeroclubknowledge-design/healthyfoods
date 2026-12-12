import Link from "next/link"
import type { StorefrontWeek } from "@/features/storefront/lib/data/weekly"

/** The week at a glance: which Saturday these meals are for and whether orders are being taken. */
export function WeekBanner({ week }: { week: StorefrontWeek | null }) {
  if (!week) {
    return (
      <div className="o-week" data-phase="none" role="status">
        <span className="o-week-tag">Next menu</span>
        <p>This week&rsquo;s meals haven&rsquo;t been published yet. Check back soon, or catch up on <Link className="o-link" href="/watch">Healthy Foods TV</Link>.</p>
      </div>
    )
  }
  return (
    <div className="o-week" data-phase={week.phase} role="status">
      <span className="o-week-tag">{week.phase === "open" ? "Ordering open" : week.phase === "upcoming" ? "Opens Monday" : "Closed"}</span>
      <div>
        <p className="o-week-day">Cooking {week.cookDayLabel}</p>
        <p>{week.statusText}</p>
        {week.note ? <p className="o-week-note">{week.note}</p> : null}
      </div>
    </div>
  )
}

const STEPS = [
  { day: "Saturday – Sunday", title: "See the menu", text: "The meals for next Saturday go up on the menu." },
  { day: "Monday – Friday", title: "Order & pay", text: "Choose your meals, add your address and pay online." },
  { day: "Saturday", title: "Cooked fresh", text: "Every order is cooked on Saturday and delivered, or ready to collect." },
]

export function HowItWorks() {
  return (
    <section id="how" className="o-section o-rel" aria-labelledby="home-how" style={{ scrollMarginTop: 90 }}>
      <div className="o-shell">
        <div className="o-section-head">
          <h2 id="home-how" className="o-split o-split-lg">
            <span className="o-thin">How it</span>
            <span className="o-heavy">Works</span>
          </h2>
        </div>
        <ol className="o-how">
          {STEPS.map((step, index) => (
            <li key={step.title} className="o-glass">
              <span className="o-how-n" aria-hidden="true">{index + 1}</span>
              <small>{step.day}</small>
              <strong>{step.title}</strong>
              <p>{step.text}</p>
            </li>
          ))}
        </ol>
        <p style={{ marginTop: 24, display: "flex", gap: 12, flexWrap: "wrap" }}>
          <Link href="/menu" className="o-btn">See this week&rsquo;s menu</Link>
          <Link href="/watch" className="o-btn o-btn-ghost">Watch how it&rsquo;s cooked</Link>
        </p>
      </div>
    </section>
  )
}
