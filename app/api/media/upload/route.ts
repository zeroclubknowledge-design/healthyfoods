import type { IncomingMessage } from "node:http"
import { createWriteStream } from "node:fs"
import { mkdir, unlink } from "node:fs/promises"
import path from "node:path"
import { randomUUID } from "node:crypto"
import { keystoneContext } from "@/features/keystone/context"
import { permissions } from "@/features/keystone/access"
import { UPLOAD_KINDS, mediaRoot } from "@/features/keystone/lib/media-storage"

export const runtime = "nodejs"
export const dynamic = "force-dynamic"

/**
 * Admin-only upload for Healthy Foods TV. The browser sends the file as the raw request body
 * (?kind=video|image&name=original.mp4), and it is streamed straight to disk, so large videos never sit in memory.
 * Returns { path } to save on the episode.
 */
export async function POST(req: Request) {
  const context = await keystoneContext.withRequest({
    headers: { cookie: req.headers.get("cookie") || "" },
    method: req.method,
    url: "/api/media/upload",
  } as IncomingMessage)
  if (!context.session?.itemId || !permissions.canManageProducts({ session: context.session } as any)) {
    return Response.json({ error: "Only the admin can upload videos." }, { status: 403 })
  }

  const url = new URL(req.url)
  const kind = url.searchParams.get("kind") === "image" ? "image" : "video"
  const rule = UPLOAD_KINDS[kind]
  const ext = path.extname(url.searchParams.get("name") || "").toLowerCase()
  if (!rule.exts.includes(ext as never)) {
    return Response.json({ error: `Please upload a ${rule.exts.join(", ")} file.` }, { status: 415 })
  }
  const declared = Number(req.headers.get("content-length") || 0)
  if (declared > rule.maxBytes) return Response.json({ error: "That file is too large." }, { status: 413 })
  if (!req.body) return Response.json({ error: "No file was sent." }, { status: 400 })

  const relative = `${rule.folder}/${new Date().toISOString().slice(0, 10)}-${randomUUID()}${ext}`
  const full = path.join(mediaRoot(), relative)
  await mkdir(path.dirname(full), { recursive: true })

  let written = 0
  const out = createWriteStream(full)
  try {
    const reader = req.body.getReader()
    for (;;) {
      const { done, value } = await reader.read()
      if (done) break
      written += value.byteLength
      if (written > rule.maxBytes) throw new Error("too-large")
      if (!out.write(value)) await new Promise<void>((resolve) => out.once("drain", () => resolve()))
    }
    await new Promise<void>((resolve, reject) => out.end((err?: Error | null) => (err ? reject(err) : resolve())))
  } catch (error) {
    out.destroy()
    await unlink(full).catch(() => {})
    const tooLarge = (error as Error)?.message === "too-large"
    return Response.json({ error: tooLarge ? "That file is too large." : "Upload failed. Please try again." }, { status: tooLarge ? 413 : 500 })
  }
  if (!written) {
    await unlink(full).catch(() => {})
    return Response.json({ error: "The file was empty." }, { status: 400 })
  }
  return Response.json({ path: relative, bytes: written })
}
