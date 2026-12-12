import type { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"
import { getEpisode, getMeal } from "@/lib/data"
import { getSettings } from "@/lib/settings"
import { lines, youtubeEmbed, youtubeId, youtubeThumb } from "@/lib/youtube"

type P = { params: Promise<{ id: string }> }

export async function generateMetadata({ params }: P): Promise<Metadata> {
  const e = await getEpisode(Number((await params).id) || 0)
  const id = e ? youtubeId(e.youtube_url) : null
  return e ? { title: e.title, description: e.summary, openGraph: id ? { images: [youtubeThumb(id)] } : undefined } : {}
}

export default async function EpisodePage({ params }: P) {
  const e = await getEpisode(Number((await params).id) || 0)
  if (!e) notFound()
  const [s, meal] = await Promise.all([getSettings(), e.meal_id ? getMeal(e.meal_id) : null])
  const id = youtubeId(e.youtube_url)
  const ingredients = lines(e.ingredients)
  const steps = lines(e.steps)
  return (
    <div className="dark">
      <section className="section" style={{ paddingTop: "1.5rem" }}>
        <div className="shell" style={{ maxWidth: 960 }}>
          <Link href="/watch" className="muted" style={{ textDecoration: "none" }}>← All episodes</Link>
          {id && <div className="player" style={{ marginTop: "1rem" }}><iframe src={youtubeEmbed(id)} title={e.title} allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowFullScreen /></div>}
          {e.is_live && <span className="live" style={{ marginTop: "1.25rem" }}><i /> LIVE NOW</span>}
          <h1 className="h3" style={{ fontSize: "clamp(1.5rem, 4vw, 2.2rem)", marginTop: "1rem" }}>{e.title}</h1>
          {e.summary && <p className="lede muted">{e.summary}</p>}
          {(ingredients.length > 0 || steps.length > 0) && (
            <div className="grid2" style={{ marginTop: "2rem", gap: "2rem", alignItems: "start" }}>
              {ingredients.length > 0 && <div><h2 className="cat-title" style={{ marginTop: 0, color: "#fff" }}>Ingredients</h2><ul className="chips">{ingredients.map((x, i) => <li key={i}>{x}</li>)}</ul></div>}
              {steps.length > 0 && <div><h2 className="cat-title" style={{ marginTop: 0, color: "#fff" }}>Method</h2><ol className="steps">{steps.map((x, i) => <li key={i}>{x}</li>)}</ol></div>}
            </div>
          )}
          {meal && (
            <div className="card pad row" style={{ marginTop: "2.5rem", color: "var(--ink)", justifyContent: "space-between" }}>
              <div className="row">{meal.photo_url && <img src={meal.photo_url} alt="" style={{ width: 64, height: 64, borderRadius: 14, objectFit: "cover" }} />}<div><strong>Don’t want to cook?</strong><div className="muted">Book {meal.name} and {s.founder_name || "Chef Beauty"} will cook it for you on Saturday.</div></div></div>
              <Link className="btn" href="/menu">Book it</Link>
            </div>
          )}
        </div>
      </section>
    </div>
  )
}
