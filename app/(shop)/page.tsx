import Link from "next/link"
import "../home.css"
import { BookingDemo } from "@/components/booking-demo"
import { MealCard } from "@/components/meal-card"
import { Reveal } from "@/components/reveal"
import { WeekBanner } from "@/components/week-banner"
import { getCurrentWeek, getEpisodes, getPosts, getShowcaseMeals } from "@/lib/data"
import { formatMoney } from "@/lib/money"
import { getSettings } from "@/lib/settings"
import { STOCK_FOOD } from "@/lib/stock"
import { youtubeEmbed, youtubeId, youtubeThumb } from "@/lib/youtube"

export default async function Home() {
  const [s, week, showcase, episodes, posts] = await Promise.all([getSettings(), getCurrentWeek(), getShowcaseMeals(10), getEpisodes(4), getPosts(3)])
  const money = (m: number) => formatMoney(m, s.currency, s.locale)

  // Real photos: this week's meals first, then the admin's other meals, then stock food photos.
  const fromMeals = [...(week?.meals ?? []), ...showcase].filter((m, i, a) => m.photo_url && a.findIndex((x) => x.id === m.id) === i)
  const foods = fromMeals.length >= 4
    ? fromMeals.map((m) => ({ name: m.name, photo: m.photo_url, price: money(m.price) }))
    : [...fromMeals.map((m) => ({ name: m.name, photo: m.photo_url, price: money(m.price) })), ...STOCK_FOOD.map((f, i) => ({ ...f, price: money([450000, 380000, 420000, 350000][i % 4]) }))]
  const demoTotal = money(fromMeals.length >= 2 ? fromMeals[0].price + fromMeals[1].price : 830000)
  const ribbon = [...foods, ...foods].slice(0, Math.max(12, foods.length * 2))

  const live = episodes.find((e) => e.is_live)
  const feature = live ?? episodes[0]
  const featureId = feature ? youtubeId(feature.youtube_url) : null
  const chef = s.founder_name || "Chef Beauty"
  const socials = [
    { label: "YouTube", href: s.youtube_channel },
    { label: "Instagram", href: s.instagram && (s.instagram.startsWith("http") ? s.instagram : `https://instagram.com/${s.instagram.replace(/^@/, "")}`) },
    { label: "TikTok", href: s.tiktok && (s.tiktok.startsWith("http") ? s.tiktok : `https://tiktok.com/@${s.tiktok.replace(/^@/, "")}`) },
    { label: "Facebook", href: s.facebook },
  ].filter((x) => x.href)

  return (
    <>
      <section className="hero">
        <div className="shell hero-grid">
          <div>
            <p className="eyebrow rise">🥗 Cooked fresh every Saturday</p>
            <h1 className="split rise d1"><span className="thin">Real food,</span><span className="heavy">booked in a minute</span></h1>
            <p className="lede rise d2">Pick this week’s meals from Monday to Friday, pay by transfer, and {chef} cooks them fresh on Saturday and brings them to your door.</p>
            <div className="row hero-cta rise d3">
              <Link className="btn" href="/menu">See this week’s menu</Link>
              <Link className="btn ghost" href="/watch">{live ? "● Watch live now" : `Watch ${chef}`}</Link>
            </div>
            <div className="proof rise d3">
              <span className="faces">{foods.slice(0, 4).map((f) => <img key={f.name} src={f.photo} alt="" />)}</span>
              <span>{week?.meals.length ? `${week.meals.length} meals on the menu this Saturday` : "A new menu every week"}</span>
            </div>
          </div>
          <BookingDemo foods={foods} total={demoTotal} bank={s.bank_name || "Your bank"} />
        </div>
      </section>

      <div className="ribbon" aria-label="Meals we cook">
        <div className="ribbon-track">
          {ribbon.map((f, i) => <figure key={i} aria-hidden={i >= foods.length}><img src={f.photo} alt={f.name} loading="lazy" /><figcaption>{f.name}</figcaption></figure>)}
        </div>
      </div>

      <section className="section" id="how">
        <div className="shell">
          <div className="reveal">
            <p className="eyebrow">How it works</p>
            <h2 className="split sm"><span className="thin">Book in the week,</span><span className="heavy">eat on Saturday</span></h2>
          </div>
          <ol className="how" style={{ padding: 0 }}>
            {[
              { ico: "🥘", day: "Monday", t: "See the menu", p: "A fresh menu for Saturday goes up every week." },
              { ico: "🧺", day: "Mon – Fri", t: "Book your meals", p: "Add meals to your basket and book. No account needed." },
              { ico: "💳", day: "Same day", t: "Pay by transfer", p: s.bank_name ? `Transfer to ${s.bank_name} and send your receipt.` : "Pay by bank transfer, or on delivery." },
              { ico: "🛵", day: "Saturday", t: "We cook & deliver", p: "Cooked that morning and brought to your door." },
            ].map((x, i) => (
              <li key={x.t} className="reveal" style={{ transitionDelay: `${i * 90}ms` }}>
                <span className="ico">{x.ico}</span><small>{x.day}</small><h3 className="h3">{x.t}</h3><p>{x.p}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="section" style={{ paddingTop: 0 }}>
        <div className="shell">
          <div className="row reveal" style={{ justifyContent: "space-between", alignItems: "end", marginBottom: "1.5rem" }}>
            <h2 className="split sm"><span className="thin">On the menu</span><span className="heavy">this Saturday</span></h2>
            <Link className="btn ghost" href="/menu">Full menu →</Link>
          </div>
          <div className="reveal" style={{ marginBottom: "1.5rem" }}><WeekBanner week={week} timezone={s.timezone} locale={s.locale} /></div>
          {week?.meals.length ? (
            <div className="meals reveal">{week.meals.slice(0, 8).map((m) => <MealCard key={m.id} meal={m} currency={s.currency} locale={s.locale} />)}</div>
          ) : null}
        </div>
      </section>

      <section className="section" style={{ paddingTop: 0 }}>
        <div className="shell">
          <div className="chef dark reveal">
            <div className="chef-media">
              {s.founder_photo_url
                ? <img className="portrait" src={s.founder_photo_url} alt={chef} />
                : <>
                    <div className="collage" aria-hidden="true">{foods.slice(0, 4).map((f) => <img key={f.name} src={f.photo} alt="" loading="lazy" />)}</div>
                    <div className="mono"><span><img src="/brand/healthy-foods-logo.png" alt="" /></span><b style={{ color: "#fff", fontSize: "1.1rem" }}>Cooked by {chef}</b></div>
                  </>}
            </div>
            <div className="chef-body">
              {live ? <span className="live"><i /> LIVE NOW</span> : <p className="eyebrow" style={{ background: "rgba(255,255,255,.1)", color: "#fff" }}>Meet the founder</p>}
              <h2 className="split sm" style={{ marginTop: "1rem" }}><span className="thin">Follow</span><span className="heavy">{chef}</span></h2>
              <p className="muted" style={{ margin: ".4rem 0 0", fontWeight: 600 }}>{s.founder_title}</p>
              <p className="lede" style={{ color: "#d5d8db" }}>{s.founder_bio}</p>
              <ol className="follow">
                <li><span className="n">1</span><span>Watch her cook {live ? "live right now" : "live and on demand"} here on the Healthy Foods app.</span></li>
                <li><span className="n">2</span><span>Get the full recipe under every video: ingredients and step by step.</span></li>
                <li><span className="n">3</span><span>{socials.length ? "Follow her on social media so you never miss a live cook." : "Book her meals for Saturday straight from the menu."}</span></li>
              </ol>
              {feature && featureId && (
                <div className="ep-feature">
                  {live
                    ? <div className="player"><iframe src={youtubeEmbed(featureId)} title={feature.title} allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowFullScreen loading="lazy" /></div>
                    : <Link className="ep" href={`/watch/${feature.id}`}><div className="th"><img src={youtubeThumb(featureId)} alt="" loading="lazy" /></div><h3>{feature.title}</h3></Link>}
                </div>
              )}
              <div className="row" style={{ marginTop: "1.5rem" }}>
                <Link className="btn" href="/watch">{live ? "Join the live cook" : "Watch now"}</Link>
                {socials.length > 0 && <div className="socials">{socials.map((x) => <a key={x.label} href={x.href} target="_blank" rel="noopener noreferrer">{x.label}</a>)}</div>}
              </div>
            </div>
          </div>
        </div>
      </section>

      {posts.length > 0 && (
        <section className="section" style={{ paddingTop: 0 }}>
          <div className="shell">
            <div className="row reveal" style={{ justifyContent: "space-between", alignItems: "end", marginBottom: "1.5rem" }}>
              <h2 className="split sm"><span className="thin">From the</span><span className="heavy">kitchen blog</span></h2>
              <Link className="btn ghost" href="/blog">All posts →</Link>
            </div>
            <div className="posts reveal">
              {posts.map((p) => (
                <Link key={p.id} href={`/blog/${p.slug}`} className="post-card card">
                  <div className="cv">{p.cover_url && <img src={p.cover_url} alt="" loading="lazy" />}</div>
                  <div className="bd"><h3>{p.title}</h3>{p.excerpt && <p className="muted" style={{ margin: 0 }}>{p.excerpt}</p>}</div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      <section className="section center" style={{ paddingTop: 0 }}>
        <div className="shell reveal">
          <h2 className="split sm"><span className="thin">Hungry for</span><span className="heavy">Saturday?</span></h2>
          <div className="row" style={{ justifyContent: "center", marginTop: "1.5rem" }}><Link className="btn" href="/menu">Book your meals</Link></div>
        </div>
      </section>
      <Reveal />
    </>
  )
}
