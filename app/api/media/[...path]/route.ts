import { readFile } from "node:fs/promises"
import path from "node:path"

// Local development only: serves photos saved in ./uploads (production uses Supabase Storage).
const TYPES: Record<string, string> = { ".jpg": "image/jpeg", ".png": "image/png", ".webp": "image/webp" }

export async function GET(_req: Request, { params }: { params: Promise<{ path: string[] }> }) {
  const root = path.resolve(process.cwd(), "uploads")
  const full = path.resolve(root, ...(await params).path)
  const type = TYPES[path.extname(full).toLowerCase()]
  if (!full.startsWith(root + path.sep) || !type) return new Response("Not found", { status: 404 })
  try {
    return new Response(new Uint8Array(await readFile(full)), { headers: { "Content-Type": type, "Cache-Control": "public, max-age=31536000, immutable" } })
  } catch {
    return new Response("Not found", { status: 404 })
  }
}
