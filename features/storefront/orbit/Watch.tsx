import type { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"
import { getEpisode, getEpisodes, type Episode } from "@/features/storefront/lib/data/episodes"
import { getCurrentWeek } from "@/features/storefront/lib/data/weekly"
import { getStoreSettings } from "@/features/storefront/lib/data/menu"
import { episodeSource, formatDuration, lines, mediaUrl, youtubeThumb } from "@/features/lib/episode-media"

export async function generateWatchMetadata(): Promise<Metadata> {
  const settings = await getStoreSettings()
  const name = String(settings?.name || "Healthy Foods").trim()
  return { title: `Healthy Foods TV | ${name}`, description: "Weekly cooking videos: how each of this week's meals is made, step by step." }
}

function thumbOf(episode: Episode) {
  return mediaUrl(episode.thumbnailPath) || youtubeThumb(episode.videoUrl)
}

function epLabel(episode: Episode) {
  return `S${episode.season} · E${episode.episodeNumber}`
}

function Play() {
  return (
    <span className="o-tv-play" aria-hidden="true">
      <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M8 5.5v13l11-6.5z" /></svg>
    </span>
  )
}

function EpisodeCard({ episode, current }: { episode: Episode; current?: boolean }) {
  const thumb = thumbOf(episode)
  const source = episodeSource(episode)
  const duration = formatDuration(episode.durationSeconds)
  return (
    <Link href={`/watch/${episode.id}`} className="o-tv-card" aria-current={current ? "true" : undefined}>
      <span className="o-tv-thumb">
        {thumb ? <img src={thumb} alt="" loading="lazy" /> : source?.kind === "file" ? <video src={`${source.src}#t=1`} preload="metadata" muted playsInline aria-hidden="true" /> : null}
        <Play />
        {duration ? <span className="o-tv-dur">{duration}</span> : null}
      </span>
      <span className="o-tv-ep">{epLabel(episode)}</span>
      <strong>{episode.title}</strong>
    </Link>
  )
}

function Player({ episode }: { episode: Episode }) {
  const source = episodeSource(episode)
  const poster = thumbOf(episode) || undefined
  return (
    <div className="o-tv-screen">
      {source?.kind === "file" ? (
        <video key={episode.id} src={source.src} poster={poster} controls playsInline preload="metadata" />
      ) : source?.kind === "embed" ? (
        <iframe key={episode.id} src={source.src} title={episode.title} allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; fullscreen" allowFullScreen loading="lazy" />
      ) : (
        <div className="o-tv-empty"><p>The video for this episode is on its way.</p></div>
      )}
    </div>
  )
}

/** The TV page: one episode on screen with its steps, the rest of the series below, grouped by season. */
export async function WatchPage({ episodeId }: { episodeId?: string }) {
  const [episodes, week] = await Promise.all([getEpisodes(), getCurrentWeek()])
  let episode: Episode | null = episodes[0] || null
  if (episodeId) {
    episode = episodes.find((e) => e.id === episodeId) || (await getEpisode(episodeId))
    if (!episode) notFound()
  }
  const seasons = [...new Set(episodes.map((e) => e.season))].sort((a, b) => b - a)
  const onMenu = new Set(week?.menuItemIds || [])
  const steps = episode ? lines(episode.steps) : []
  const ingredients = episode ? lines(episode.ingredients) : []

  return (
    <div className="o-tv" style={{ paddingBlock: "clamp(1.5rem, 5vw, 3.5rem) 4rem" }}>
      <div className="o-shell">
        <h1 className="o-split o-split-lg" style={{ marginBottom: "clamp(1.25rem, 3vw, 2rem)" }}>
          <span className="o-thin">Healthy Foods</span>
          <span className="o-heavy">TV</span>
        </h1>

        {episode ? (
          <div className="o-tv-stage">
            <Player episode={episode} />
            <div className="o-tv-meta">
              <small>{epLabel(episode)}</small>
              <h2>{episode.title}</h2>
              {episode.summary ? <p>{episode.summary}</p> : null}
              {ingredients.length ? (
                <>
                  <h3 style={{ margin: "1.25rem 0 0", fontSize: "1rem", color: "#fff" }}>Ingredients</h3>
                  <ul className="o-tv-ingredients">{ingredients.map((item) => <li key={item}>{item}</li>)}</ul>
                </>
              ) : null}
              {episode.menuItems?.length ? (
                <div style={{ display: "flex", flexWrap: "wrap", gap: 10, marginTop: 18 }}>
                  {episode.menuItems.map((item) => onMenu.has(item.id) ? (
                    <Link key={item.id} href={`/menu/${item.id}`} className="o-btn">Order {item.name}</Link>
                  ) : null)}
                </div>
              ) : null}
            </div>
          </div>
        ) : (
          <div className="o-tv-screen"><div className="o-tv-empty"><p>The first episode is coming soon. Each week you&rsquo;ll see how every meal on the menu is cooked, step by step.</p></div></div>
        )}

        {steps.length ? (
          <section aria-labelledby="tv-steps" style={{ marginTop: "2.5rem", maxWidth: "48rem" }}>
            <h2 id="tv-steps" style={{ fontSize: "1.3rem", margin: 0, color: "#fff" }}>Step by step</h2>
            <ol className="o-tv-steps">{steps.map((step, index) => <li key={index}>{step}</li>)}</ol>
          </section>
        ) : null}

        {seasons.map((season) => (
          <section key={season} aria-label={`Season ${season}`}>
            <h2 className="o-tv-season">Season {season}</h2>
            <div className="o-tv-row">
              {episodes.filter((e) => e.season === season).map((e) => <EpisodeCard key={e.id} episode={e} current={e.id === episode?.id} />)}
            </div>
          </section>
        ))}
      </div>
    </div>
  )
}

export async function WatchEpisodePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  return <WatchPage episodeId={id} />
}

/** Home page strip: the newest episodes. */
export function TvTeaser({ episodes }: { episodes: Episode[] }) {
  if (!episodes.length) return null
  return (
    <section className="o-section o-rel o-tv-teaser" aria-labelledby="home-tv">
      <div className="o-shell">
        <div className="o-section-head">
          <h2 id="home-tv" className="o-split o-split-lg">
            <span className="o-thin">Healthy Foods</span>
            <span className="o-heavy">TV</span>
          </h2>
          <Link href="/watch" className="o-link" style={{ minHeight: 44, display: "inline-flex", alignItems: "center" }}>All episodes</Link>
        </div>
        <p className="o-lede" style={{ marginTop: -8, marginBottom: 18 }}>Watch how this week&rsquo;s meals are cooked, step by step.</p>
        <div className="o-tv-row">
          {episodes.map((episode) => <EpisodeCard key={episode.id} episode={episode} />)}
        </div>
      </div>
    </section>
  )
}
