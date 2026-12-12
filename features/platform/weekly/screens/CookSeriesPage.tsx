'use client'

import { useCallback, useEffect, useMemo, useState } from 'react'
import Link from 'next/link'
import { gql, request } from 'graphql-request'
import { Check, ExternalLink, Film, Plus, RefreshCw, Trash2, Youtube } from 'lucide-react'
import { PageBreadcrumbs } from '@/features/dashboard/components/PageBreadcrumbs'
import { confirmAction } from '@/features/dashboard/components/ConfirmDialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { cn } from '@/lib/utils'
import { episodeSource, formatDuration, isPlayableLink, mediaUrl, youtubeThumb } from '@/features/lib/episode-media'
import { formatCookDay } from '@/features/lib/weekly-menu'

type EpisodeRow = {
  id: string
  title: string
  season: number
  episodeNumber: number
  summary: string | null
  steps: string | null
  ingredients: string | null
  videoPath: string | null
  videoUrl: string | null
  thumbnailPath: string | null
  durationSeconds: number | null
  status: string
  publishedAt: string | null
  weeklyMenu: { id: string } | null
  menuItems: { id: string }[]
}
type Draft = Omit<EpisodeRow, 'id' | 'weeklyMenu' | 'menuItems' | 'publishedAt'> & { id?: string; weeklyMenuId: string; itemIds: string[]; publishedAt: string | null }

const LOAD = gql`
  query CookSeriesAdmin {
    cookEpisodes(orderBy: [{ season: desc }, { episodeNumber: desc }]) {
      id title season episodeNumber summary steps ingredients videoPath videoUrl thumbnailPath durationSeconds status publishedAt
      weeklyMenu { id } menuItems { id }
    }
    weeklyMenus(orderBy: [{ cookDate: desc }], take: 20) { id title cookDate }
    menuItems(orderBy: [{ name: asc }]) { id name }
    storeSettings { locale }
  }
`
const CREATE = gql`mutation CreateEpisode($data: CookEpisodeCreateInput!) { createCookEpisode(data: $data) { id } }`
const UPDATE = gql`mutation UpdateEpisode($id: ID!, $data: CookEpisodeUpdateInput!) { updateCookEpisode(where: { id: $id }, data: $data) { id } }`
const DELETE = gql`mutation DeleteEpisode($id: ID!) { deleteCookEpisode(where: { id: $id }) { id } }`

function errorText(error: any) {
  return error?.response?.errors?.[0]?.message || error?.message || 'Something went wrong'
}

/** "12:30" or "1:02:05" → seconds; blank or unreadable → null. */
function parseLength(text: string) {
  const parts = text.trim().split(':').map((p) => Number(p))
  if (!text.trim() || parts.some((n) => !Number.isFinite(n) || n < 0)) return null
  return parts.reduce((total, n) => total * 60 + n, 0) || null
}

export function CookSeriesPage() {
  const [episodes, setEpisodes] = useState<EpisodeRow[]>([])
  const [weeks, setWeeks] = useState<{ id: string; title: string; cookDate: string }[]>([])
  const [meals, setMeals] = useState<{ id: string; name: string }[]>([])
  const [locale, setLocale] = useState('en-US')
  const [draft, setDraft] = useState<Draft | null>(null)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [notice, setNotice] = useState<string | null>(null)

  const toDraft = (e: EpisodeRow): Draft => ({ ...e, weeklyMenuId: e.weeklyMenu?.id || '', itemIds: e.menuItems.map((m) => m.id) })

  const blank = useCallback((list: EpisodeRow[]): Draft => {
    const season = list[0]?.season || 1
    const next = Math.max(0, ...list.filter((e) => e.season === season).map((e) => e.episodeNumber)) + 1
    return { title: '', season, episodeNumber: next, summary: '', steps: '', ingredients: '', videoPath: null, videoUrl: '', thumbnailPath: null, durationSeconds: null, status: 'draft', publishedAt: null, weeklyMenuId: '', itemIds: [] }
  }, [])

  const load = useCallback(async (selectId?: string) => {
    try {
      const data: any = await request('/api/graphql', LOAD)
      const list: EpisodeRow[] = data.cookEpisodes || []
      setEpisodes(list)
      setWeeks(data.weeklyMenus || [])
      setMeals(data.menuItems || [])
      setLocale(data.storeSettings?.locale || 'en-US')
      const pick = list.find((e) => e.id === selectId)
      setDraft(pick ? toDraft(pick) : selectId === undefined && list[0] ? toDraft(list[0]) : blank(list))
      setError(null)
    } catch (e) {
      setError(errorText(e))
    }
  }, [blank])

  useEffect(() => { load() }, [load])

  const save = async (status?: string) => {
    if (!draft) return
    if (!draft.title.trim()) return setError('Give the episode a title.')
    const nextStatus = status || draft.status
    const link = (draft.videoUrl || '').trim()
    if (link && !isPlayableLink(link)) return setError('That link isn’t a YouTube video. Copy it from the Share button on YouTube.')
    if (nextStatus === 'published' && !link && !draft.videoPath) return setError('Paste the YouTube link before publishing.')
    setSaving(true)
    setError(null)
    const data: any = {
      title: draft.title.trim(),
      season: Number(draft.season) || 1,
      episodeNumber: Number(draft.episodeNumber) || 1,
      summary: draft.summary || '',
      steps: draft.steps || '',
      ingredients: draft.ingredients || '',
      // A YouTube link replaces any older uploaded file; the thumbnail then comes from YouTube.
      videoPath: link ? '' : draft.videoPath || '',
      videoUrl: link,
      thumbnailPath: link ? '' : draft.thumbnailPath || '',
      durationSeconds: draft.durationSeconds || null,
      status: nextStatus,
      publishedAt: nextStatus === 'published' ? draft.publishedAt || new Date().toISOString() : draft.publishedAt,
    }
    try {
      let id = draft.id
      if (id) {
        await request('/api/graphql', UPDATE, {
          id,
          data: {
            ...data,
            menuItems: { set: draft.itemIds.map((itemId) => ({ id: itemId })) },
            weeklyMenu: draft.weeklyMenuId ? { connect: { id: draft.weeklyMenuId } } : { disconnect: true },
          },
        })
      } else {
        const created: any = await request('/api/graphql', CREATE, {
          data: {
            ...data,
            menuItems: { connect: draft.itemIds.map((itemId) => ({ id: itemId })) },
            ...(draft.weeklyMenuId ? { weeklyMenu: { connect: { id: draft.weeklyMenuId } } } : {}),
          },
        })
        id = created.createCookEpisode.id
      }
      setNotice(nextStatus === 'published' ? 'Published to Healthy Foods TV.' : 'Saved as a draft.')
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
    if (!(await confirmAction({ title: 'Delete this episode?', description: 'It will be removed from Healthy Foods TV.', confirmLabel: 'Delete', destructive: true }))) return
    try {
      await request('/api/graphql', DELETE, { id: draft.id })
      await load()
    } catch (e) {
      setError(errorText(e))
    }
  }

  const preview = useMemo(() => (draft ? episodeSource(draft.videoUrl?.trim() ? { videoUrl: draft.videoUrl } : draft) : null), [draft])
  const linkProblem = Boolean(draft?.videoUrl?.trim()) && !isPlayableLink(draft?.videoUrl)
  const thumb = draft ? mediaUrl(draft.thumbnailPath) || youtubeThumb(draft.videoUrl) : null

  return (
    <>
      <PageBreadcrumbs items={[{ type: 'link', label: 'Dashboard', href: '' }, { type: 'page', label: 'Platform' }, { type: 'page', label: 'Healthy Foods TV' }]} />
      <div className="flex flex-col">
        <div className="px-4 md:px-6 py-4 border-b border-border flex items-start justify-between gap-4 flex-wrap">
          <div>
            <h1 className="text-2xl font-semibold tracking-tight">Healthy Foods TV</h1>
            <p className="text-sm text-muted-foreground mt-0.5">Post your weekly cooking video from YouTube and explain each step. It plays right on the site. Published episodes appear on the <Link className="underline" href="/watch" target="_blank">Watch page</Link>.</p>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" className="h-8 text-xs" onClick={() => load(draft?.id)}><RefreshCw size={13} className="mr-1.5" /> Refresh</Button>
            <Button size="sm" className="h-8 text-xs" onClick={() => setDraft(blank(episodes))}><Plus size={13} className="mr-1.5" /> New episode</Button>
          </div>
        </div>

        {error ? <div className="mx-4 md:mx-6 mt-4 rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700 dark:border-rose-900 dark:bg-rose-950/30 dark:text-rose-300">{error}</div> : null}
        {notice ? <div className="mx-4 md:mx-6 mt-4 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800 dark:border-emerald-900 dark:bg-emerald-950/30 dark:text-emerald-300">{notice}</div> : null}

        <div className="grid gap-6 p-4 md:p-6 lg:grid-cols-[300px_minmax(0,1fr)]">
          <aside className="space-y-2">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Episodes</h2>
            {!episodes.length ? <p className="text-sm text-muted-foreground">No episodes yet.</p> : null}
            {episodes.map((episode) => {
              const t = mediaUrl(episode.thumbnailPath) || youtubeThumb(episode.videoUrl)
              return (
                <button key={episode.id} onClick={() => setDraft(toDraft(episode))} className={cn('flex w-full items-center gap-3 rounded-lg border p-2 text-left hover:bg-muted', draft?.id === episode.id && 'border-primary bg-muted')}>
                  <span className="relative grid aspect-video w-20 shrink-0 place-items-center overflow-hidden rounded bg-zinc-800 text-white">
                    {t ? <img src={t} alt="" className="absolute inset-0 size-full object-cover" /> : <Film size={16} />}
                  </span>
                  <span className="min-w-0">
                    <span className="block text-[11px] font-semibold text-muted-foreground">S{episode.season} · E{episode.episodeNumber}{episode.status !== 'published' ? ' · Draft' : ''}</span>
                    <span className="block truncate text-sm font-medium">{episode.title}</span>
                  </span>
                </button>
              )
            })}
          </aside>

          {draft ? (
            <section className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_minmax(0,0.9fr)] min-w-0">
              <div className="space-y-4">
                <div className="grid grid-cols-[1fr_80px_80px] gap-3">
                  <div>
                    <Label htmlFor="ep-title">Title</Label>
                    <Input id="ep-title" className="mt-1.5" placeholder="e.g. Jollof rice with grilled chicken" value={draft.title} onChange={(e) => setDraft({ ...draft, title: e.target.value })} />
                  </div>
                  <div>
                    <Label htmlFor="ep-season">Season</Label>
                    <Input id="ep-season" type="number" min={1} className="mt-1.5" value={draft.season} onChange={(e) => setDraft({ ...draft, season: Number(e.target.value) })} />
                  </div>
                  <div>
                    <Label htmlFor="ep-num">Episode</Label>
                    <Input id="ep-num" type="number" min={1} className="mt-1.5" value={draft.episodeNumber} onChange={(e) => setDraft({ ...draft, episodeNumber: Number(e.target.value) })} />
                  </div>
                </div>
                <div>
                  <Label htmlFor="ep-summary">What&rsquo;s cooking</Label>
                  <Textarea id="ep-summary" rows={2} className="mt-1.5" placeholder="A short introduction to this week's episode." value={draft.summary || ''} onChange={(e) => setDraft({ ...draft, summary: e.target.value })} />
                </div>
                <div>
                  <Label htmlFor="ep-ingredients">Ingredients <span className="font-normal text-muted-foreground">(one per line)</span></Label>
                  <Textarea id="ep-ingredients" rows={4} className="mt-1.5" value={draft.ingredients || ''} onChange={(e) => setDraft({ ...draft, ingredients: e.target.value })} />
                </div>
                <div>
                  <Label htmlFor="ep-steps">Steps <span className="font-normal text-muted-foreground">(one per line)</span></Label>
                  <Textarea id="ep-steps" rows={8} className="mt-1.5" placeholder={'Wash and soak the rice for 20 minutes\nBlend tomatoes, peppers and onions\n…'} value={draft.steps || ''} onChange={(e) => setDraft({ ...draft, steps: e.target.value })} />
                </div>
                <div className="grid gap-3 sm:grid-cols-2">
                  <div>
                    <Label htmlFor="ep-week">Saturday menu</Label>
                    <select id="ep-week" className="mt-1.5 h-9 w-full rounded-md border bg-background px-2 text-sm" value={draft.weeklyMenuId} onChange={(e) => setDraft({ ...draft, weeklyMenuId: e.target.value })}>
                      <option value="">Not linked</option>
                      {weeks.map((w) => <option key={w.id} value={w.id}>{formatCookDay(w.cookDate, locale, 'short')}</option>)}
                    </select>
                  </div>
                </div>
                <div>
                  <Label>Meals cooked in this episode</Label>
                  <p className="text-xs text-muted-foreground">Viewers get an &ldquo;Order&rdquo; button for each one that&rsquo;s on this week&rsquo;s menu.</p>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {meals.map((meal) => {
                      const on = draft.itemIds.includes(meal.id)
                      return (
                        <button key={meal.id} type="button" aria-pressed={on} onClick={() => setDraft({ ...draft, itemIds: on ? draft.itemIds.filter((x) => x !== meal.id) : [...draft.itemIds, meal.id] })}
                          className={cn('inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-xs', on ? 'border-emerald-600 bg-emerald-600 text-white' : 'hover:bg-muted')}>
                          {on ? <Check size={12} /> : null}{meal.name}
                        </button>
                      )
                    })}
                    {!meals.length ? <span className="text-xs text-muted-foreground">No meals yet.</span> : null}
                  </div>
                </div>
              </div>

              <div className="space-y-4">
                <div>
                  <Label htmlFor="ep-url" className="flex items-center gap-1.5"><Youtube size={15} className="text-red-600" /> YouTube link</Label>
                  <Input id="ep-url" className="mt-1.5" inputMode="url" placeholder="https://youtu.be/…" value={draft.videoUrl || ''} onChange={(e) => setDraft({ ...draft, videoUrl: e.target.value })} />
                  {linkProblem ? (
                    <p className="mt-1 text-xs text-rose-600">That doesn&rsquo;t look like a YouTube video link.</p>
                  ) : (
                    <p className="mt-1 text-xs text-muted-foreground">On YouTube, press <b>Share</b> and copy the link. Viewers watch it here on Healthy Foods. Set the video to Public or Unlisted.</p>
                  )}
                </div>
                <div className="relative aspect-video overflow-hidden rounded-lg bg-zinc-900 text-zinc-300">
                  {preview?.kind === 'embed' ? (
                    <iframe key={preview.src} src={preview.src} className="absolute inset-0 size-full" allow="encrypted-media; picture-in-picture; fullscreen" allowFullScreen title="Preview" />
                  ) : preview?.kind === 'file' ? (
                    <video key={preview.src} src={preview.src} poster={thumb || undefined} controls className="absolute inset-0 size-full object-contain" />
                  ) : (
                    <div className="absolute inset-0 grid place-items-center text-sm"><span className="flex items-center gap-2"><Film size={16} /> Paste a link to preview the video</span></div>
                  )}
                </div>
                <div className="max-w-[12rem]">
                  <Label htmlFor="ep-len">Length <span className="font-normal text-muted-foreground">(optional)</span></Label>
                  <Input id="ep-len" className="mt-1.5" placeholder="e.g. 12:30" defaultValue={formatDuration(draft.durationSeconds)} key={`len-${draft.id || 'new'}`} onChange={(e) => setDraft({ ...draft, durationSeconds: parseLength(e.target.value) })} />
                </div>

                <div className="flex flex-wrap items-center gap-2 border-t pt-4">
                  {draft.status === 'published' ? (
                    <>
                      <Button onClick={() => save('published')} disabled={saving}>Save changes</Button>
                      <Button variant="outline" onClick={() => save('draft')} disabled={saving}>Unpublish</Button>
                      {draft.id ? <Button variant="ghost" asChild><Link href={`/watch/${draft.id}`} target="_blank"><ExternalLink size={14} className="mr-1.5" /> View</Link></Button> : null}
                    </>
                  ) : (
                    <>
                      <Button onClick={() => save('published')} disabled={saving}>Publish episode</Button>
                      <Button variant="outline" onClick={() => save('draft')} disabled={saving}>Save draft</Button>
                    </>
                  )}
                  {draft.id ? <Button variant="ghost" className="ml-auto text-rose-600 hover:text-rose-700" onClick={remove}><Trash2 size={14} className="mr-1.5" /> Delete</Button> : null}
                </div>
              </div>
            </section>
          ) : null}
        </div>
      </div>
    </>
  )
}

export default CookSeriesPage
