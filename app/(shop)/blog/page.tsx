import type { Metadata } from "next"
import Link from "next/link"
import { getPosts } from "@/lib/data"
import { getSettings } from "@/lib/settings"
import { readingMinutes } from "@/lib/markdown"

export const metadata: Metadata = { title: "Blog" }

export default async function BlogPage() {
  const [s, posts] = await Promise.all([getSettings(), getPosts()])
  const date = (d: string | null) => d ? new Intl.DateTimeFormat(s.locale, { day: "numeric", month: "long", year: "numeric" }).format(new Date(d)) : ""
  return (
    <section className="section" style={{ paddingTop: "2rem" }}>
      <div className="shell">
        <h1 className="split"><span className="thin">The kitchen</span><span className="heavy">blog</span></h1>
        <p className="lede">Recipes, healthy eating tips and stories from {s.founder_name || "Chef Beauty"}’s kitchen.</p>
        {posts.length === 0 ? <p className="muted" style={{ marginTop: "2rem" }}>The first post is coming soon.</p> : (
          <div className="posts" style={{ marginTop: "2rem" }}>
            {posts.map((p) => (
              <Link key={p.id} href={`/blog/${p.slug}`} className="post-card card">
                <div className="cv">{p.cover_url && <img src={p.cover_url} alt="" loading="lazy" />}</div>
                <div className="bd">
                  <span className="hint">{date(p.published_at)} · {readingMinutes(p.body)} min read</span>
                  <h3>{p.title}</h3>
                  {p.excerpt && <p className="muted" style={{ margin: 0 }}>{p.excerpt}</p>}
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </section>
  )
}
