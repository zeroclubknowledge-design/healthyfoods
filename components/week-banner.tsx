import type { CurrentWeek } from "@/lib/data"
import { formatDay, statusLine } from "@/lib/week"

export function WeekBanner({ week, timezone, locale }: { week: CurrentWeek | null; timezone: string; locale: string }) {
  if (!week) {
    return (
      <div className="wk" data-phase="none">
        <span className="tag">Coming soon</span>
        <p><strong>Next Saturday’s menu isn’t out yet.</strong><span className="muted">Check back soon, or watch Chef Beauty cook in the meantime.</span></p>
      </div>
    )
  }
  const tag = week.phase === "open" ? "Booking open" : week.phase === "upcoming" ? "Opens Monday" : "Closed"
  return (
    <div className="wk" data-phase={week.phase}>
      <span className="tag">{tag}</span>
      <p><strong>Cooked and delivered {formatDay(week.cook_date, locale)}</strong><span className="muted">{statusLine(week.cook_date, timezone, locale)}{week.note ? ` · ${week.note}` : ""}</span></p>
    </div>
  )
}
