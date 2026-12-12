import Link from "next/link"
import { notFound } from "next/navigation"
import { ActionForm, ConfirmButton, PhotoField } from "@/components/admin/forms"
import { deletePost, savePost } from "@/lib/admin-actions"
import { sql } from "@/lib/db"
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
          <div className="field"><label htmlFor="title">Title</label><input id="title" name="title" required defaultValue={post?.title} placeholder="5 swaps for a healthier jollof" /></div>
          <PhotoField name="cover_url" label="Cover photo" value={post?.cover_url} folder="blog" />
          <div className="field"><label htmlFor="excerpt">Short summary <span className="hint">(shows on the blog list)</span></label><textarea id="excerpt" name="excerpt" defaultValue={post?.excerpt} style={{ minHeight: 70 }} /></div>
          <div className="field">
            <label htmlFor="body">Post</label>
            <textarea id="body" name="body" defaultValue={post?.body} style={{ minHeight: 360, fontSize: 16 }} placeholder={"Write your post here.\n\n## A heading\nUse **bold**, *italic*, - lists and [links](https://…)."} />
            <span className="hint">Tips: start a line with ## for a heading, - for a list, &gt; for a quote. Put **stars** around words for bold. Leave an empty line between paragraphs.</span>
          </div>
          <label className="check"><input type="checkbox" name="published" defaultChecked={post?.published ?? false} /> Published — show it on the Blog page</label>
        </ActionForm>
        {post && <form action={deletePost}><input type="hidden" name="id" value={post.id} /><ConfirmButton message="Delete this post?">Delete this post</ConfirmButton></form>}
      </div>
    </>
  )
}
