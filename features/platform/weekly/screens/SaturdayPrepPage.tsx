'use client'

import { useCallback, useEffect, useMemo, useState } from 'react'
import Link from 'next/link'
import { useRouter, useSearchParams } from 'next/navigation'
import { gql, request } from 'graphql-request'
import { ChefHat, MapPin, Phone, Printer, RefreshCw, Store, Wallet } from 'lucide-react'
import { PageBreadcrumbs } from '@/features/dashboard/components/PageBreadcrumbs'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import { formatCookDay, weeklyPhase } from '@/features/lib/weekly-menu'
import { venueDateString } from '@/features/lib/venue-time'
import { minorToMajorUnits } from '@/features/lib/currency-units'

type WeekRow = { id: string; title: string; cookDate: string; status: string }
type Order = {
  id: string
  orderNumber: string
  orderType: string
  status: string
  total: number
  createdAt: string
  customerName: string | null
  customerEmail: string | null
  customerPhone: string | null
  deliveryAddress: string | null
  deliveryAddress2: string | null
  deliveryCity: string | null
  deliveryState: string | null
  deliveryZip: string | null
  orderItems: { id: string; quantity: number; itemNameSnapshot: string | null; modifiersSnapshot: any; specialInstructions: string | null }[]
  payments: { id: string; status: string; amount: number; paymentMethod: string | null }[]
}

const WEEKS = gql`
  query PrepWeeks {
    weeklyMenus(orderBy: [{ cookDate: desc }]) { id title cookDate status }
    storeSettings { timezone locale currencyCode }
  }
`
const ORDERS = gql`
  query PrepOrders($week: ID!) {
    restaurantOrders(where: { weeklyMenu: { id: { equals: $week } }, status: { not: { equals: "cancelled" } } }, orderBy: [{ createdAt: asc }]) {
      id orderNumber orderType status total createdAt
      customerName customerEmail customerPhone
      deliveryAddress deliveryAddress2 deliveryCity deliveryState deliveryZip
      orderItems { id quantity itemNameSnapshot modifiersSnapshot specialInstructions }
      payments { id status amount paymentMethod }
    }
  }
`

const PAID = new Set(['succeeded', 'captured', 'paid', 'partially_refunded'])
const METHOD: Record<string, string> = { credit_card: 'Card', debit_card: 'Card', cash: 'Cash / transfer', paypal: 'PayPal', apple_pay: 'Apple Pay', google_pay: 'Google Pay', gift_card: 'Gift card', other: 'Other' }

function paymentOf(order: Order) {
  const paid = order.payments.filter((p) => PAID.has(p.status)).reduce((sum, p) => sum + (p.amount || 0), 0)
  const method = order.payments[0]?.paymentMethod || ''
  return { paid: paid >= order.total && order.total > 0, amount: paid, method: METHOD[method] || method || '—' }
}

function addressOf(order: Order) {
  return [order.deliveryAddress, order.deliveryAddress2, [order.deliveryCity, order.deliveryState, order.deliveryZip].filter(Boolean).join(' ')].filter((x) => x && String(x).trim()).join(', ')
}

export function SaturdayPrepPage() {
  const router = useRouter()
  const params = useSearchParams()
  const [weeks, setWeeks] = useState<WeekRow[]>([])
  const [orders, setOrders] = useState<Order[]>([])
  const [settings, setSettings] = useState({ timezone: 'UTC', locale: 'en-US', currencyCode: 'USD' })
  const [weekId, setWeekId] = useState<string | null>(params?.get('week') || null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const money = useMemo(() => {
    const f = new Intl.NumberFormat(settings.locale, { style: 'currency', currency: settings.currencyCode })
    return (minor: number) => f.format(minorToMajorUnits(minor || 0, settings.currencyCode))
  }, [settings])

  useEffect(() => {
    request('/api/graphql', WEEKS).then((data: any) => {
      const tz = data.storeSettings?.timezone || 'UTC'
      setSettings({ timezone: tz, locale: data.storeSettings?.locale || 'en-US', currencyCode: data.storeSettings?.currencyCode || 'USD' })
      const list: WeekRow[] = data.weeklyMenus || []
      setWeeks(list)
      if (!weekId && list.length) {
        const today = venueDateString(new Date(), tz)
        const upcoming = [...list].filter((w) => w.cookDate >= today).sort((a, b) => a.cookDate.localeCompare(b.cookDate))[0]
        setWeekId((upcoming || list[0]).id)
      }
      if (!list.length) setLoading(false)
    }).catch((e) => { setError(e?.response?.errors?.[0]?.message || 'Could not load weeks'); setLoading(false) })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const loadOrders = useCallback(async () => {
    if (!weekId) return
    setLoading(true)
    try {
      const data: any = await request('/api/graphql', ORDERS, { week: weekId })
      setOrders(data.restaurantOrders || [])
      setError(null)
    } catch (e: any) {
      setError(e?.response?.errors?.[0]?.message || 'Could not load orders')
    } finally {
      setLoading(false)
    }
  }, [weekId])

  useEffect(() => { loadOrders() }, [loadOrders])

  const week = weeks.find((w) => w.id === weekId) || null
  const cookList = useMemo(() => {
    const map = new Map<string, { name: string; qty: number; notes: string[] }>()
    for (const order of orders) {
      for (const line of order.orderItems) {
        const mods = Array.isArray(line.modifiersSnapshot) ? line.modifiersSnapshot.map((m: any) => m?.name).filter(Boolean) : []
        const name = [line.itemNameSnapshot || 'Item', mods.length ? `(${mods.join(', ')})` : ''].filter(Boolean).join(' ')
        const row = map.get(name) || { name, qty: 0, notes: [] }
        row.qty += line.quantity || 0
        if (line.specialInstructions?.trim()) row.notes.push(`#${order.orderNumber}: ${line.specialInstructions.trim()}`)
        map.set(name, row)
      }
    }
    return [...map.values()].sort((a, b) => b.qty - a.qty)
  }, [orders])

  const totals = useMemo(() => {
    let received = 0, outstanding = 0, deliveries = 0
    for (const order of orders) {
      const p = paymentOf(order)
      if (p.paid) received += order.total
      else outstanding += order.total
      if (order.orderType === 'delivery') deliveries++
    }
    return { received, outstanding, deliveries, meals: cookList.reduce((s, r) => s + r.qty, 0) }
  }, [orders, cookList])

  const choose = (id: string) => {
    setWeekId(id)
    router.replace(`/dashboard/platform/saturday-prep?week=${id}`)
  }

  return (
    <>
      <PageBreadcrumbs items={[{ type: 'link', label: 'Dashboard', href: '' }, { type: 'page', label: 'Platform' }, { type: 'page', label: 'Saturday Prep' }]} />
      <div className="flex flex-col print:block">
        <div className="px-4 md:px-6 py-4 border-b border-border flex items-start justify-between gap-4 flex-wrap print:hidden">
          <div>
            <h1 className="text-2xl font-semibold tracking-tight">Saturday Prep</h1>
            <p className="text-sm text-muted-foreground mt-0.5">Every order for the week: what to cook, who it&rsquo;s for, where it goes, and whether it&rsquo;s paid.</p>
          </div>
          <div className="flex items-center gap-2">
            <select className="h-8 rounded-md border bg-background px-2 text-sm" value={weekId || ''} onChange={(e) => choose(e.target.value)} aria-label="Week">
              {weeks.map((w) => <option key={w.id} value={w.id}>{formatCookDay(w.cookDate, settings.locale, 'short')}{w.status !== 'published' ? ' (draft)' : ''}</option>)}
            </select>
            <Button variant="outline" size="sm" className="h-8 text-xs" onClick={loadOrders}><RefreshCw size={13} className="mr-1.5" /> Refresh</Button>
            <Button size="sm" className="h-8 text-xs" onClick={() => window.print()}><Printer size={13} className="mr-1.5" /> Print</Button>
          </div>
        </div>

        {error ? <div className="mx-4 md:mx-6 mt-4 rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">{error}</div> : null}

        {!weeks.length && !loading ? (
          <div className="m-6 rounded-lg border border-dashed p-10 text-center text-sm text-muted-foreground">
            No Saturday menus yet. <Link className="underline" href="/dashboard/platform/weekly-menu">Create this week&rsquo;s menu</Link> to start taking orders.
          </div>
        ) : null}

        {week ? (
          <div className="space-y-6 p-4 md:p-6">
            <div>
              <h2 className="text-xl font-semibold">{formatCookDay(week.cookDate, settings.locale)}</h2>
              <p className="text-sm text-muted-foreground">{week.title} · {weeklyPhase(week, settings.timezone) === 'open' ? 'Still taking orders until Friday night' : weeklyPhase(week, settings.timezone) === 'upcoming' ? 'Ordering opens Monday' : 'Ordering closed — ready to cook'}</p>
            </div>

            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {[
                { label: 'Orders', value: String(orders.length), icon: Store },
                { label: 'Meals to cook', value: String(totals.meals), icon: ChefHat },
                { label: 'Payments received', value: money(totals.received), icon: Wallet },
                { label: 'Awaiting payment', value: money(totals.outstanding), icon: Wallet },
              ].map((stat) => (
                <div key={stat.label} className="rounded-lg border p-4">
                  <p className="flex items-center gap-1.5 text-xs font-medium uppercase tracking-wider text-muted-foreground"><stat.icon size={13} /> {stat.label}</p>
                  <p className="mt-1 text-2xl font-semibold tabular-nums">{stat.value}</p>
                </div>
              ))}
            </div>

            <section>
              <h3 className="mb-2 text-base font-semibold">Cook list</h3>
              {cookList.length ? (
                <div className="overflow-hidden rounded-lg border">
                  <table className="w-full text-sm">
                    <thead className="bg-muted/60 text-left text-xs uppercase tracking-wider text-muted-foreground">
                      <tr><th className="px-3 py-2 w-20">Qty</th><th className="px-3 py-2">Meal</th><th className="px-3 py-2">Special requests</th></tr>
                    </thead>
                    <tbody>
                      {cookList.map((row) => (
                        <tr key={row.name} className="border-t align-top">
                          <td className="px-3 py-2 text-lg font-semibold tabular-nums">{row.qty}</td>
                          <td className="px-3 py-2 font-medium">{row.name}</td>
                          <td className="px-3 py-2 text-muted-foreground">{row.notes.length ? row.notes.map((n) => <div key={n}>{n}</div>) : '—'}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : <p className="text-sm text-muted-foreground">{loading ? 'Loading…' : 'No orders for this Saturday yet.'}</p>}
            </section>

            <section>
              <h3 className="mb-2 text-base font-semibold">Orders &amp; addresses <span className="text-sm font-normal text-muted-foreground">({totals.deliveries} deliver{totals.deliveries === 1 ? 'y' : 'ies'}, {orders.length - totals.deliveries} pickup)</span></h3>
              <div className="grid gap-3 lg:grid-cols-2 print:grid-cols-2">
                {orders.map((order) => {
                  const pay = paymentOf(order)
                  const address = addressOf(order)
                  return (
                    <article key={order.id} className="rounded-lg border p-4 break-inside-avoid">
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <Link href={`/dashboard/platform/orders/${order.id}`} className="font-semibold hover:underline">#{order.orderNumber} · {order.customerName || 'Guest'}</Link>
                          <p className="text-xs text-muted-foreground">{new Date(order.createdAt).toLocaleString(settings.locale, { weekday: 'short', day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit', timeZone: settings.timezone })}</p>
                        </div>
                        <span className={cn('shrink-0 rounded-full px-2 py-0.5 text-xs font-semibold', pay.paid ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-300' : 'bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-300')}>
                          {pay.paid ? `Paid ${money(order.total)}` : `Due ${money(order.total - pay.amount)}`}
                        </span>
                      </div>
                      <ul className="mt-3 space-y-0.5 text-sm">
                        {order.orderItems.map((line) => (
                          <li key={line.id}><span className="font-semibold tabular-nums">{line.quantity}×</span> {line.itemNameSnapshot}{line.specialInstructions ? <span className="text-muted-foreground"> — {line.specialInstructions}</span> : null}</li>
                        ))}
                      </ul>
                      <div className="mt-3 space-y-1 border-t pt-3 text-sm">
                        <p className="flex gap-1.5"><MapPin size={14} className="mt-0.5 shrink-0 text-muted-foreground" />{order.orderType === 'delivery' ? (address || 'No address given') : 'Pickup'}</p>
                        {order.customerPhone ? <p className="flex gap-1.5"><Phone size={14} className="mt-0.5 shrink-0 text-muted-foreground" /><a className="hover:underline" href={`tel:${order.customerPhone}`}>{order.customerPhone}</a></p> : null}
                        {order.customerEmail ? <p className="pl-5 text-muted-foreground">{order.customerEmail}</p> : null}
                        <p className="pl-5 text-xs text-muted-foreground">{pay.method}</p>
                      </div>
                    </article>
                  )
                })}
              </div>
            </section>
          </div>
        ) : null}
      </div>
    </>
  )
}

export default SaturdayPrepPage
