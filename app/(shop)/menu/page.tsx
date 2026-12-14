import type { Metadata } from "next"
import Link from "next/link"
import { Arcs } from "@/components/orbit/Arcs"
import { PlateCard } from "@/components/orbit/plate-card"
import { WeekBanner } from "@/components/orbit/weekly"
import { getCurrentWeek } from "@/lib/data"
import { sectionTitle, toPlateCard } from "@/lib/plates"
import { getSettings } from "@/lib/settings"
import { formatDay } from "@/lib/week"
import { share } from "@/lib/share"

export const metadata: Metadata = { title: "This week’s menu", ...share({ title: "This week’s menu" }) }

export default async function MenuPage() {
  const [s, week] = await Promise.all([getSettings(), getCurrentWeek()])
  const meals = week?.meals ?? []
  const cats = [...new Set(meals.map((m) => m.category || "Meals"))]
  let n = 0
  return (
    <>
      <section className="o-pagehero">
        <Arcs variant="page" />
        <div className="o-shell">
          <h1 className="o-split o-split-xl"><span className="o-thin">This week&rsquo;s</span><span className="o-heavy">Menu</span></h1>
          {week ? <p className="o-lede" style={{ marginTop: 12 }}>{meals.length} meal{meals.length === 1 ? "" : "s"}, cooked fresh on {formatDay(week.cook_date, s.locale)}.</p> : null}
          <WeekBanner week={week} timezone={s.timezone} locale={s.locale} />
        </div>
      </section>

      {cats.length > 1 ? (
        <nav className="o-chiprow" aria-label="Menu sections">
          <div className="o-shell o-chips">{cats.map((c) => <a key={c} href={`#c-${encodeURIComponent(c)}`} className="o-pill">{c}</a>)}</div>
        </nav>
      ) : null}

      <div className="o-shell" style={{ paddingBottom: "3rem" }}>
        {cats.map((c) => {
          const inside = meals.filter((m) => (m.category || "Meals") === c)
          const { thin, heavy } = sectionTitle(c)
          return (
            <section key={c} id={`c-${encodeURIComponent(c)}`} className="o-band" aria-label={c}>
              <div className="o-band-head">
                <h2 className="o-split o-split-md"><span className="o-thin">{thin}</span><span className="o-heavy">{heavy}</span></h2>
                <span className="o-rule" aria-hidden="true" />
                <p className="o-lede" style={{ marginTop: 12 }}>{inside.length} meal{inside.length === 1 ? "" : "s"}</p>
              </div>
              <div className="o-grid">{inside.map((m) => <PlateCard key={m.id} card={toPlateCard(m, n++, s.currency, s.locale)} showDescription />)}</div>
            </section>
          )
        })}
        {!meals.length ? <p className="o-lede" style={{ padding: "3rem 0" }}>No meals are on the menu yet. <Link className="o-link" href="/watch">Watch {s.founder_name || "Chef Beauty"} cook</Link> while you wait.</p> : null}
      </div>
    </>
  )
}
