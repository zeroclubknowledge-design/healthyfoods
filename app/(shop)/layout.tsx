import "../orbit.css"
import { CartProvider } from "@/components/cart"
import { Dock, Header, type WeekStatus } from "@/components/orbit/chrome"
import { Footer } from "@/components/orbit/footer"
import { currentCustomer } from "@/lib/customer"
import { getCurrentWeek } from "@/lib/data"
import { unreadCount } from "@/lib/notifications"
import { getSettings } from "@/lib/settings"
import { formatDay } from "@/lib/week"

export const dynamic = "force-dynamic"

export default async function ShopLayout({ children }: { children: React.ReactNode }) {
  const [s, week, me] = await Promise.all([getSettings(), getCurrentWeek(), currentCustomer()])
  const day = week ? formatDay(week.cook_date, s.locale, "short") : ""
  const status: WeekStatus = !week ? { phase: "none", label: "Menu soon" }
    : week.phase === "open" ? { phase: "open", label: `Open · ${day}` }
    : { phase: week.phase, label: `Opens Mon · ${day}` }
  return (
    <CartProvider weekId={week?.id ?? null} canOrder={week?.phase === "open"} currency={s.currency} locale={s.locale}>
      <div className={me ? "orbit-ui o-page o-page-nofoot" : "orbit-ui o-page"}>
        <Header week={status} user={me ? { name: me.name, email: me.email, photo: me.photo_url, phone: me.phone, address: me.address, unread: await unreadCount(me.id) } : null} />
        <main>{children}</main>
        {/* Signed-in customers have the tab bar and their account instead of the footer. */}
        {me ? null : <Footer s={s} />}
        <Dock tabs={Boolean(me)} />
      </div>
    </CartProvider>
  )
}
