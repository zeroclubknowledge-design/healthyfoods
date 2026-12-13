import { currentAdmin } from "@/lib/auth"
import { prepareVideoUpload, saveVideoLocal } from "@/lib/storage"

/** Admin only. POST {type, size} → where to send the video. PUT ?name= is the local-development upload itself. */
export async function POST(req: Request) {
  if (!(await currentAdmin())) return Response.json({ error: "Please sign in again." }, { status: 401 })
  const { type, size } = (await req.json().catch(() => ({}))) as { type?: string; size?: number }
  try {
    return Response.json(await prepareVideoUpload(String(type || ""), Number(size) || 0))
  } catch (error) {
    return Response.json({ error: (error as Error).message }, { status: 400 })
  }
}

export async function PUT(req: Request) {
  if (!(await currentAdmin())) return Response.json({ error: "Please sign in again." }, { status: 401 })
  try {
    await saveVideoLocal(new URL(req.url).searchParams.get("name") || "", req.body)
    return Response.json({ ok: true })
  } catch (error) {
    return Response.json({ error: (error as Error).message }, { status: 400 })
  }
}
