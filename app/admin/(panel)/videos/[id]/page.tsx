import Link from "next/link"
import { RichEditor } from "@/components/admin/rich-editor"
import { renderRich } from "@/lib/rich"
import { notFound } from "next/navigation"
import { ActionForm, ConfirmButton } from "@/components/admin/forms"
import { YoutubeField } from "@/components/admin/youtube-field"
import { deleteEpisode, saveEpisode } from "@/lib/admin-actions"
import { sql } from "@/lib/db"
import type { Episode } from "@/lib/data"

export default async function EditVideo({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const ep = id === "new" ? null : (await sql<Episode[]>`SELECT * FROM episodes WHERE id = ${Number(id) || 0}`)[0]
  if (id !== "new" && !ep) notFound()
  const meals = await sql<{ id: number; name: string }[]>`SELECT id, name FROM meals ORDER BY name`
  return (
    <>
      <div className="adm-head"><div><Link href="/admin/videos" className="muted" style={{ textDecoration: "none" }}>← Videos</Link><h1>{ep ? "Edit video" : "New video"}</h1></div></div>
      <div className="card pad" style={{ maxWidth: 860 }}>
        <ActionForm action={saveEpisode}>
          <input type="hidden" name="id" value={ep?.id ?? ""} />
          <YoutubeField value={ep?.youtube_url} />
          <div className="field"><label htmlFor="title">Title</label><input id="title" name="title" required defaultValue={ep?.title} placeholder="Cooking Saturday’s jollof live" /></div>
          <div className="field"><label>What’s it about? <span className="hint">(optional)</span></label><RichEditor compact name="summary" label="What’s it about?" initial={renderRich(ep?.summary ?? "")} placeholder="A few words about this episode" /></div>
          <div className="grid2">
            <div className="field"><label htmlFor="ingredients">Ingredients <span className="hint">(one per line)</span></label><textarea id="ingredients" name="ingredients" defaultValue={ep?.ingredients} style={{ minHeight: 160 }} /></div>
            <div className="field"><label htmlFor="steps">Method <span className="hint">(one step per line)</span></label><textarea id="steps" name="steps" defaultValue={ep?.steps} style={{ minHeight: 160 }} /></div>
          </div>
          <div className="field"><label htmlFor="meal_id">Meal customers can book <span className="hint">(optional)</span></label><select id="meal_id" name="meal_id" defaultValue={ep?.meal_id ?? ""}><option value="">None</option>{meals.map((m) => <option key={m.id} value={m.id}>{m.name}</option>)}</select></div>
          <label className="check"><input type="checkbox" name="is_live" defaultChecked={ep?.is_live ?? false} /> I’m live now — show a LIVE badge on the home page</label>
          <label className="check"><input type="checkbox" name="published" defaultChecked={ep?.published ?? true} /> Published — show it on the Watch page</label>
        </ActionForm>
        {ep && <form action={deleteEpisode}><input type="hidden" name="id" value={ep.id} /><ConfirmButton message="Delete this video from the app? (It stays on YouTube.)">Delete this video</ConfirmButton></form>}
      </div>
    </>
  )
}
