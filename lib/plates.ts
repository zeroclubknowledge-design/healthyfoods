import { portionsLeft, type Meal, type MenuMeal } from "./data"
import { renderRichInline } from "./rich"
import { formatMoney } from "./money"

export const PASTELS = ["#ffb8a8", "#b9d8ff", "#ffe08a", "#c4e8b5", "#e0c6ff", "#ffc9e0", "#a9e6dc", "#ffd0a0"]
export const pastel = (i: number) => PASTELS[((i % PASTELS.length) + PASTELS.length) % PASTELS.length]

/** "Jollof Rice with Chicken" -> thin "Jollof Rice" over heavy "with Chicken". A one-word name sits under its category. */
export function splitName(name: string, fallbackTop: string) {
  const words = name.trim().split(/\s+/)
  if (words.length === 1) return { thin: fallbackTop, heavy: words[0] }
  const cut = words.length === 2 ? 1 : Math.ceil(words.length / 2)
  return { thin: words.slice(0, cut).join(" "), heavy: words.slice(cut).join(" ") }
}

const LEADS: Record<string, string> = { soups: "Hearty", salads: "Fresh", bowls: "Power", mains: "The", drinks: "Cold", desserts: "Sweet", rice: "Party", swallow: "With" }
export function sectionTitle(name: string) {
  const words = name.trim().split(/\s+/)
  if (words.length > 1) return splitName(name, "")
  return { thin: LEADS[name.trim().toLowerCase()] || "The", heavy: name.trim() }
}

export type PlateCard = { id: number; href: string; name: string; thin: string; heavy: string; price: number; priceText: string; description: string; photo: string; accent: string; left: number | null }

/** Show "n left" on a card once a meal is down to this many portions. */
export const FEW_LEFT = 10

export function toPlateCard(m: Meal | MenuMeal, index: number, currency: string, locale: string): PlateCard {
  const { thin, heavy } = splitName(m.name, m.category || "House")
  const left = "portions" in m ? portionsLeft(m) : null
  return { id: m.id, href: `/menu/${m.id}`, left, name: m.name, thin, heavy, price: m.price, priceText: formatMoney(m.price, currency, locale), description: renderRichInline(m.description), photo: m.photo_url, accent: pastel(index) }
}
