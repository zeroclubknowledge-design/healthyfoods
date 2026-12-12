import { currentCustomer } from "@/lib/customer"
import { unreadCount } from "@/lib/notifications"

export const dynamic = "force-dynamic"

/** How many notifications the signed-in customer hasn't seen. Polled by the bell in the header. */
export async function GET() {
  const me = await currentCustomer()
  if (!me) return Response.json({ unread: 0 }, { status: 401, headers: { "Cache-Control": "no-store" } })
  return Response.json({ unread: await unreadCount(me.id) }, { headers: { "Cache-Control": "no-store" } })
}
