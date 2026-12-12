import type { Metadata } from "next"
import { MealCard } from "@/components/meal-card"
import { WeekBanner } from "@/components/week-banner"
import { getCurrentWeek } from "@/lib/data"
import { getSettings } from "@/lib/settings"

export const metadata: Metadata = { title: "This week’s menu" }

export default async function MenuPage() {
  const [s, week] = await Promise.all([getSettings(), getCurrentWeek()])
  const meals = week?.meals ?? []
  const cats = [...new Set(meals.map((m) => m.category || "Meals"))]
  const slug = (c: string) => `c-${c.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`
  return (
    <section className="section" style={{ paddingTop: "2rem" }}>
      <div className="shell">
        <h1 className="split"><span className="thin">This week’s</span><span className="heavy">menu</span></h1>
        <div style={{ marginTop: "1.5rem" }}><WeekBanner week={week} timezone={s.timezone} locale={s.locale} /></div>
        {cats.length > 1 && <nav className="cats" aria-label="Categories">{cats.map((c) => <a key={c} href={`#${slug(c)}`}>{c}</a>)}</nav>}
        {cats.map((c) => (
          <div key={c}>
            {cats.length > 1 ? <h2 className="cat-title" id={slug(c)}>{c}</h2> : <div style={{ height: "2rem" }} />}
            <div className="meals">{meals.filter((m) => (m.category || "Meals") === c).map((m) => <MealCard key={m.id} meal={m} currency={s.currency} locale={s.locale} />)}</div>
          </div>
        ))}
      </div>
    </section>
  )
}
