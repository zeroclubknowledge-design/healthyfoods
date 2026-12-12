'use client'

import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import Link from 'next/link'
import { gql, request } from 'graphql-request'
import { Check, ExternalLink, Film, Plus, RefreshCw, Trash2, Upload } from 'lucide-react'
import { PageBreadcrumbs } from '@/features/dashboard/components/PageBreadcrumbs'
import { confirmAction } from '@/features/dashboard/components/ConfirmDialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { cn } from '@/lib/utils'
import { episodeSource, formatDuration, mediaUrl, youtubeThumb } from '@/features/lib/episode-media'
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

/** Streams a file to /api/media/upload with progress. Resolves to the stored path. */
function uploadFile(file: Blob, name: string, kind: 'video' | 'image', onProgress?: (fraction: number) => void) {
  return new Promise<string>((resolve, reject) => {
    const xhr = new XMLHttpRequest()
    xhr.open('POST', `/api/media/upload?kind=${kind}&name=${encodeURIComponent(name)}`)
    xhr.setRequestHeader('Content-Type', file.type || 'application/octet-stream')
    xhr.upload.onprogress = (e) => { if (e.lengthComputable) onProgress?.(e.loaded / e.total) }
    xhr.onload = () => {
      let body: any = {}
      try { body = JSON.parse(xhr.responseText) } catch {}
      if (xhr.status >= 200 && xhr.status < 300 && body.path) resolve(body.path)
      else reject(new Error(body.error || 'Upload failed'))
    }
    xhr.onerror = () => reject(new Error('Upload failed. Check your connection and try again.'))
    xhr.send(file)
  })
}

/** Reads the video's length and grabs a frame a few seconds in to use as its thumbnail. */
function inspectVideo(file: File): Promise<{ duration: number; frame: Blob | null }> {
  return new Promise((resolve) => {
    const url = URL.createObjectURL(file)
    const video = document.createElement('video')
    video.preload = 'metadata'
    video.muted = true
    video.playsInline = true
    video.src = url
    const done = (result: { duration: number; frame: Blob | null }) => { URL.revokeObjectURL(url); resolve(result) }
    video.onerror = () => done({ duration: 0, frame: null })
    video.onloadedmetadata = () => {
      const duration = Number.isFinite(video.duration) ? video.duration : 0
      video.currentTime = Math.min(5, duration / 3 || 0)
      video.onseeked = () => {
        try {
          const canvas = document.createElement('canvas')
          const scale = Math.min(1, 1280 / (video.videoWidth || 1280))
          canvas.width = Math.round((video.videoWidth || 1280) * scale)
          canvas.height = Math.round((video.videoHeight || 720) * scale)
          canvas.getContext('2d')!.drawImage(video, 0, 0, canvas.width, canvas.height)
          canvas.toBlob((blob) => done({ duration, frame: blob }), 'image/jpeg', 0.85)
        } catch {
          done({ duration, frame: null })
        }
      }
    }
  })
}

export function CookSeriesPage() {
  const [episodes, setEpisodes] = useState<EpisodeRow[]>([])
  const [weeks, setWeeks] = useState<{ id: string; title: string; cookDate: string }[]>([])
  const [meals, setMeals] = useState<{ id: string; name: string }[]>([])
  const [locale, setLocale] = useState('en-US')
  const [draft, setDraft] = useState<Draft | null>(null)
  const [saving, setSaving] = useState(false)
  const [progress, setProgress] = useState<number | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [notice, setNotice] = useState<string | null>(null)
  const videoInput = useRef<HTMLInputElement>(null)
  const thumbInput = useRef<HTMLInputElement>(null)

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

  const pickVideo = async (file: File | undefined) => {
    if (!file || !draft) return
    setError(null)
    setProgress(0)
    try {
      const { duration, frame } = await inspectVideo(file)
      const path = await uploadFile(file, file.name, 'video', setProgress)
      let thumbnailPath = draft.thumbnailPath
      if (!thumbnailPath && frame) thumbnailPath = await uploadFile(frame, 'thumb.jpg', 'image').catch(() => null)
      setDraft((d) => d && ({ ...d, videoPath: path, videoUrl: '', durationSeconds: Math.round(duration) || d.durationSeconds, thumbnailPath, title: d.title || file.name.replace(/\.[^.]+$/, '').replace(/[-_]+/g, ' ') }))
      setNotice('Video uploaded. Add the steps, then publish.')
      setTimeout(() => setNotice(null), 3500)
    } catch (e) {
      setError(errorText(e))
    } finally {
      setProgress(null)
      if (videoInput.current) videoInput.current.value = ''
    }
  }

  const pickThumb = async (file: File | undefined) => {
    if (!file) return
    try {
      const path = await uploadFile(file, file.name, 'image')
      setDraft((d) => d && ({ ...d, thumbnailPath: path }))
    } catch (e) {
      setError(errorText(e))
    } finally {
      if (thumbInput.current) thumbInput.current.value = ''
    }
  }

  const save = async (status?: string) => {
    if (!draft) return
    if (!draft.title.trim()) return setError('Give the episode a title.')
    const nextStatus = status || draft.status
    if (nextStatus === 'published' && !draft.videoPath && !episodeSource({ videoUrl: draft.videoUrl })) return setError('Upload a video or paste a YouTube/Vimeo link before publishing.')
    setSaving(true)
    setError(null)
    const data: any = {
      title: draft.title.trim(),
      season: Number(draft.season) || 1,
      episodeNumber: Number(draft.episodeNumber) || 1,
      summary: draft.summary || '',
      steps: draft.steps || '',
      ingredients: draft.ingredients || '',
      videoPath: draft.videoPath || '',
      videoUrl: (draft.videoUrl || '').trim(),
      thumbnailPath: draft.thumbnailPath || '',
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

  const preview = useMemo(() => (draft ? episodeSource(draft) : null), [draft])
  const thumb = draft ? mediaUrl(draft.thumbnailPath) || youtubeThumb(draft.videoUrl) : null

  return (
    <>
      <PageBreadcrumbs items={[{ type: 'link', label: 'Dashboard', href: '' }, { type: 'page', label: 'Platform' }, { type: 'page', label: 'Healthy Foods TV' }]} />
      <div className="flex flex-col">
        <div className="px-4 md:px-6 py-4 border-b border-border flex items-start justify-between gap-4 flex-wrap">
          <div>
            <h1 className="text-2xl font-semibold tracking-tight">Healthy Foods TV</h1>
            <p className="text-sm text-muted-foreground mt-0.5">Upload your weekly cooking videos and explain each step. Published episodes appear on the <Link className="underline" href="/watch" target="_blank">Watch page</Link>.</p>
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
                <div className="relative aspect-video overflow-hidden rounded-lg bg-zinc-900 text-zinc-300">
                  {preview?.kind === 'file' ? (
                    <video key={preview.src} src={preview.src} poster={thumb || undefined} controls className="absolute inset-0 size-full object-contain" />
                  ) : preview?.kind === 'embed' ? (
                    <iframe key={preview.src} src={preview.src} className="absolute inset-0 size-full" allowFullScreen title="Preview" />
                  ) : (
                    <div className="absolute inset-0 grid place-items-center text-sm"><span className="flex items-center gap-2"><Film size={16} /> No video yet</span></div>
                  )}
                  {progress !== null ? (
                    <div className="absolute inset-x-0 bottom-0 bg-black/70 p-3 text-xs text-white">
                      Uploading… {Math.round(progress * 100)}%
                      <div className="mt-1.5 h-1.5 rounded bg-white/20"><div className="h-full rounded bg-emerald-500" style={{ width: `${Math.round(progress * 100)}%` }} /></div>
                    </div>
                  ) : null}
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <input ref={videoInput} type="file" accept="video/mp4,video/webm,video/quicktime,.mp4,.m4v,.webm,.mov" className="hidden" onChange={(e) => pickVideo(e.target.files?.[0])} />
                  <Button type="button" onClick={() => videoInput.current?.click()} disabled={progress !== null}><Upload size={14} className="mr-1.5" /> {draft.videoPath ? 'Replace video' : 'Upload video'}</Button>
                  <input ref={thumbInput} type="file" accept="image/jpeg,image/png,image/webp" className="hidden" onChange={(e) => pickThumb(e.target.files?.[0])} />
                  <Button type="button" variant="outline" onClick={() => thumbInput.current?.click()}>Change thumbnail</Button>
                  {draft.durationSeconds ? <span className="text-xs text-muted-foreground">{formatDuration(draft.durationSeconds)}</span> : null}
                </div>
                <div>
                  <Label htmlFor="ep-url">Or a YouTube / Vimeo link</Label>
                  <Input id="ep-url" className="mt-1.5" placeholder="https://youtu.be/…" value={draft.videoUrl || ''} onChange={(e) => setDraft({ ...draft, videoUrl: e.target.value, videoPath: e.target.value ? null : draft.videoPath })} />
                  <p className="mt-1 text-xs text-muted-foreground">MP4, WebM or MOV uploads up to 4 GB. A link replaces an uploaded video.</p>
                </div>

                <div className="flex flex-wrap items-center gap-2 border-t pt-4">
                  {draft.status === 'published' ? (
                    <>
                      <Button onClick={() => save('published')} disabled={saving || progress !== null}>Save changes</Button>
                      <Button variant="outline" onClick={() => save('draft')} disabled={saving}>Unpublish</Button>
                      {draft.id ? <Button variant="ghost" asChild><Link href={`/watch/${draft.id}`} target="_blank"><ExternalLink size={14} className="mr-1.5" /> View</Link></Button> : null}
                    </>
                  ) : (
                    <>
                      <Button onClick={() => save('published')} disabled={saving || progress !== null}>Publish episode</Button>
                      <Button variant="outline" onClick={() => save('draft')} disabled={saving || progress !== null}>Save draft</Button>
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
