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
