import type { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"
import { getPost } from "@/lib/data"
import { readingMinutes } from "@/lib/markdown"
import { plainText, renderRich } from "@/lib/rich"
import { getSettings } from "@/lib/settings"
import { share } from "@/lib/share"

type P = { params: Promise<{ slug: string }> }

export async function generateMetadata({ params }: P): Promise<Metadata> {
  const p = await getPost((await params).slug)
  if (!p) return {}
  const description = plainText(p.excerpt)
  return { title: p.title, description, ...share({ title: p.title, description, image: p.cover_url, path: `/blog/${p.slug}` }) }
}

export default async function PostPage({ params }: P) {
  const p = await getPost((await params).slug)
  if (!p) notFound()
  const s = await getSettings()
  const date = p.published_at ? new Intl.DateTimeFormat(s.locale, { day: "numeric", month: "long", year: "numeric" }).format(new Date(p.published_at)) : ""
  return (
    <article className="section" style={{ paddingTop: "1.5rem" }}>
      <div className="o-shell">
        <div className="prose" style={{ marginBottom: "1.5rem" }}>
          <Link href="/blog" className="muted" style={{ textDecoration: "none" }}>← All posts</Link>
          <h1 style={{ fontSize: "clamp(2rem, 5vw, 3rem)", fontWeight: 800, lineHeight: 1.05, letterSpacing: "-.03em", margin: "1rem 0 .5rem" }}>{p.title}</h1>
          <p className="muted" style={{ margin: 0 }}>{s.founder_name || "Chef Beauty"} · {date} · {readingMinutes(plainText(p.body))} min read</p>
        </div>
        {p.cover_url && <img src={p.cover_url} alt="" style={{ width: "100%", maxWidth: 1000, margin: "0 auto 2rem", aspectRatio: "16 / 9", objectFit: "cover", borderRadius: "var(--r-l)" }} />}
        <div className="prose o-rich" dangerouslySetInnerHTML={{ __html: renderRich(p.body, "markdown") }} />
        <div className="prose center" style={{ marginTop: "3rem" }}><Link className="o-btn" href="/menu">See this week’s menu</Link></div>
      </div>
    </article>
  )
}
