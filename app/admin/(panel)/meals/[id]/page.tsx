import Link from "next/link"
import { notFound } from "next/navigation"
import { ActionForm, ConfirmButton, PhotoField } from "@/components/admin/forms"
import { deleteMeal, saveMeal } from "@/lib/admin-actions"
import { sql } from "@/lib/db"
import { RichEditor } from "@/components/admin/rich-editor"
import { renderRich } from "@/lib/rich"
import type { Meal } from "@/lib/data"
import { toMajor } from "@/lib/money"
import { getSettings } from "@/lib/settings"

export default async function EditMeal({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const s = await getSettings()
  const meal = id === "new" ? null : (await sql<Meal[]>`SELECT * FROM meals WHERE id = ${Number(id) || 0}`)[0]
  if (id !== "new" && !meal) notFound()
  const cats = (await sql<{ category: string }[]>`SELECT DISTINCT category FROM meals ORDER BY 1`).map((r) => r.category)
  return (
    <>
      <div className="adm-head"><div><Link href="/admin/meals" className="muted" style={{ textDecoration: "none" }}>← Meals</Link><h1>{meal ? meal.name : "New meal"}</h1></div></div>
      <div className="card pad" style={{ maxWidth: 760 }}>
        <ActionForm action={saveMeal}>
          <input type="hidden" name="id" value={meal?.id ?? ""} />
          <PhotoField name="photo_url" label="Photo" value={meal?.photo_url} folder="meals" />
          <div className="field"><label htmlFor="name">Name</label><input id="name" name="name" required defaultValue={meal?.name} placeholder="Jollof rice with grilled chicken" /></div>
          <div className="grid2">
            <div className="field"><label htmlFor="price">Price ({s.currency})</label><input id="price" name="price" inputMode="decimal" required defaultValue={meal ? toMajor(meal.price, s.currency) : ""} placeholder="4500" /></div>
            <div className="field"><label htmlFor="category">Category</label><input id="category" name="category" list="cats" defaultValue={meal?.category ?? "Meals"} /><datalist id="cats">{cats.map((c) => <option key={c} value={c} />)}</datalist></div>
          </div>
          <div className="field"><label>Description</label><RichEditor compact name="description" label="Description" initial={renderRich(meal?.description ?? "")} placeholder="What’s in it, portion size, spice level…" /></div>
          <div className="grid2">
            <label className="check"><input type="checkbox" name="available" defaultChecked={meal?.available ?? true} /> Available to book</label>
            <div className="field"><label htmlFor="sort_order">Order on the menu <span className="hint">(lower shows first)</span></label><input id="sort_order" name="sort_order" type="number" defaultValue={meal?.sort_order ?? 0} /></div>
          </div>
        </ActionForm>
        {meal && <form action={deleteMeal}><input type="hidden" name="id" value={meal.id} /><ConfirmButton message={`Delete ${meal.name}? Past bookings keep their details.`}>Delete this meal</ConfirmButton></form>}
      </div>
    </>
  )
}
