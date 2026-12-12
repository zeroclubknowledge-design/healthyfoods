import { AddButton } from "./cart"
import type { Meal } from "@/lib/data"
import { formatMoney } from "@/lib/money"

export function MealCard({ meal, currency, locale }: { meal: Meal; currency: string; locale: string }) {
  return (
    <article className="meal">
      <div className="ph">{meal.photo_url && <img src={meal.photo_url} alt={meal.name} loading="lazy" />}</div>
      <div className="bd">
        <h3>{meal.name}</h3>
        {meal.description && <p>{meal.description}</p>}
        <div className="ft">
          <span className="price">{formatMoney(meal.price, currency, locale)}</span>
          <AddButton meal={{ id: meal.id, name: meal.name, price: meal.price, photo: meal.photo_url }} />
        </div>
      </div>
    </article>
  )
}
