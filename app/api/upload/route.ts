import { currentAdmin } from "@/lib/auth"
import { currentCustomer } from "@/lib/customer"
import { MAX_PHOTO_BYTES, savePhoto } from "@/lib/storage"

// Customers may upload only their profile photo: a few times an hour, into the avatars folder.
const customerUploads = new Map<number, number[]>()
const CUSTOMER_LIMIT = 10

/** Photo upload. The browser shrinks the photo first and sends it as the raw body (?folder=meals). */
export async function POST(req: Request) {
  let folder = new URL(req.url).searchParams.get("folder") || "photos"
  if (!(await currentAdmin())) {
    const me = await currentCustomer()
    if (!me) return Response.json({ error: "Please sign in again." }, { status: 401 })
    const hourAgo = Date.now() - 3600_000
    const recent = (customerUploads.get(me.id) ?? []).filter((t) => t > hourAgo)
    if (recent.length >= CUSTOMER_LIMIT) return Response.json({ error: "Too many uploads. Please try again in an hour." }, { status: 429 })
    customerUploads.set(me.id, [...recent, Date.now()])
    folder = "avatars"
  }
  const type = (req.headers.get("content-type") || "").split(";")[0].trim()
  const length = Number(req.headers.get("content-length") || 0)
  if (length > MAX_PHOTO_BYTES) return Response.json({ error: "That photo is too large." }, { status: 413 })
  const bytes = new Uint8Array(await req.arrayBuffer())
  if (!bytes.byteLength) return Response.json({ error: "No photo was sent." }, { status: 400 })
  try {
    const url = await savePhoto(bytes, type, folder)
    return Response.json({ url })
  } catch (error) {
    return Response.json({ error: (error as Error).message || "Upload failed." }, { status: 400 })
  }
}
