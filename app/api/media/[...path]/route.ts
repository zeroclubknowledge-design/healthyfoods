import { createReadStream } from "node:fs"
import { stat } from "node:fs/promises"
import path from "node:path"
import { Readable } from "node:stream"
import { MEDIA_TYPES, resolveMediaPath } from "@/features/keystone/lib/media-storage"

export const runtime = "nodejs"
export const dynamic = "force-dynamic"

/** Serves uploaded media with byte-range support, so videos can be scrubbed and start playing at once. */
export async function GET(req: Request, { params }: { params: Promise<{ path: string[] }> }) {
  const parts = (await params).path || []
  const full = resolveMediaPath(parts.map((p) => decodeURIComponent(p)).join("/"))
  const type = full ? MEDIA_TYPES[path.extname(full).toLowerCase()] : undefined
  if (!full || !type) return new Response("Not found", { status: 404 })
  let size: number
  try {
    const info = await stat(full)
    if (!info.isFile()) throw new Error()
    size = info.size
  } catch {
    return new Response("Not found", { status: 404 })
  }

  const headers: Record<string, string> = {
    "Content-Type": type,
    "Accept-Ranges": "bytes",
    "Cache-Control": "public, max-age=31536000, immutable",
    "X-Content-Type-Options": "nosniff",
  }
  const range = req.headers.get("range")
  const match = range ? /^bytes=(\d*)-(\d*)$/.exec(range) : null
  if (match && (match[1] || match[2])) {
    let start = match[1] ? Number(match[1]) : size - Number(match[2])
    let end = match[1] && match[2] ? Number(match[2]) : size - 1
    start = Math.max(0, start)
    end = Math.min(end, size - 1)
    if (start > end || start >= size) {
      return new Response(null, { status: 416, headers: { ...headers, "Content-Range": `bytes */${size}` } })
    }
    const stream = Readable.toWeb(createReadStream(full, { start, end })) as ReadableStream
    return new Response(stream, {
      status: 206,
      headers: { ...headers, "Content-Range": `bytes ${start}-${end}/${size}`, "Content-Length": String(end - start + 1) },
    })
  }
  const stream = Readable.toWeb(createReadStream(full)) as ReadableStream
  return new Response(stream, { status: 200, headers: { ...headers, "Content-Length": String(size) } })
}
