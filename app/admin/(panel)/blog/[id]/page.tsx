import Link from "next/link"
import { notFound } from "next/navigation"
import { ActionForm, ConfirmButton, PhotoField } from "@/components/admin/forms"
import { deletePost, savePost } from "@/lib/admin-actions"
import { sql } from "@/lib/db"
import { RichEditor } from "@/components/admin/rich-editor"
import { renderRich } from "@/lib/rich"
import type { Post } from "@/lib/data"

export default async function EditPost({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const post = id === "new" ? null : (await sql<Post[]>`SELECT * FROM posts WHERE id = ${Number(id) || 0}`)[0]
  if (id !== "new" && !post) notFound()
  return (
    <>
      <div className="adm-head">
        <div><Link href="/admin/blog" className="muted" style={{ textDecoration: "none" }}>← Blog</Link><h1>{post ? "Edit post" : "New post"}</h1></div>
        {post?.published && <a className="btn ghost sm" href={`/blog/${post.slug}`} target="_blank">View post ↗</a>}
      </div>
      <div className="card pad" style={{ maxWidth: 860 }}>
        <ActionForm action={savePost}>
          <input type="hidden" name="id" value={post?.id ?? ""} />
          <input name="title" required defaultValue={post?.title} placeholder="Title" aria-label="Title" className="note-title" />
          <RichEditor media name="body" initial={renderRich(post?.body ?? "", "markdown")} label="Post" placeholder="Write your post here. Tap Aa to format it." meta={post ? `Edited ${new Date(post.updated_at).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })}` : "New post"} />
          <h2 style={{ fontSize: "1.1rem", margin: "1rem 0 0" }}>Post settings</h2>
          <PhotoField name="cover_url" label="Cover photo" value={post?.cover_url} folder="blog" />
          <div className="field"><label>Short summary <span className="hint">(shows on the blog list)</span></label><RichEditor compact name="excerpt" label="Short summary" initial={renderRich(post?.excerpt ?? "")} placeholder="One or two lines about this post" /></div>
          <label className="check"><input type="checkbox" name="published" defaultChecked={post?.published ?? false} /> Published — show it on the Blog page</label>
        </ActionForm>
        {post && <form action={deletePost}><input type="hidden" name="id" value={post.id} /><ConfirmButton message="Delete this post?">Delete this post</ConfirmButton></form>}
      </div>
    </>
  )
}
