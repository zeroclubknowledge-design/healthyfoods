import { CartDrawer, CartProvider } from "@/components/cart"
import { Footer } from "@/components/footer"
import { Header } from "@/components/header"
import { getCurrentWeek } from "@/lib/data"
import { getSettings } from "@/lib/settings"
import { formatDay } from "@/lib/week"

export const dynamic = "force-dynamic"

export default async function ShopLayout({ children }: { children: React.ReactNode }) {
  const [s, week] = await Promise.all([getSettings(), getCurrentWeek()])
  const day = week ? formatDay(week.cook_date, s.locale, "short") : ""
  const badge = week ? { phase: week.phase, text: week.phase === "open" ? `Booking open · ${day}` : `Opens Mon · ${day}` } : null
  return (
    <CartProvider weekId={week?.id ?? null} canOrder={week?.phase === "open"} currency={s.currency} locale={s.locale}>
      <div className="page">
        <Header badge={badge} />
        <main>{children}</main>
        <Footer s={s} />
      </div>
      <CartDrawer />
    </CartProvider>
  )
}
