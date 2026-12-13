import { open, stat } from "node:fs/promises"
import path from "node:path"

// Local development only: serves photos and videos saved in ./uploads (production uses Supabase Storage).
// Videos are sent in ranges, which browsers need to play and seek them.
const TYPES: Record<string, string> = { ".jpg": "image/jpeg", ".png": "image/png", ".webp": "image/webp", ".mp4": "video/mp4", ".webm": "video/webm", ".mov": "video/quicktime" }

export async function GET(req: Request, { params }: { params: Promise<{ path: string[] }> }) {
  const root = path.resolve(process.cwd(), "uploads")
  const full = path.resolve(root, ...(await params).path)
  const type = TYPES[path.extname(full).toLowerCase()]
  if (!full.startsWith(root + path.sep) || !type) return new Response("Not found", { status: 404 })
  try {
    const { size } = await stat(full)
    const range = /^bytes=(\d*)-(\d*)$/.exec(req.headers.get("range") || "")
    let start = 0
    let end = size - 1
    if (range) {
      start = range[1] ? Number(range[1]) : Math.max(0, size - Number(range[2]))
      end = range[1] && range[2] ? Math.min(Number(range[2]), size - 1) : size - 1
      if (start > end || start >= size) return new Response(null, { status: 416, headers: { "Content-Range": `bytes */${size}` } })
    }
    const file = await open(full)
    const buf = Buffer.alloc(end - start + 1)
    await file.read(buf, 0, buf.length, start)
    await file.close()
    const headers: Record<string, string> = { "Content-Type": type, "Accept-Ranges": "bytes", "Content-Length": String(buf.length), "Cache-Control": "public, max-age=31536000, immutable" }
    if (range) headers["Content-Range"] = `bytes ${start}-${end}/${size}`
    return new Response(new Uint8Array(buf), { status: range ? 206 : 200, headers })
  } catch {
    return new Response("Not found", { status: 404 })
  }
}
