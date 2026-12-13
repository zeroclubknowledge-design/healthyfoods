import Link from "next/link"
import { plainText } from "@/lib/rich"
import type { Metadata } from "next"
import { sql } from "@/lib/db"
import type { Episode } from "@/lib/data"
import { youtubeId, youtubeThumb } from "@/lib/youtube"

export const metadata: Metadata = { title: "Videos" }

export default async function Videos({ searchParams }: { searchParams: Promise<{ saved?: string }> }) {
  const [eps, sp] = await Promise.all([sql<Episode[]>`SELECT * FROM episodes ORDER BY is_live DESC, coalesce(published_at, created_at) DESC`, searchParams])
  return (
    <>
      <div className="adm-head"><div><h1>Videos</h1><p>Share your YouTube videos and live streams. Customers watch them right inside the app.</p></div><Link className="btn" href="/admin/videos/new">+ New video</Link></div>
      {sp.saved && <p className="ok">Video saved.</p>}
      {eps.length === 0 ? <div className="empty">No videos yet. <Link className="link" href="/admin/videos/new">Add your first YouTube video</Link></div> : (
        <div className="list">
          {eps.map((e) => {
            const id = youtubeId(e.youtube_url)
            return (
              <Link key={e.id} href={`/admin/videos/${e.id}`} className="item">
                {id ? <img className="thumb wide" src={youtubeThumb(id)} alt="" /> : <span className="thumb wide" />}
                <span><b>{e.title}</b><span className="meta">{plainText(e.summary) || e.youtube_url}</span></span>
                <span className={`chip ${e.is_live ? "red" : e.published ? "green" : ""}`}>{e.is_live ? "● Live" : e.published ? "Published" : "Draft"}</span>
              </Link>
            )
          })}
        </div>
      )}
    </>
  )
}
