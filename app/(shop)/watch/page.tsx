import type { Metadata } from "next"
import Link from "next/link"
import { getEpisodes } from "@/lib/data"
import { getSettings } from "@/lib/settings"
import { youtubeEmbed, youtubeId, youtubeThumb } from "@/lib/youtube"

export const metadata: Metadata = { title: "Watch" }

export default async function WatchPage() {
  const [s, episodes] = await Promise.all([getSettings(), getEpisodes()])
  const chef = s.founder_name || "Chef Beauty"
  const top = episodes.find((e) => e.is_live) ?? episodes[0]
  const topId = top ? youtubeId(top.youtube_url) : null
  const rest = episodes.filter((e) => e !== top)
  return (
    <div className="dark" style={{ minHeight: "100%" }}>
      <section className="section" style={{ paddingTop: "2rem" }}>
        <div className="shell">
          <h1 className="split"><span className="thin">Cook with</span><span className="heavy">{chef}</span></h1>
          <p className="lede muted">Watch {chef} cook live and on demand, right here. Every video comes with the full recipe.</p>
          {top && topId ? (
            <div style={{ marginTop: "2rem", display: "grid", gap: "1rem" }}>
              <div className="player"><iframe src={youtubeEmbed(topId)} title={top.title} allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowFullScreen /></div>
              <div className="row" style={{ justifyContent: "space-between" }}>
                <div>{top.is_live && <span className="live" style={{ marginBottom: ".5rem" }}><i /> LIVE NOW</span>}<h2 className="h3" style={{ fontSize: "1.4rem" }}>{top.title}</h2></div>
                <Link className="btn" href={`/watch/${top.id}`}>Recipe & details</Link>
              </div>
            </div>
          ) : <p className="muted" style={{ marginTop: "2rem" }}>The first episode is coming soon.</p>}
          {rest.length > 0 && (
            <>
              <h2 className="cat-title" style={{ color: "#fff" }}>More episodes</h2>
              <div className="tv-grid">
                {rest.map((e) => {
                  const id = youtubeId(e.youtube_url)
                  return <Link key={e.id} href={`/watch/${e.id}`} className="ep"><div className="th">{id && <img src={youtubeThumb(id)} alt="" loading="lazy" />}</div><h3>{e.title}</h3></Link>
                })}
              </div>
            </>
          )}
          {s.youtube_channel && <p style={{ marginTop: "2.5rem" }}><a className="btn ghost" href={s.youtube_channel} target="_blank" rel="noopener noreferrer">Subscribe on YouTube</a></p>}
        </div>
      </section>
    </div>
  )
}
