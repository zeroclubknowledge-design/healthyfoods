import type { Metadata } from "next"
import { plainText, renderRichInline } from "@/lib/rich"
import Link from "next/link"
import { Arcs } from "@/components/orbit/Arcs"
import { getPosts } from "@/lib/data"
import { readingMinutes } from "@/lib/markdown"
import { getSettings } from "@/lib/settings"
import { share } from "@/lib/share"

export const metadata: Metadata = { title: "Blog", ...share({ title: "Blog" }) }

export default async function BlogPage() {
  const [s, posts] = await Promise.all([getSettings(), getPosts()])
  const date = (d: string | null) => d ? new Intl.DateTimeFormat(s.locale, { day: "numeric", month: "long", year: "numeric" }).format(new Date(d)) : ""
  return (
    <>
      <section className="o-pagehero">
        <Arcs variant="page" />
        <div className="o-shell">
          <h1 className="o-split o-split-xl"><span className="o-thin">From the</span><span className="o-heavy">Kitchen</span></h1>
          <p className="o-lede" style={{ marginTop: 12 }}>Recipes, healthy eating tips and stories from {s.founder_name || "Chef Beauty"}&rsquo;s kitchen.</p>
        </div>
      </section>
      <div className="o-shell" style={{ paddingBottom: "4rem" }}>
        {posts.length ? (
          <div className="o-posts">
            {posts.map((p) => (
              <Link key={p.id} href={`/blog/${p.slug}`} className="o-post o-glass">
                <span className="o-post-cover">{p.cover_url ? <img src={p.cover_url} alt="" loading="lazy" /> : null}</span>
                <small style={{ paddingInline: ".4rem", color: "var(--o-green-deep)", fontWeight: 600 }}>{date(p.published_at)} · {readingMinutes(plainText(p.body))} min read</small>
                <strong>{p.title}</strong>
                {p.excerpt ? <p className="o-rich" dangerouslySetInnerHTML={{ __html: renderRichInline(p.excerpt) }} /> : null}
              </Link>
            ))}
          </div>
        ) : <p className="o-lede">The first post is coming soon.</p>}
      </div>
    </>
  )
}
