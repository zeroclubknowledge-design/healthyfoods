'use client'

import { useCallback, useEffect, useMemo, useState } from 'react'
import Link from 'next/link'
import { gql, request } from 'graphql-request'
import { CalendarDays, Check, ClipboardList, Plus, RefreshCw, Search, Trash2 } from 'lucide-react'
import { PageBreadcrumbs } from '@/features/dashboard/components/PageBreadcrumbs'
import { confirmAction } from '@/features/dashboard/components/ConfirmDialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { cn } from '@/lib/utils'
import { formatCookDay, isSaturday, nextSaturday, weeklyOrderingWindow, weeklyPhase } from '@/features/lib/weekly-menu'
import { addDays, venueDateString } from '@/features/lib/venue-time'
import { minorToMajorUnits } from '@/features/lib/currency-units'

type Week = {
  id: string
  title: string
  cookDate: string
  status: string
  note: string | null
  menuItems: { id: string }[]
  ordersCount: number
}
type Meal = { id: string; name: string; price: number; available: boolean; thumbnail: string | null; category: { id: string; name: string } | null }

const LOAD = gql`
  query WeeklyMenusAdmin {
    weeklyMenus(orderBy: [{ cookDate: desc }]) { id title cookDate status note menuItems { id } ordersCount }
    menuItems(orderBy: [{ name: asc }]) { id name price available thumbnail category { id name } }
    storeSettings { timezone locale currencyCode }
  }
`
const CREATE = gql`mutation CreateWeek($data: WeeklyMenuCreateInput!) { createWeeklyMenu(data: $data) { id } }`
const UPDATE = gql`mutation UpdateWeek($id: ID!, $data: WeeklyMenuUpdateInput!) { updateWeeklyMenu(where: { id: $id }, data: $data) { id } }`
const DELETE = gql`mutation DeleteWeek($id: ID!) { deleteWeeklyMenu(where: { id: $id }) { id } }`

function errorText(error: any) {
  return error?.response?.errors?.[0]?.message || error?.message || 'Something went wrong'
}

type Draft = { id?: string; title: string; cookDate: string; status: string; note: string; itemIds: string[] }

export function WeeklyMenuPage() {
  const [weeks, setWeeks] = useState<Week[]>([])
  const [meals, setMeals] = useState<Meal[]>([])
  const [settings, setSettings] = useState<{ timezone: string; locale: string; currencyCode: string }>({ timezone: 'UTC', locale: 'en-US', currencyCode: 'USD' })
  const [draft, setDraft] = useState<Draft | null>(null)
  const [query, setQuery] = useState('')
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [notice, setNotice] = useState<string | null>(null)

  const money = useMemo(() => new Intl.NumberFormat(settings.locale, { style: 'currency', currency: settings.currencyCode }), [settings])
  const today = venueDateString(new Date(), settings.timezone)

  const blank = useCallback((): Draft => {
    // The first Saturday after today (on a Saturday, that week's ordering has closed) that has no menu yet.
    const taken = new Set(weeks.map((w) => w.cookDate))
    let date = nextSaturday(addDays(today, 1))
    while (taken.has(date)) date = addDays(date, 7)
    return { title: `Saturday ${formatCookDay(date, settings.locale, 'short').replace(/^\w+,?\s*/, '')}`, cookDate: date, status: 'draft', note: '', itemIds: [] }
  }, [weeks, today, settings.locale])

  const load = useCallback(async (selectId?: string) => {
    setLoading(true)
    try {
      const data: any = await request('/api/graphql', LOAD)
      setWeeks(data.weeklyMenus || [])
      setMeals(data.menuItems || [])
      if (data.storeSettings) setSettings({ timezone: data.storeSettings.timezone || 'UTC', locale: data.storeSettings.locale || 'en-US', currencyCode: data.storeSettings.currencyCode || 'USD' })
      const pick = (data.weeklyMenus || []).find((w: Week) => w.id === selectId) || (data.weeklyMenus || []).find((w: Week) => w.cookDate >= venueDateString(new Date(), data.storeSettings?.timezone || 'UTC')) || data.weeklyMenus?.[0]
      if (pick) setDraft({ id: pick.id, title: pick.title, cookDate: pick.cookDate, status: pick.status, note: pick.note || '', itemIds: pick.menuItems.map((m: any) => m.id) })
      setError(null)
    } catch (e) {
      setError(errorText(e))
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { load() }, [load])

  const save = async (status?: string) => {
    if (!draft) return
    if (!isSaturday(draft.cookDate)) return setError('The cook day must be a Saturday.')
    if (!draft.title.trim()) return setError('Give this week a title.')
    setSaving(true)
    setError(null)
    const data: any = {
      title: draft.title.trim(),
      cookDate: draft.cookDate,
      status: status || draft.status,
      note: draft.note.trim(),
      menuItems: { set: draft.itemIds.map((id) => ({ id })) },
    }
    try {
      let id = draft.id
      if (id) await request('/api/graphql', UPDATE, { id, data })
      else {
        const created: any = await request('/api/graphql', CREATE, { data: { ...data, menuItems: { connect: draft.itemIds.map((itemId) => ({ id: itemId })) } } })
        id = created.createWeeklyMenu.id
      }
      setNotice(data.status === 'published' ? 'Published. Customers can see these meals now.' : 'Saved as a draft.')
      setTimeout(() => setNotice(null), 3500)
      await load(id)
    } catch (e) {
      setError(errorText(e))
    } finally {
      setSaving(false)
    }
  }

  const remove = async () => {
    if (!draft?.id) return
    const ok = await confirmAction({ title: 'Delete this week?', description: 'The menu for this Saturday will be removed. Orders already placed are kept.', confirmLabel: 'Delete', destructive: true } as any)
    if (!ok) return
    try {
      await request('/api/graphql', DELETE, { id: draft.id })
      setDraft(null)
      await load()
    } catch (e) {
      setError(errorText(e))
    }
  }

  const toggle = (id: string) => setDraft((d) => d && ({ ...d, itemIds: d.itemIds.includes(id) ? d.itemIds.filter((x) => x !== id) : [...d.itemIds, id] }))

  const groups = useMemo(() => {
    const q = query.trim().toLowerCase()
    const map = new Map<string, { name: string; meals: Meal[] }>()
    for (const meal of meals) {
      if (q && !meal.name.toLowerCase().includes(q)) continue
      const key = meal.category?.id || 'none'
      if (!map.has(key)) map.set(key, { name: meal.category?.name || 'Other', meals: [] })
      map.get(key)!.meals.push(meal)
    }
    return [...map.values()]
  }, [meals, query])

  const phaseOf = (week: { cookDate: string }) => weeklyPhase(week, settings.timezone)
  const windowText = draft && isSaturday(draft.cookDate)
    ? (() => {
        const { opensAt, closesAt } = weeklyOrderingWindow(draft.cookDate, settings.timezone)
        const fmt = (d: Date) => new Intl.DateTimeFormat(settings.locale, { weekday: 'short', day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit', timeZone: settings.timezone }).format(d)
        return `Customers order and pay from ${fmt(opensAt)} until ${fmt(new Date(closesAt.getTime() - 60000))}.`
      })()
    : null

  return (
    <>
      <PageBreadcrumbs items={[{ type: 'link', label: 'Dashboard', href: '' }, { type: 'page', label: 'Platform' }, { type: 'page', label: 'Saturday Menus' }]} />
      <div className="flex flex-col">
        <div className="px-4 md:px-6 py-4 border-b border-border flex items-start justify-between gap-4 flex-wrap">
          <div>
            <h1 className="text-2xl font-semibold tracking-tight">Saturday Menus</h1>
            <p className="text-sm text-muted-foreground mt-0.5">Choose the meals you&rsquo;ll cook each Saturday. Customers order and pay Monday to Friday.</p>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" className="h-8 text-xs" onClick={() => load(draft?.id)}><RefreshCw size={13} className="mr-1.5" /> Refresh</Button>
            <Button size="sm" className="h-8 text-xs" onClick={() => setDraft(blank())}><Plus size={13} className="mr-1.5" /> New Saturday</Button>
          </div>
        </div>

        {error ? <div className="mx-4 md:mx-6 mt-4 rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700 dark:border-rose-900 dark:bg-rose-950/30 dark:text-rose-300">{error}</div> : null}
        {notice ? <div className="mx-4 md:mx-6 mt-4 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800 dark:border-emerald-900 dark:bg-emerald-950/30 dark:text-emerald-300">{notice}</div> : null}

        <div className="grid gap-6 p-4 md:p-6 lg:grid-cols-[300px_minmax(0,1fr)]">
          <aside className="space-y-2">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Weeks</h2>
            {loading && !weeks.length ? <p className="text-sm text-muted-foreground">Loading…</p> : null}
            {!loading && !weeks.length ? <p className="text-sm text-muted-foreground">No Saturdays yet. Create the first one.</p> : null}
            {weeks.map((week) => {
              const phase = phaseOf(week)
              const active = draft?.id === week.id
              return (
                <button
                  key={week.id}
                  onClick={() => setDraft({ id: week.id, title: week.title, cookDate: week.cookDate, status: week.status, note: week.note || '', itemIds: week.menuItems.map((m) => m.id) })}
                  className={cn('w-full rounded-lg border p-3 text-left transition-colors hover:bg-muted', active && 'border-primary bg-muted')}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-medium">{formatCookDay(week.cookDate, settings.locale, 'short')}</span>
                    <span className={cn('rounded-full px-2 py-0.5 text-[11px] font-semibold',
                      week.status !== 'published' ? 'bg-muted text-muted-foreground' : phase === 'open' ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-300' : phase === 'upcoming' ? 'bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-300' : 'bg-zinc-200 text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300')}>
                      {week.status !== 'published' ? 'Draft' : phase === 'open' ? 'Taking orders' : phase === 'upcoming' ? 'Opens Monday' : 'Closed'}
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-muted-foreground">{week.menuItems.length} meal{week.menuItems.length === 1 ? '' : 's'} · {week.ordersCount} order{week.ordersCount === 1 ? '' : 's'}</p>
                </button>
              )
            })}
          </aside>

          {draft ? (
            <section className="space-y-6 min-w-0">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <Label htmlFor="wk-date">Cook day (Saturday)</Label>
                  <Input id="wk-date" type="date" className="mt-1.5" value={draft.cookDate} onChange={(e) => setDraft({ ...draft, cookDate: e.target.value })} />
                  {!isSaturday(draft.cookDate) ? <p className="mt-1 text-xs text-rose-600">Pick a Saturday.</p> : <p className="mt-1 text-xs text-muted-foreground">{windowText}</p>}
                </div>
                <div>
                  <Label htmlFor="wk-title">Title</Label>
                  <Input id="wk-title" className="mt-1.5" value={draft.title} onChange={(e) => setDraft({ ...draft, title: e.target.value })} />
                </div>
                <div className="sm:col-span-2">
                  <Label htmlFor="wk-note">Message to customers (optional)</Label>
                  <Textarea id="wk-note" className="mt-1.5" rows={2} placeholder="e.g. Delivery runs 12pm – 5pm on Saturday." value={draft.note} onChange={(e) => setDraft({ ...draft, note: e.target.value })} />
                </div>
              </div>

              <div>
                <div className="flex flex-wrap items-end justify-between gap-3">
                  <div>
                    <h2 className="text-base font-semibold">Meals for this Saturday</h2>
                    <p className="text-sm text-muted-foreground">{draft.itemIds.length} selected. Add or edit meals and photos in <Link className="underline" href="/dashboard/platform/menu">Menu Architect</Link>.</p>
                  </div>
                  <div className="relative w-full sm:w-64">
                    <Search size={14} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-muted-foreground" />
                    <Input className="pl-8 h-9" placeholder="Search meals" value={query} onChange={(e) => setQuery(e.target.value)} />
                  </div>
                </div>
                {!meals.length && !loading ? (
                  <div className="mt-4 rounded-lg border border-dashed p-6 text-sm text-muted-foreground">
                    No meals yet. <Link className="underline" href="/dashboard/platform/menu">Add your meals in Menu Architect</Link> first (name, price, photo), then pick them here.
                  </div>
                ) : null}
                <div className="mt-4 space-y-5">
                  {groups.map((group) => (
                    <div key={group.name}>
                      <h3 className="mb-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">{group.name}</h3>
                      <div className="grid gap-2 sm:grid-cols-2 xl:grid-cols-3">
                        {group.meals.map((meal) => {
                          const on = draft.itemIds.includes(meal.id)
                          return (
                            <button key={meal.id} type="button" onClick={() => toggle(meal.id)} aria-pressed={on}
                              className={cn('flex items-center gap-3 rounded-lg border p-2.5 text-left transition-colors hover:bg-muted', on && 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/30')}>
                              <span className={cn('grid size-5 shrink-0 place-items-center rounded border', on ? 'border-emerald-600 bg-emerald-600 text-white' : 'border-border')}>{on ? <Check size={13} /> : null}</span>
                              {meal.thumbnail ? <img src={meal.thumbnail} alt="" className="size-10 shrink-0 rounded object-cover" /> : <span className="size-10 shrink-0 rounded bg-muted" />}
                              <span className="min-w-0">
                                <span className="block text-sm font-medium leading-snug [overflow-wrap:anywhere]">{meal.name}</span>
                                <span className="block text-xs text-muted-foreground">{money.format(minorToMajorUnits(meal.price || 0, settings.currencyCode))}{meal.available ? '' : ' · hidden from menu'}</span>
                              </span>
                            </button>
                          )
                        })}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2 border-t pt-4">
                {draft.status === 'published' ? (
                  <>
                    <Button onClick={() => save('published')} disabled={saving}>Save changes</Button>
                    <Button variant="outline" onClick={() => save('draft')} disabled={saving}>Unpublish</Button>
                  </>
                ) : (
                  <>
                    <Button onClick={() => save('published')} disabled={saving || !draft.itemIds.length}><CalendarDays size={14} className="mr-1.5" /> Publish menu</Button>
                    <Button variant="outline" onClick={() => save('draft')} disabled={saving}>Save draft</Button>
                  </>
                )}
                {draft.id ? (
                  <>
                    <Button variant="outline" asChild><Link href={`/dashboard/platform/saturday-prep?week=${draft.id}`}><ClipboardList size={14} className="mr-1.5" /> Orders &amp; prep list</Link></Button>
                    <Button variant="ghost" className="ml-auto text-rose-600 hover:text-rose-700" onClick={remove}><Trash2 size={14} className="mr-1.5" /> Delete</Button>
                  </>
                ) : null}
              </div>
            </section>
          ) : (
            <section className="rounded-lg border border-dashed p-10 text-center text-sm text-muted-foreground">
              Select a Saturday, or create a new one.
            </section>
          )}
        </div>
      </div>
    </>
  )
}

export default WeeklyMenuPage
