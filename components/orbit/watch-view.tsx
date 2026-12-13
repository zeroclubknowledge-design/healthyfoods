import Link from "next/link"
import { renderRich } from "@/lib/rich"
import { notFound } from "next/navigation"
import { getCurrentWeek, getEpisode, getEpisodes, getMeal, type Episode } from "@/lib/data"
import { getSettings } from "@/lib/settings"
import { lines, youtubeEmbed, youtubeId } from "@/lib/youtube"
import { EpisodeCard } from "./tv"

/** The TV page: one episode on screen with its recipe, the rest of the series below. */
export async function WatchView({ episodeId }: { episodeId?: number }) {
  const [s, episodes, week] = await Promise.all([getSettings(), getEpisodes(), getCurrentWeek()])
  const chef = s.founder_name || "Chef Beauty"
  let episode: Episode | null = episodes.find((e) => e.is_live) ?? episodes[0] ?? null
  if (episodeId !== undefined) {
    episode = episodes.find((e) => e.id === episodeId) ?? (await getEpisode(episodeId))
    if (!episode) notFound()
  }
  const id = episode ? youtubeId(episode.youtube_url) : null
  const meal = episode?.meal_id ? await getMeal(episode.meal_id) : null
  const onMenu = Boolean(meal && week?.meals.some((m) => m.id === meal.id))
  const steps = episode ? lines(episode.steps) : []
  const ingredients = episode ? lines(episode.ingredients) : []

  return (
    <div className="o-tv" style={{ paddingBlock: "clamp(1.5rem, 5vw, 3.5rem) 4rem" }}>
      <div className="o-shell">
        <h1 className="o-split o-split-lg" style={{ marginBottom: "clamp(1.25rem, 3vw, 2rem)" }}>
          <span className="o-thin">Cook with</span><span className="o-heavy">{chef}</span>
        </h1>
        {episode ? (
          <div className="o-tv-stage">
            <div className="o-tv-screen">
              {id ? <iframe key={episode.id} src={youtubeEmbed(id)} title={episode.title} allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; fullscreen" allowFullScreen />
                : <div className="o-tv-empty"><p>The video for this episode is on its way.</p></div>}
            </div>
            <div className="o-tv-meta">
              <small>{episode.is_live ? <span className="o-live"><i /> Live now</span> : "Healthy Foods TV"}</small>
              <h2>{episode.title}</h2>
              {episode.summary ? <div className="o-rich" dangerouslySetInnerHTML={{ __html: renderRich(episode.summary) }} /> : null}
              {ingredients.length ? (
                <>
                  <h3 style={{ margin: "1.25rem 0 0", fontSize: "1rem", color: "#fff" }}>Ingredients</h3>
                  <ul className="o-tv-ingredients">{ingredients.map((item, i) => <li key={i}>{item}</li>)}</ul>
                </>
              ) : null}
              {meal && onMenu ? <div style={{ marginTop: 18 }}><Link href={`/menu#m-${meal.id}`} className="o-btn">Book {meal.name} for Saturday</Link></div> : null}
            </div>
          </div>
        ) : (
          <div className="o-tv-screen"><div className="o-tv-empty"><p>The first episode is coming soon. Each week you&rsquo;ll see how the meals on the menu are cooked, step by step.</p></div></div>
        )}

        {steps.length ? (
          <section aria-labelledby="tv-steps" style={{ marginTop: "2.5rem", maxWidth: "48rem" }}>
            <h2 id="tv-steps" style={{ fontSize: "1.3rem", margin: 0, color: "#fff" }}>Step by step</h2>
            <ol className="o-tv-steps">{steps.map((step, i) => <li key={i}>{step}</li>)}</ol>
          </section>
        ) : null}

        {episodes.length > 1 ? (
          <section aria-label="All episodes">
            <h2 className="o-tv-season">All episodes</h2>
            <div className="o-tv-row">{episodes.map((e) => <EpisodeCard key={e.id} episode={e} current={e.id === episode?.id} />)}</div>
          </section>
        ) : null}
        {s.youtube_channel ? <p style={{ marginTop: "2.5rem" }}><a className="o-btn o-btn-ghost" href={s.youtube_channel} target="_blank" rel="noopener noreferrer">Subscribe on YouTube</a></p> : null}
      </div>
    </div>
  )
}
