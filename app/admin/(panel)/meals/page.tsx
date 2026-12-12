import Link from "next/link"
import type { Metadata } from "next"
import { sql } from "@/lib/db"
import type { Meal } from "@/lib/data"
import { formatMoney } from "@/lib/money"
import { getSettings } from "@/lib/settings"

export const metadata: Metadata = { title: "Meals" }

export default async function Meals({ searchParams }: { searchParams: Promise<{ saved?: string }> }) {
  const [s, meals, sp] = await Promise.all([getSettings(), sql<Meal[]>`SELECT * FROM meals ORDER BY category, sort_order, name`, searchParams])
  return (
    <>
      <div className="adm-head"><div><h1>Meals</h1><p>Everything you cook. Pick which ones are on each Saturday’s menu under Saturday menus.</p></div><Link className="btn" href="/admin/meals/new">+ New meal</Link></div>
      {sp.saved && <p className="ok">Meal saved.</p>}
      {meals.length === 0 ? <div className="empty">No meals yet. <Link className="link" href="/admin/meals/new">Add your first meal</Link></div> : (
        <div className="list">
          {meals.map((m) => (
            <Link key={m.id} href={`/admin/meals/${m.id}`} className="item">
              {m.photo_url ? <img className="thumb" src={m.photo_url} alt="" /> : <span className="thumb" />}
              <span><b>{m.name}</b><span className="meta">{m.category} · {formatMoney(m.price, s.currency, s.locale)}</span></span>
              {!m.available ? <span className="chip red">Hidden</span> : <span className="chip">Edit</span>}
            </Link>
          ))}
        </div>
      )}
    </>
  )
}
