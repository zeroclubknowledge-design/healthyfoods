import type { Metadata } from "next"
import { plainText, renderRich, renderRichInline } from "@/lib/rich"
import Link from "next/link"
import { redirect } from "next/navigation"
import { currentCustomer } from "@/lib/customer"
import "../phone-demo.css"
import { Icon, type IconName } from "@/components/icons"
import { Arcs } from "@/components/orbit/Arcs"
import { FoodRibbon } from "@/components/orbit/food-ribbon"
import { HomeHero } from "@/components/orbit/home-hero"
import { PhoneDemo } from "@/components/orbit/phone-demo"
import { PlateCard } from "@/components/orbit/plate-card"
import { TvTeaser } from "@/components/orbit/tv"
import { HowItWorks, WeekBanner } from "@/components/orbit/weekly"
import type { OrbitDish } from "@/components/orbit/dish-orbit"
import { getCurrentWeek, getEpisodes, getPosts, getShowcaseMeals, type Meal } from "@/lib/data"
import { formatMoney } from "@/lib/money"
import { pastel, sectionTitle, splitName, toPlateCard } from "@/lib/plates"
import { getSettings, socialLinks } from "@/lib/settings"
import { STOCK_FOOD } from "@/lib/stock"
import { formatDay } from "@/lib/week"
import { arcPath } from "@/components/orbit/geometry"
import { share } from "@/lib/share"

const CHEF_ARC = arcPath(110, 250, 200, 250, 190, 52)

export async function generateMetadata(): Promise<Metadata> {
  const s = await getSettings()
  return { title: { absolute: `${s.shop_name} | Fresh meals cooked every Saturday` }, description: s.tagline, ...share({ description: s.tagline, path: "/" }) }
}

export default async function Home() {
  // The landing page is for visitors. Signed-in customers start on the Blog.
  if (await currentCustomer()) redirect("/blog")
  const [s, week, showcase, episodes, posts] = await Promise.all([getSettings(), getCurrentWeek(), getShowcaseMeals(24), getEpisodes(4), getPosts(3)])
  const money = (m: number) => formatMoney(m, s.currency, s.locale)
  const chef = s.founder_name || "Chef Beauty"
  const cookDay = week ? formatDay(week.cook_date, s.locale) : "Saturday"

  // The hero's meals: this week's menu, with photos; before a menu is up, the kitchen's other meals.
  const pool: Meal[] = (week?.meals.length ? week.meals : showcase).filter((m) => m.photo_url)
  const dishes: OrbitDish[] = pool.slice(0, 6).map((m, i) => {
    const { thin, heavy } = splitName(m.name, m.category || "Fresh")
    return {
      id: String(m.id), title: thin, subtitle: heavy, image: m.photo_url, photo: m.photo_url, alt: m.name,
      eyebrow: `${money(m.price)}${m.category ? ` · ${m.category}` : ""}`, label: m.name, facts: ["Cooked fresh", cookDay],
      description: plainText(m.description) || `${m.name}, cooked fresh by ${chef} on ${cookDay}.`,
      price: m.price, priceText: money(m.price), accent: pastel(i), href: `/menu/${m.id}`,
    }
  })

  // Real food photos for the phone demo.
  const demoFoods = [...pool.map((m) => ({ name: m.name, photo: m.photo_url, price: money(m.price) })), ...STOCK_FOOD.map((f, i) => ({ ...f, price: money([450000, 380000, 420000][i % 3]) }))].slice(0, 3)
  const demoTotal = money(pool.length >= 2 ? pool[0].price + pool[1].price : 830000)

  const meals = week?.meals ?? []
  // The strip above "How it works": this week's meals first, then the rest of the kitchen's meals, all with photos.
  const ribbon = [...meals, ...showcase].filter((m, i, all) => m.photo_url && all.findIndex((x) => x.id === m.id) === i).slice(0, 16)
  const categories = [...new Set(meals.map((m) => m.category || "Meals"))]
  const cards = meals.slice(0, 8).map((m, i) => toPlateCard(m, i, s.currency, s.locale))

  const live = episodes.find((e) => e.is_live)
  const socials = socialLinks(s)
  const address = s.address.trim()

  const FOLLOW: { icon: IconName; text: string }[] = [
    { icon: "Stream", text: `Watch ${chef} cook ${live ? "live right now" : "live and on demand"}, right here in the app.` },
    { icon: "Notebook", text: "Every video comes with the full recipe: ingredients, then step by step." },
    { icon: "Bell", text: socials.length ? "Follow her on social media so you never miss a live cook." : "Book the meals you watch her cook, straight from the menu." },
  ]

  return (
    <>
      {dishes.length ? <HomeHero dishes={dishes} /> : (
        <section className="o-pagehero">
          <Arcs variant="page" />
          <div className="o-shell">
            <h1 className="o-split o-split-xl"><span className="o-thin">Fresh food</span><span className="o-heavy">Every Saturday</span></h1>
            <p className="o-lede" style={{ marginTop: 12 }}>Book from Monday to Friday. {chef} cooks on Saturday and brings it to your door.</p>
          </div>
        </section>
      )}

      <div className="o-shell"><WeekBanner week={week} timezone={s.timezone} locale={s.locale} /></div>

      <FoodRibbon meals={ribbon} onMenu={new Set(meals.map((m) => m.id))} currency={s.currency} locale={s.locale} />

      <HowItWorks />

      {categories.length > 1 ? (
        <section id="menu" className="o-section o-rel" aria-labelledby="home-menu">
          <Arcs variant="menu" />
          <div className="o-shell">
            <div className="o-section-head o-center">
              <h2 id="home-menu" className="o-split o-split-lg" style={{ textAlign: "center" }}><span className="o-thin">The</span><span className="o-heavy">Menu</span></h2>
              <p className="o-lede" style={{ margin: "10px auto 0", textAlign: "center" }}>For {cookDay}</p>
            </div>
            <div className="o-cats">
              {categories.map((c) => {
                const inside = meals.filter((m) => (m.category || "Meals") === c)
                const lead = inside.find((m) => m.photo_url)
                const t = sectionTitle(c)
                return (
                  <Link key={c} href={`/menu#c-${encodeURIComponent(c)}`} className="o-cat o-glass">
                    {lead ? <img src={lead.photo_url} className="o-photo" alt="" width={56} height={56} loading="lazy" /> : null}
                    <strong>{t.heavy}<small>{inside.length} meal{inside.length === 1 ? "" : "s"}</small></strong>
                  </Link>
                )
              })}
            </div>
          </div>
        </section>
      ) : null}

      {cards.length ? (
        <section className="o-section o-rel" aria-labelledby="home-popular" style={categories.length > 1 ? { paddingTop: 0 } : undefined}>
          <Arcs variant="popular" />
          <div className="o-shell">
            <div className="o-section-head">
              <h2 id="home-popular" className="o-split o-split-lg"><span className="o-thin">This</span><span className="o-heavy">Saturday</span></h2>
              <Link href="/menu" className="o-link" style={{ minHeight: 44, display: "inline-flex", alignItems: "center" }}>Everything on the menu</Link>
            </div>
            <div className="o-grid o-grid-4">{cards.map((card) => <PlateCard key={card.id} card={card} />)}</div>
          </div>
        </section>
      ) : null}

      {/* Booking, start to finish, on a phone. */}
      <section className="o-section o-rel o-demo" aria-labelledby="home-demo">
        <Arcs variant="visit" />
        <div className="o-shell o-demo-grid">
          <div>
            <h2 id="home-demo" className="o-split o-split-lg"><span className="o-thin">Booked in</span><span className="o-heavy">A minute</span></h2>
            <p className="o-lede" style={{ marginTop: 14 }}>No queue, no calls. Pick your meals, pay by transfer, and your food arrives on Saturday.</p>
            <ol className="o-demo-steps">
              {([
                ["Plate", "Pick this week’s meals", "Real food, cooked to order."],
                ["Bag", "Check your order", "Delivery or pickup, your choice."],
                ["Wallet", "Pay by bank transfer", s.bank_name ? `Straight to ${s.bank_name}.` : "Or pay on delivery."],
                ["Check", "Booked for Saturday", "You get a reference to track it."],
              ] as [IconName, string, string][]).map(([icon, t, p]) => (
                <li key={t}><Icon name={icon} size={30} /><div><strong>{t}</strong><span>{p}</span></div></li>
              ))}
            </ol>
            <Link href="/menu" className="o-btn" style={{ marginTop: 22 }}>Book your meals</Link>
          </div>
          <PhoneDemo foods={demoFoods} total={demoTotal} bank={s.bank_name || "Your bank"} account={s.account_number || "0123 456 789"} />
        </div>
      </section>

      {/* Follow the founder. */}
      <section id="chef" className="o-section o-rel" aria-labelledby="home-chef" style={{ scrollMarginTop: 90 }}>
        <div className="o-shell">
          <div className="o-chef o-glass">
            {/* Chef Beauty's portrait: the photo from Settings, or a placeholder until one is uploaded. */}
            <div className="o-chef-media">
              <div className="o-chef-frame" style={{ "--o-accent": pastel(2) } as React.CSSProperties}>
                <svg className="o-chef-arc" viewBox="0 0 400 500" aria-hidden="true"><path d={CHEF_ARC} /></svg>
                {s.founder_photo_url ? (
                  <img className="o-chef-photo" src={s.founder_photo_url} alt={chef} loading="lazy" />
                ) : (
                  <div className="o-chef-empty" role="img" aria-label={chef}>
                    <Icon name="ChefHat" size={72} />
                    <strong>{chef}</strong>
                    <span>{s.founder_title || "Founder, Healthy Foods"}</span>
                  </div>
                )}
                {live ? <Link href="/watch" className="o-chef-live"><span className="o-live"><i /> Live now</span> Watch</Link> : null}
              </div>
            </div>
            <div>
              <small className="o-eyebrow-t">Meet the founder</small>
              <h2 id="home-chef" className="o-split o-split-lg" style={{ marginTop: 8 }}><span className="o-thin">Follow</span><span className="o-heavy">{chef}</span></h2>
              {s.founder_title ? <p style={{ fontWeight: 600, margin: "10px 0 0" }}>{s.founder_title}</p> : null}
              {s.founder_bio ? <div className="o-lede o-rich" style={{ marginTop: 8 }} dangerouslySetInnerHTML={{ __html: renderRich(s.founder_bio) }} /> : null}
              <ul className="o-follow">{FOLLOW.map((f) => <li key={f.icon}><Icon name={f.icon} size={26} /><span>{f.text}</span></li>)}</ul>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 12, marginTop: 20, alignItems: "center" }}>
                <Link href="/watch" className="o-btn">{live ? "Join the live cook" : `Watch ${chef}`}</Link>
                {socials.map((x) => <a key={x.label} className="o-link" href={x.href} target="_blank" rel="noopener noreferrer">{x.label}</a>)}
              </div>
            </div>
          </div>
        </div>
      </section>

      <TvTeaser episodes={episodes} />

      {posts.length ? (
        <section className="o-section o-rel" aria-labelledby="home-blog">
          <div className="o-shell">
            <div className="o-section-head">
              <h2 id="home-blog" className="o-split o-split-lg"><span className="o-thin">From the</span><span className="o-heavy">Kitchen</span></h2>
              <Link href="/blog" className="o-link" style={{ minHeight: 44, display: "inline-flex", alignItems: "center" }}>All posts</Link>
            </div>
            <div className="o-posts">
              {posts.map((p) => (
                <Link key={p.id} href={`/blog/${p.slug}`} className="o-post o-glass">
                  <span className="o-post-cover">{p.cover_url ? <img src={p.cover_url} alt="" loading="lazy" /> : null}</span>
                  <strong>{p.title}</strong>
                  {p.excerpt ? <p className="o-rich" dangerouslySetInnerHTML={{ __html: renderRichInline(p.excerpt) }} /> : null}
                </Link>
              ))}
            </div>
          </div>
        </section>
      ) : null}

      <section id="visit" className="o-section o-rel" aria-labelledby="home-visit" style={{ scrollMarginTop: 90 }}>
        <Arcs variant="visit" />
        <div className="o-shell" style={{ display: "grid", gap: "2rem", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 22rem), 1fr))", alignItems: "start" }}>
          <div className="o-glass" style={{ padding: "clamp(1.25rem, 4vw, 2rem)" }}>
            <h2 id="home-visit" className="o-split o-split-md"><span className="o-thin">Delivery &amp;</span><span className="o-heavy">Contact</span></h2>
            <div style={{ display: "grid", gap: "1.5rem", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 12rem), 1fr))", marginTop: 18 }}>
              <dl className="o-hours"><dt>Mon – Fri</dt><dd>Book &amp; pay</dd><dt>Saturday</dt><dd>Cooked &amp; delivered</dd></dl>
              <div>
                <p style={{ fontWeight: 700, margin: 0 }}>{s.shop_name}</p>
                {address ? <p style={{ margin: "4px 0 0", lineHeight: 1.5 }}>{address}</p> : null}
                {s.phone ? <p style={{ margin: "4px 0 0" }}><a className="o-link" href={`tel:${s.phone.replace(/[^\d+]/g, "")}`}>{s.phone}</a></p> : null}
                <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginTop: 14 }}>
                  {s.pickup_enabled ? <span className="o-tag" style={{ background: "color-mix(in oklab, var(--o-mint) 70%, white)" }}>Pickup on Saturday</span> : null}
                  {s.delivery_enabled ? <span className="o-tag" style={{ background: "color-mix(in oklab, var(--o-peach) 70%, white)" }}>Saturday delivery</span> : null}
                </div>
              </div>
            </div>
          </div>
          <div style={{ paddingTop: "clamp(0rem, 2vw, 1rem)" }}>
            <h2 className="o-split o-split-lg"><span className="o-thin">About</span><span className="o-heavy">{s.shop_name}</span></h2>
            {s.tagline ? <p className="o-lede" style={{ marginTop: 14 }}>{s.tagline}</p> : null}
            <div style={{ display: "flex", flexWrap: "wrap", gap: 12, marginTop: 22 }}>
              <Link href="/menu" className="o-btn">Book for Saturday</Link>
              <Link href="/track" className="o-btn o-btn-ghost">Check a booking</Link>
            </div>
          </div>
        </div>
      </section>
    </>
  )
}
