import Link from "next/link"
import { sql } from "@/lib/db"
import { weekCols, type Week } from "@/lib/data"
import { formatMoney } from "@/lib/money"
import { getSettings } from "@/lib/settings"
import { formatDay, phaseOf, statusLine } from "@/lib/week"

export default async function Overview() {
  const s = await getSettings()
  const [week] = await sql<Week[]>`SELECT ${weekCols} FROM weeks WHERE cook_date >= CURRENT_DATE - 1 ORDER BY cook_date LIMIT 1`
  const [t] = week
    ? await sql<{ n: number; total: number; paid: number; unpaid: number; meals: number }[]>`
        SELECT count(*)::int AS n, coalesce(sum(total), 0)::int AS total,
               coalesce(sum(total) FILTER (WHERE payment_status = 'paid'), 0)::int AS paid,
               count(*) FILTER (WHERE payment_status = 'unpaid')::int AS unpaid,
               coalesce((SELECT sum(quantity) FROM booking_items bi JOIN bookings b2 ON b2.id = bi.booking_id WHERE b2.week_id = ${week.id} AND b2.status <> 'cancelled'), 0)::int AS meals
        FROM bookings WHERE week_id = ${week.id} AND status <> 'cancelled'`
    : [null]
  const money = (m: number) => formatMoney(m, s.currency, s.locale)
  const [{ n: mealCount }] = await sql<{ n: number }[]>`SELECT count(*)::int AS n FROM meals`
  return (
    <>
      <div className="adm-head"><div><h1>Welcome back</h1><p>{week ? `Next cook day: ${formatDay(week.cook_date, s.locale)}` : "No Saturday menu yet"}</p></div></div>
      {week && t ? (
        <>
          <div className="wk" data-phase={week.published ? phaseOf(week.cook_date, s.timezone) : "none"} style={{ marginBottom: "1.25rem" }}>
            <span className="tag">{week.published ? "Published" : "Draft"}</span>
            <p><strong>{formatDay(week.cook_date, s.locale)}</strong><span className="muted">{week.published ? statusLine(week.cook_date, s.timezone, s.locale) : "Customers can’t see this menu until you publish it."}</span></p>
          </div>
          <div className="stats">
            <div className="stat"><small>Bookings</small><b>{t.n}</b></div>
            <div className="stat"><small>Meals to cook</small><b>{t.meals}</b></div>
            <div className="stat"><small>Paid</small><b>{money(t.paid)}</b></div>
            <div className="stat"><small>Waiting for payment</small><b>{t.unpaid}</b></div>
          </div>
          <div className="row">
            <Link className="btn" href={`/admin/bookings?week=${week.id}`}>See bookings</Link>
            <Link className="btn ghost" href={`/admin/bookings?week=${week.id}&view=cook`}>What to cook</Link>
            <Link className="btn ghost" href={`/admin/weeks/${week.id}`}>Edit menu</Link>
          </div>
        </>
      ) : (
        <div className="empty">
          <p style={{ marginTop: 0 }}>{mealCount ? "Pick the meals for next Saturday and publish the menu." : "Start by adding your meals with photos and prices."}</p>
          <Link className="btn" href={mealCount ? "/admin/weeks/new" : "/admin/meals/new"}>{mealCount ? "Create Saturday menu" : "Add your first meal"}</Link>
        </div>
      )}
      <h2 className="cat-title">Quick links</h2>
      <div className="row">
        <Link className="btn ghost sm" href="/admin/meals/new">+ New meal</Link>
        <Link className="btn ghost sm" href="/admin/blog/new">+ New blog post</Link>
        <Link className="btn ghost sm" href="/admin/videos/new">+ New video</Link>
        <Link className="btn ghost sm" href="/admin/settings">Bank details & contact</Link>
      </div>
    </>
  )
}
