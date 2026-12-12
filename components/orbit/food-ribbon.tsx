import Link from "next/link"
import type { Meal } from "@/lib/data"
import { formatMoney } from "@/lib/money"
import { pastel } from "@/lib/plates"

/**
 * A slow, endless strip of the kitchen's meals, from the photos the admin uploads.
 * Short lists are repeated so the strip is always full; the copy is hidden from screen readers.
 */
export function FoodRibbon({ meals, onMenu, currency, locale }: { meals: Meal[]; onMenu: Set<number>; currency: string; locale: string }) {
  if (!meals.length) return null
  let row = meals
  while (row.length < 10) row = [...row, ...meals]
  const seconds = Math.max(28, row.length * 4)
  const item = (m: Meal, i: number, copy: boolean) => (
    <li key={`${copy ? "b" : "a"}${i}`} aria-hidden={copy || i >= meals.length ? true : undefined}>
      <Link href={onMenu.has(m.id) ? `/menu#m-${m.id}` : "/menu"} tabIndex={copy || i >= meals.length ? -1 : undefined} className="o-ribbon-item" style={{ "--o-accent": pastel(i) } as React.CSSProperties}>
        <img src={m.photo_url} alt="" width={64} height={64} loading="lazy" />
        <span><strong>{m.name}</strong><small>{m.category ? `${m.category} · ` : ""}{formatMoney(m.price, currency, locale)}</small></span>
      </Link>
    </li>
  )
  return (
    <section className="o-ribbon" aria-label="Meals from the kitchen">
      <ul className="o-ribbon-track" style={{ "--o-ribbon-s": `${seconds}s` } as React.CSSProperties}>
        {row.map((m, i) => item(m, i, false))}
        {row.map((m, i) => item(m, i, true))}
      </ul>
    </section>
  )
}
