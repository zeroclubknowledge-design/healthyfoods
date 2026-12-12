import Link from "next/link"
import type { Metadata } from "next"
import { sql } from "@/lib/db"
import { weekCols, type Week } from "@/lib/data"
import { getSettings } from "@/lib/settings"
import { formatDay, phaseOf } from "@/lib/week"

export const metadata: Metadata = { title: "Saturday menus" }

export default async function Weeks({ searchParams }: { searchParams: Promise<{ saved?: string }> }) {
  const [s, sp] = await Promise.all([getSettings(), searchParams])
  const weeks = await sql<(Week & { meals: number; bookings: number })[]>`
    SELECT ${weekCols}, (SELECT count(*)::int FROM week_meals wm WHERE wm.week_id = weeks.id) AS meals,
           (SELECT count(*)::int FROM bookings b WHERE b.week_id = weeks.id) AS bookings
    FROM weeks ORDER BY cook_date DESC LIMIT 30`
  const label = (w: Week) => !w.published ? ["Draft", ""] : ({ open: ["Booking open", "green"], upcoming: ["Opens Monday", "amber"], closed: ["Closed", ""] } as const)[phaseOf(w.cook_date, s.timezone)]
  return (
    <>
      <div className="adm-head"><div><h1>Saturday menus</h1><p>Pick the meals for each Saturday. Customers book Monday to Friday; booking closes at midnight on Friday.</p></div><Link className="btn" href="/admin/weeks/new">+ New Saturday</Link></div>
      {sp.saved && <p className="ok">Menu saved.</p>}
      {weeks.length === 0 ? <div className="empty">No menus yet. <Link className="link" href="/admin/weeks/new">Create next Saturday’s menu</Link></div> : (
        <div className="list">
          {weeks.map((w) => {
            const [text, tone] = label(w)
            return (
              <Link key={w.id} href={`/admin/weeks/${w.id}`} className="item" style={{ gridTemplateColumns: "1fr auto" }}>
                <span><b>{formatDay(w.cook_date, s.locale)}</b><span className="meta">{w.meals} meals · {w.bookings} bookings</span></span>
                <span className={`chip ${tone}`}>{text}</span>
              </Link>
            )
          })}
        </div>
      )}
    </>
  )
}
