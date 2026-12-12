import Link from "next/link"
import type { Episode } from "@/lib/data"
import { youtubeId, youtubeThumb } from "@/lib/youtube"

export function EpisodeCard({ episode, current }: { episode: Episode; current?: boolean }) {
  const id = youtubeId(episode.youtube_url)
  return (
    <Link href={`/watch/${episode.id}`} className="o-tv-card" aria-current={current ? "true" : undefined}>
      <span className="o-tv-thumb">
        {id ? <img src={youtubeThumb(id)} alt="" loading="lazy" /> : null}
        <span className="o-tv-play" aria-hidden="true"><svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M8 5.5v13l11-6.5z" /></svg></span>
        {episode.is_live ? <span className="o-tv-dur" style={{ background: "var(--o-red)" }}>● LIVE</span> : null}
      </span>
      <strong>{episode.title}</strong>
    </Link>
  )
}

/** Home page strip: the newest episodes. */
export function TvTeaser({ episodes }: { episodes: Episode[] }) {
  if (!episodes.length) return null
  return (
    <section className="o-section o-rel o-tv-teaser" aria-labelledby="home-tv">
      <div className="o-shell">
        <div className="o-section-head">
          <h2 id="home-tv" className="o-split o-split-lg"><span className="o-thin">Healthy Foods</span><span className="o-heavy">TV</span></h2>
          <Link href="/watch" className="o-link" style={{ minHeight: 44, display: "inline-flex", alignItems: "center" }}>All episodes</Link>
        </div>
        <p className="o-lede" style={{ marginTop: -8, marginBottom: 18 }}>Watch how this week&rsquo;s meals are cooked, step by step.</p>
        <div className="o-tv-row">{episodes.map((e) => <EpisodeCard key={e.id} episode={e} />)}</div>
      </div>
    </section>
  )
}
