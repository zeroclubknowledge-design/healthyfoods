import { randomUUID } from "node:crypto"
import { mkdir, writeFile } from "node:fs/promises"
import path from "node:path"

/**
 * Photos go to Supabase Storage (a public bucket the app creates on first upload) when SUPABASE_URL and
 * SUPABASE_SERVICE_ROLE_KEY are set. Without them (local development), they are saved in ./uploads.
 */
const BUCKET = "healthyfoods"
const TYPES: Record<string, string> = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp" }
export const MAX_PHOTO_BYTES = 4 * 1024 * 1024

function supabase() {
  const url = process.env.SUPABASE_URL?.trim().replace(/\/+$/, "")
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim()
  return url && key ? { url, key } : null
}

export const storageReady = () => Boolean(supabase()) || !process.env.VERCEL

let bucketChecked = false
async function ensureBucket(s: { url: string; key: string }) {
  if (bucketChecked) return
  const res = await fetch(`${s.url}/storage/v1/bucket`, {
    method: "POST",
    headers: { Authorization: `Bearer ${s.key}`, apikey: s.key, "Content-Type": "application/json" },
    body: JSON.stringify({ id: BUCKET, name: BUCKET, public: true, file_size_limit: MAX_PHOTO_BYTES, allowed_mime_types: Object.keys(TYPES) }),
  })
  // 200 = created; 400/409 "already exists" is fine too.
  if (!res.ok && res.status !== 400 && res.status !== 409) throw new Error(`Could not prepare photo storage (${res.status})`)
  bucketChecked = true
}

/** Saves an image and returns its public URL. `folder` is e.g. "meals" or "blog". */
export async function savePhoto(bytes: Uint8Array, contentType: string, folder: string) {
  const ext = TYPES[contentType]
  if (!ext) throw new Error("Please choose a JPG, PNG or WebP photo.")
  if (bytes.byteLength > MAX_PHOTO_BYTES) throw new Error("That photo is too large.")
  const safeFolder = folder.replace(/[^a-z-]/g, "") || "photos"
  const name = `${safeFolder}/${new Date().toISOString().slice(0, 10)}-${randomUUID()}.${ext}`
  const s = supabase()
  if (s) {
    await ensureBucket(s)
    const res = await fetch(`${s.url}/storage/v1/object/${BUCKET}/${name}`, {
      method: "POST",
      headers: { Authorization: `Bearer ${s.key}`, apikey: s.key, "Content-Type": contentType, "Cache-Control": "31536000", "x-upsert": "false" },
      body: Buffer.from(bytes),
    })
    if (!res.ok) throw new Error(`Photo upload failed (${res.status})`)
    return `${s.url}/storage/v1/object/public/${BUCKET}/${name}`
  }
  if (process.env.VERCEL) throw new Error("Photo uploads need SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in Vercel.")
  const full = path.join(process.cwd(), "uploads", name)
  await mkdir(path.dirname(full), { recursive: true })
  await writeFile(full, bytes)
  return `/api/media/${name}`
}

/** True only for a photo this app saved in `folder` (so customers can't point their profile at any address). */
export function isOwnPhoto(url: string, folder: string) {
  const name = `${folder}/\\d{4}-\\d{2}-\\d{2}-[0-9a-f-]{36}\\.(jpg|png|webp)`
  if (new RegExp(`^/api/media/${name}$`).test(url)) return true
  const s = supabase()
  return Boolean(s && url.startsWith(`${s.url}/storage/v1/object/public/${BUCKET}/`) && new RegExp(`/${BUCKET}/${name}$`).test(url))
}

/*
 * Blog videos. They can be large, so in production the browser sends them straight to Supabase Storage
 * with a one-time signed upload link (Vercel would refuse bodies over ~4.5 MB). Locally they go to ./uploads.
 * They live in their own public bucket, limited to video types and VIDEO_MAX_BYTES
 * (Supabase's free plan allows up to 50 MB a file).
 */
const VIDEO_BUCKET = "healthyfoods-videos"
export const VIDEO_TYPES: Record<string, string> = { "video/mp4": "mp4", "video/webm": "webm", "video/quicktime": "mov" }
export const VIDEO_MAX_BYTES = 50 * 1024 * 1024

let videoBucketChecked = false
async function ensureVideoBucket(s: { url: string; key: string }) {
  if (videoBucketChecked) return
  const res = await fetch(`${s.url}/storage/v1/bucket`, {
    method: "POST",
    headers: { Authorization: `Bearer ${s.key}`, apikey: s.key, "Content-Type": "application/json" },
    body: JSON.stringify({ id: VIDEO_BUCKET, name: VIDEO_BUCKET, public: true, file_size_limit: VIDEO_MAX_BYTES, allowed_mime_types: Object.keys(VIDEO_TYPES) }),
  })
  if (!res.ok && res.status !== 400 && res.status !== 409) throw new Error(`Could not prepare video storage (${res.status})`)
  videoBucketChecked = true
}

/** Where the browser should send a video, and the address it will have afterwards. */
export async function prepareVideoUpload(contentType: string, size: number) {
  const ext = VIDEO_TYPES[contentType]
  if (!ext) throw new Error("Please choose an MP4, WebM or MOV video.")
  if (!size || size > VIDEO_MAX_BYTES) throw new Error(`That video is too large. The limit is ${VIDEO_MAX_BYTES / 1024 / 1024} MB — try a shorter clip, or use a YouTube link.`)
  const name = `videos/${new Date().toISOString().slice(0, 10)}-${randomUUID()}.${ext}`
  const s = supabase()
  if (s) {
    await ensureVideoBucket(s)
    const res = await fetch(`${s.url}/storage/v1/object/upload/sign/${VIDEO_BUCKET}/${name}`, {
      method: "POST",
      headers: { Authorization: `Bearer ${s.key}`, apikey: s.key, "Content-Type": "application/json" },
      body: "{}",
    })
    const data = (await res.json().catch(() => ({}))) as { url?: string }
    if (!res.ok || !data.url) throw new Error(`Could not start the video upload (${res.status})`)
    return { uploadUrl: `${s.url}/storage/v1${data.url}`, method: "PUT" as const, url: `${s.url}/storage/v1/object/public/${VIDEO_BUCKET}/${name}` }
  }
  if (process.env.VERCEL) throw new Error("Video uploads need SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in Vercel.")
  return { uploadUrl: `/api/upload/video?name=${encodeURIComponent(name)}`, method: "PUT" as const, url: `/api/media/${name}` }
}

/** Local development only: saves a video the browser sent to the address prepareVideoUpload gave it. */
export async function saveVideoLocal(name: string, body: ReadableStream<Uint8Array> | null) {
  if (process.env.VERCEL || supabase()) throw new Error("Not available here.")
  if (!/^videos\/\d{4}-\d{2}-\d{2}-[0-9a-f-]{36}\.(mp4|webm|mov)$/.test(name) || !body) throw new Error("Bad upload.")
  const full = path.join(process.cwd(), "uploads", name)
  await mkdir(path.dirname(full), { recursive: true })
  const chunks: Uint8Array[] = []
  let total = 0
  const reader = body.getReader()
  for (;;) {
    const { done, value } = await reader.read()
    if (done) break
    total += value.byteLength
    if (total > VIDEO_MAX_BYTES) throw new Error("That video is too large.")
    chunks.push(value)
  }
  await writeFile(full, Buffer.concat(chunks))
}
