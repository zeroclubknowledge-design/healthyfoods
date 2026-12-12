import Link from "next/link"
import { Icon, type IconName } from "../icons"
import type { CurrentWeek } from "@/lib/data"
import { formatDay, statusLine } from "@/lib/week"

/** The week at a glance: which Saturday these meals are for and whether bookings are open. */
export function WeekBanner({ week, timezone, locale }: { week: CurrentWeek | null; timezone: string; locale: string }) {
  if (!week) {
    return (
      <div className="o-week" data-phase="none" role="status">
        <span className="o-week-tag">Next menu</span>
        <p>This week&rsquo;s meals haven&rsquo;t been published yet. Check back soon, or watch <Link className="o-link" href="/watch">Chef Beauty cook</Link>.</p>
      </div>
    )
  }
  return (
    <div className="o-week" data-phase={week.phase} role="status">
      <span className="o-week-tag">{week.phase === "open" ? "Booking open" : week.phase === "upcoming" ? "Opens Monday" : "Closed"}</span>
      <div>
        <p className="o-week-day">Cooking {formatDay(week.cook_date, locale)}</p>
        <p>{statusLine(week.cook_date, timezone, locale)}</p>
        {week.note ? <p className="o-week-note">{week.note}</p> : null}
      </div>
    </div>
  )
}

const STEPS: { icon: IconName; day: string; title: string; text: string }[] = [
  { icon: "Notebook", day: "Saturday – Sunday", title: "See the menu", text: "The meals for next Saturday go up on the menu." },
  { icon: "Cart", day: "Monday – Friday", title: "Book & pay", text: "Pick your meals, add your address and pay by transfer." },
  { icon: "ChefHat", day: "Saturday morning", title: "Cooked fresh", text: "Chef Beauty cooks every order fresh that morning." },
  { icon: "Scooter", day: "Saturday", title: "Delivered", text: "Brought to your door, or ready to collect." },
]

export function HowItWorks() {
  return (
    <section id="how" className="o-section o-rel" aria-labelledby="home-how" style={{ scrollMarginTop: 90 }}>
      <div className="o-shell">
        <div className="o-section-head">
          <h2 id="home-how" className="o-split o-split-lg"><span className="o-thin">How it</span><span className="o-heavy">Works</span></h2>
        </div>
        <ol className="o-how">
          {STEPS.map((step, index) => (
            <li key={step.title} className="o-glass">
              <Icon name={step.icon} size={34} className="o-how-ico" />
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
