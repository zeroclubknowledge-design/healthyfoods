import { currentAdmin } from "@/lib/auth"
import { MAX_PHOTO_BYTES, savePhoto } from "@/lib/storage"

/** Admin photo upload. The browser shrinks the photo first and sends it as the raw body (?folder=meals). */
export async function POST(req: Request) {
  if (!(await currentAdmin())) return Response.json({ error: "Please sign in again." }, { status: 401 })
  const type = (req.headers.get("content-type") || "").split(";")[0].trim()
  const length = Number(req.headers.get("content-length") || 0)
  if (length > MAX_PHOTO_BYTES) return Response.json({ error: "That photo is too large." }, { status: 413 })
  const bytes = new Uint8Array(await req.arrayBuffer())
  if (!bytes.byteLength) return Response.json({ error: "No photo was sent." }, { status: 400 })
  try {
    const url = await savePhoto(bytes, type, new URL(req.url).searchParams.get("folder") || "photos")
    return Response.json({ url })
  } catch (error) {
    return Response.json({ error: (error as Error).message || "Upload failed." }, { status: 400 })
  }
}
