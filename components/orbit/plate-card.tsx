import { AddButton } from "../cart"
import { arcPath } from "./geometry"
import type { PlateCard as Card } from "@/lib/plates"

const CARD_ARC = arcPath(196, 344, 200, 236, 176, 44)

/** A meal on a glass card: the photo floats over a pastel arc, name in thin over heavy. */
export function PlateCard({ card, showDescription = false }: { card: Card; showDescription?: boolean }) {
  return (
    <article id={`m-${card.id}`} className="o-card o-glass" style={{ "--o-accent": card.accent, scrollMarginTop: 100 } as React.CSSProperties}>
      <svg className="o-card-arc" viewBox="0 0 400 400" aria-hidden="true"><path d={CARD_ARC} /></svg>
      {card.photo
        ? <img className="o-card-dish o-photo" src={card.photo} alt="" width={240} height={240} loading="lazy" />
        : <span className="o-card-dish o-noimg" aria-hidden="true">{card.name.trim().charAt(0)}</span>}
      <h3 className="o-card-name">
        <span className="o-thin">{card.thin}</span>
        <span className="o-heavy">{card.heavy}</span>
      </h3>
      {showDescription && card.description ? <p className="o-card-desc o-rich" dangerouslySetInnerHTML={{ __html: card.description }} /> : null}
      <div className="o-card-foot">
        <span className="o-price">{card.priceText}</span>
        <AddButton meal={{ id: card.id, name: card.name, price: card.price, photo: card.photo }} />
      </div>
    </article>
  )
}
