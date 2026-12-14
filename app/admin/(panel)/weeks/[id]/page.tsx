import Link from "next/link"
import { notFound } from "next/navigation"
import { ActionForm, ConfirmButton } from "@/components/admin/forms"
import { deleteWeek, saveWeek } from "@/lib/admin-actions"
import { sql } from "@/lib/db"
import { bookedSql, weekCols, type Meal, type Week } from "@/lib/data"
import { formatMoney } from "@/lib/money"
import { getSettings } from "@/lib/settings"
import { dateInZone, formatDay, nextSaturday } from "@/lib/week"

export default async function EditWeek({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ error?: string }> }) {
  const [{ id }, sp, s] = await Promise.all([params, searchParams, getSettings()])
  const week = id === "new" ? null : (await sql<Week[]>`SELECT ${weekCols} FROM weeks WHERE id = ${Number(id) || 0}`)[0]
  if (id !== "new" && !week) notFound()
  const meals = await sql<Meal[]>`SELECT * FROM meals WHERE available ORDER BY category, sort_order, name`
  const picked = week ? await sql<{ meal_id: number; portions: number | null; booked: number }[]>`
    SELECT wm.meal_id, wm.portions, COALESCE(b.booked, 0)::int AS booked
    FROM week_meals wm LEFT JOIN (${bookedSql(week.id)}) b ON b.meal_id = wm.meal_id WHERE wm.week_id = ${week.id}` : []
  const chosen = new Set(week ? picked.map((r) => Number(r.meal_id)) : meals.map((m) => m.id))
  const stock = new Map(picked.map((r) => [Number(r.meal_id), r]))
  // Suggest the first Saturday that has no menu yet.
  let suggested = nextSaturday(dateInZone(new Date(), s.timezone))
  if (!week) {
    const taken = new Set((await sql<{ d: string }[]>`SELECT to_char(cook_date, 'YYYY-MM-DD') AS d FROM weeks`).map((r) => r.d))
    while (taken.has(suggested)) suggested = nextSaturday(new Date(Date.parse(suggested) + 86400000).toISOString().slice(0, 10))
  }
  return (
    <>
      <div className="adm-head"><div><Link href="/admin/weeks" className="muted" style={{ textDecoration: "none" }}>← Saturday menus</Link><h1>{week ? formatDay(week.cook_date, s.locale) : "New Saturday menu"}</h1></div></div>
      {sp.error === "has-bookings" && <p className="alert">This menu already has bookings, so it can’t be deleted. Unpublish it instead.</p>}
      <div className="card pad">
        <ActionForm action={saveWeek}>
          <input type="hidden" name="id" value={week?.id ?? ""} />
          <div className="grid2">
            <div className="field"><label htmlFor="cook_date">Cook day (Saturday)</label><input id="cook_date" name="cook_date" type="date" required defaultValue={week?.cook_date ?? suggested} /></div>
            <div className="field"><label htmlFor="note">Note for customers <span className="hint">(optional)</span></label><input id="note" name="note" defaultValue={week?.note} placeholder="Christmas special!" /></div>
          </div>
          <div className="field">
            <span className="label">Meals on this menu</span>
            <p className="hint" style={{ margin: "0 0 .6rem" }}>Portions: how many of each meal you will cook. Customers see how many are left, and booking stops at zero. Leave it blank for no limit.</p>
            {meals.length === 0 ? <p className="muted">No meals yet. <Link className="link" href="/admin/meals/new">Add a meal</Link> first.</p> : (
              <div className="pickmeals">
                {meals.map((m) => {
                  const st = stock.get(m.id)
                  return (
                    <div key={m.id} className="pickmeal">
                      <label>
                        <input type="checkbox" name="meals" value={m.id} defaultChecked={chosen.has(m.id)} />
                        {m.photo_url ? <img src={m.photo_url} alt="" /> : <span className="noimg" />}
                        <span>{m.name}<br /><small className="muted">{formatMoney(m.price, s.currency, s.locale)}{st?.booked ? ` · ${st.booked} booked` : ""}</small></span>
                      </label>
                      <span className="portions">
                        <label htmlFor={`portions_${m.id}`}>Portions</label>
                        <input id={`portions_${m.id}`} name={`portions_${m.id}`} type="number" inputMode="numeric" min={0} max={9999} placeholder="No limit" defaultValue={st?.portions ?? ""} />
                      </span>
                    </div>
                  )
                })}
              </div>
            )}
          </div>
          <label className="check"><input type="checkbox" name="published" defaultChecked={week?.published ?? true} /> Published — customers can see this menu and book from Monday</label>
        </ActionForm>
        {week && <form action={deleteWeek}><input type="hidden" name="id" value={week.id} /><ConfirmButton message="Delete this Saturday menu?">Delete this menu</ConfirmButton></form>}
      </div>
    </>
  )
}
