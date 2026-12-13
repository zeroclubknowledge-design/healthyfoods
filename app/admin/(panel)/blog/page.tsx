import Link from "next/link"
import { plainText } from "@/lib/rich"
import type { Metadata } from "next"
import { sql } from "@/lib/db"
import type { Post } from "@/lib/data"

export const metadata: Metadata = { title: "Blog" }

export default async function Blog({ searchParams }: { searchParams: Promise<{ saved?: string }> }) {
  const [posts, sp] = await Promise.all([sql<Post[]>`SELECT * FROM posts ORDER BY coalesce(published_at, created_at) DESC`, searchParams])
  return (
    <>
      <div className="adm-head"><div><h1>Blog</h1><p>Write about food, recipes and healthy eating. Published posts show on the Blog page.</p></div><Link className="btn" href="/admin/blog/new">+ New post</Link></div>
      {sp.saved && <p className="ok">Post saved.</p>}
      {posts.length === 0 ? <div className="empty">No posts yet. <Link className="link" href="/admin/blog/new">Write your first post</Link></div> : (
        <div className="list">
          {posts.map((p) => (
            <Link key={p.id} href={`/admin/blog/${p.id}`} className="item">
              {p.cover_url ? <img className="thumb wide" src={p.cover_url} alt="" /> : <span className="thumb wide" />}
              <span><b>{p.title}</b><span className="meta">{plainText(p.excerpt) || "No summary"}</span></span>
              <span className={`chip ${p.published ? "green" : ""}`}>{p.published ? "Published" : "Draft"}</span>
            </Link>
          ))}
        </div>
      )}
    </>
  )
}
