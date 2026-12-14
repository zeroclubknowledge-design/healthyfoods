import type { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"
import { MealOrder } from "@/components/cart"
import { Icon } from "@/components/icons"
import { arcPath } from "@/components/orbit/geometry"
import { PlateCard } from "@/components/orbit/plate-card"
import { EpisodeCard } from "@/components/orbit/tv"
import { clock, getCurrentWeek, getMeal, getMealEpisodes, mealOrders, portionsLeft } from "@/lib/data"
import { formatMoney } from "@/lib/money"
import { FEW_LEFT, pastel, splitName, toPlateCard } from "@/lib/plates"
import { plainText, renderRich, renderRichInline } from "@/lib/rich"
import { getSettings } from "@/lib/settings"
import { share } from "@/lib/share"
import { addDays, bookingWindow, formatDay, timeUntil } from "@/lib/week"

type Props = { params: Promise<{ id: string }> }

const mealFor = async (id: string) => {
  const n = Number(id)
  if (!Number.isInteger(n) || n <= 0) return null
  const meal = await getMeal(n)
  return meal?.available ? meal : null
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const meal = await mealFor((await params).id)
  if (!meal) return { title: "Meal" }
  const about = plainText(meal.description).slice(0, 180)
  const description = about || `${meal.name}, cooked fresh on Saturday.`
  return { title: meal.name, description, ...share({ title: meal.name, description, image: meal.photo_url, path: `/menu/${meal.id}` }) }
}

const SPICE = ["", "Mild", "Medium", "Hot"]
const list = (text: string) => text.split(/[,\n]/).map((x) => x.trim()).filter(Boolean)

export default async function MealPage({ params }: Props) {
  const { id } = await params
  const [meal, s, week] = await Promise.all([mealFor(id), getSettings(), getCurrentWeek()])
  if (!meal) notFound()

  const money = (m: number) => formatMoney(m, s.currency, s.locale)
  const now = clock()
  const onMenu = week?.meals.find((m) => m.id === meal.id) ?? null
  const [episodes, orders] = await Promise.all([getMealEpisodes(meal.id), week && onMenu ? mealOrders(week.id, meal.id) : 0])

  const { thin, heavy } = splitName(meal.name, meal.category || "House")
  const hue = pastel(meal.id)
  const left = onMenu ? portionsLeft(onMenu) : null
  const cookDay = week ? formatDay(week.cook_date, s.locale) : ""
  const ingredients = list(meal.ingredients)
  const about = renderRich(meal.description)
  const others = (week?.meals ?? []).filter((m) => m.id !== meal.id).slice(0, 4)

  // Booking window, said in words.
  let when = ""
  if (week && onMenu) {
    const { opensAt, closesAt } = bookingWindow(week.cook_date, s.timezone)
    when = week.phase === "open" ? `Booking closes in ${timeUntil(closesAt, now)}, at the end of ${formatDay(addDays(week.cook_date, -1), s.locale)}.`
      : week.phase === "upcoming" ? `Booking opens in ${timeUntil(opensAt, now)}, on ${formatDay(addDays(week.cook_date, -5), s.locale)}.`
      : "Booking for this Saturday has closed."
  }
  const closedNote = week?.phase === "upcoming" ? `You can book this from ${formatDay(addDays(week.cook_date, -5), s.locale)}.` : "Booking is closed right now. It opens again on Monday."

  const facts = [
    meal.serving ? { icon: "Plate" as const, text: meal.serving } : null,
    meal.spice ? { icon: "Fire" as const, text: `${SPICE[meal.spice]} spice` } : null,
    { icon: "ChefHat" as const, text: "Cooked fresh on the day" },
  ].filter((f) => f !== null)

  return (
    <div className="o-rel o-meal">
      <div className="o-shell">
        <nav className="o-crumbs" aria-label="Breadcrumb">
          <Link href="/menu">Menu</Link><span aria-hidden="true">/</span>
          {meal.category ? <><Link href={`/menu#c-${encodeURIComponent(meal.category)}`}>{meal.category}</Link><span aria-hidden="true">/</span></> : null}
          <span style={{ color: "var(--o-ink)" }}>{meal.name}</span>
        </nav>

        <div className="o-item">
          <div className="o-item-stage">
            <svg viewBox="0 0 400 400" aria-hidden="true"><path d={arcPath(110, 250, 200, 200, 175, 64)} fill={hue} opacity={0.55} /><path d={arcPath(-70, 40, 200, 200, 175, 48)} fill={pastel(meal.id + 2)} opacity={0.45} /></svg>
            {meal.photo_url
              ? <img src={meal.photo_url} className="o-photo" alt={meal.name} width={520} height={520} fetchPriority="high" />
              : <span className="o-noimg" aria-hidden="true">{meal.name.trim().charAt(0)}</span>}
            {left !== null && left <= FEW_LEFT ? <span className="o-meal-badge" data-out={left === 0 ? "true" : undefined}>{left === 0 ? "Sold out" : `Only ${left} left`}</span> : null}
          </div>

          <div className="o-meal-info">
            {meal.category ? <p className="o-eyebrow">{meal.category}</p> : null}
            <h1 className="o-split o-split-lg"><span className="o-thin">{thin}</span><span className="o-heavy">{heavy}</span></h1>
            <p className="o-meal-price">{money(meal.price)}</p>
            <div className="o-facts o-meal-facts">
              {facts.map((f) => (
                <span key={f.text} data-spice={f.icon === "Fire" ? meal.spice : undefined}>
                  <Icon name={f.icon} size={16} />{f.text}
                </span>
              ))}
            </div>

            {/* This Saturday: portions left, how booking stands, and the order box */}
            <section className="o-glass o-meal-box" aria-labelledby="meal-sat">
              <div className="o-meal-box-head">
                <Icon name="Calendar" size={20} />
                <h2 id="meal-sat">{onMenu && week ? `Cooking ${cookDay}` : "Not on this Saturday’s menu"}</h2>
              </div>

              {onMenu && week ? (
                <>
                  {onMenu.portions !== null ? (
                    <div className="o-stock" data-level={left === 0 ? "out" : left! <= FEW_LEFT ? "low" : "ok"}>
                      <p className="o-stock-num">
                        <strong>{left}</strong>
                        <span>{left === 0 ? "portions left. It’s sold out." : `portion${left === 1 ? "" : "s"} left to book`}</span>
                      </p>
                      <div className="o-stock-bar" role="meter" aria-label="Portions booked" aria-valuemin={0} aria-valuemax={onMenu.portions} aria-valuenow={Math.min(onMenu.booked, onMenu.portions)} aria-valuetext={`${Math.min(onMenu.booked, onMenu.portions)} of ${onMenu.portions} booked`}>
                        <span style={{ width: `${onMenu.portions ? Math.min(100, (onMenu.booked / onMenu.portions) * 100) : 100}%` }} />
                      </div>
                      <p className="o-stock-note">
                        {Math.min(onMenu.booked, onMenu.portions)} of {onMenu.portions} booked
                        {orders ? ` · in ${orders} order${orders === 1 ? "" : "s"}` : ""}
                      </p>
                    </div>
                  ) : (
                    <div className="o-stock" data-level="ok">
                      <p className="o-stock-num"><span>Plenty to go round. There&rsquo;s no limit on portions this week.</span></p>
                      {orders ? <p className="o-stock-note">Booked in {orders} order{orders === 1 ? "" : "s"} so far</p> : null}
                    </div>
                  )}
                  {left !== 0 ? <p className="o-meal-when"><Icon name="Clock" size={18} /><span>{when}</span></p> : null}
                  <MealOrder meal={{ id: meal.id, name: meal.name, price: meal.price, photo: meal.photo_url, max: left }} closedNote={closedNote} />
                </>
              ) : (
                <>
                  <p className="o-lede" style={{ marginTop: 6 }}>{week ? `${s.founder_name || "Chef Beauty"} isn’t cooking this one on ${cookDay}.` : "The next Saturday menu hasn’t been published yet."} Check back soon. It may be on a future menu.</p>
                  <Link href="/menu" className="o-btn" style={{ marginTop: 14 }}>See this week&rsquo;s menu</Link>
                </>
              )}
            </section>

            {about ? (
              <section className="o-meal-sec" aria-labelledby="meal-about">
                <h2 id="meal-about" className="o-meal-h">About this meal</h2>
                <div className="o-rich o-meal-about" dangerouslySetInnerHTML={{ __html: about }} />
              </section>
            ) : null}

            {ingredients.length ? (
              <section className="o-meal-sec" aria-labelledby="meal-in">
                <h2 id="meal-in" className="o-meal-h">What&rsquo;s in it</h2>
                <ul className="o-meal-chips">{ingredients.map((x) => <li key={x}><Icon name="Leaf" size={15} />{x}</li>)}</ul>
              </section>
            ) : null}

            {meal.allergens ? (
              <p className="o-meal-allergy" role="note"><strong>Allergens</strong><span>{meal.allergens}</span></p>
            ) : null}

            <section className="o-meal-sec" aria-labelledby="meal-get">
              <h2 id="meal-get" className="o-meal-h">Getting your food</h2>
              <ul className="o-meal-get">
                {s.delivery_enabled ? (
                  <li><Icon name="Scooter" size={22} /><div><strong>Delivery on Saturday{s.delivery_fee ? ` · ${money(s.delivery_fee)}` : " · free"}</strong>{s.delivery_areas ? <span>We deliver to {s.delivery_areas}</span> : <span>Brought to your door, fresh.</span>}</div></li>
                ) : null}
                {s.pickup_enabled ? (
                  <li><Icon name="Shop" size={22} /><div><strong>Pickup on Saturday · free</strong><span>{s.pickup_note || "Collect it from the kitchen once it’s ready."}</span></div></li>
                ) : null}
                {s.payment_note ? (
                  <li><Icon name="Wallet" size={22} /><div><strong>Paying</strong><span className="o-rich" dangerouslySetInnerHTML={{ __html: renderRichInline(s.payment_note) }} /></div></li>
                ) : null}
              </ul>
            </section>
          </div>
        </div>

        {episodes.length ? (
          <section className="o-meal-more" aria-labelledby="meal-watch">
            <h2 id="meal-watch" className="o-split o-split-md"><span className="o-thin">Watch it</span><span className="o-heavy">Cooked</span></h2>
            <div className="o-tv-row">{episodes.map((e) => <EpisodeCard key={e.id} episode={e} />)}</div>
          </section>
        ) : null}

        {others.length ? (
          <section className="o-meal-more" aria-labelledby="meal-others">
            <h2 id="meal-others" className="o-split o-split-md"><span className="o-thin">Also this</span><span className="o-heavy">Saturday</span></h2>
            <div className="o-grid o-grid-4">{others.map((m, i) => <PlateCard key={m.id} card={toPlateCard(m, i + 1, s.currency, s.locale)} />)}</div>
          </section>
        ) : null}
      </div>
    </div>
  )
}
