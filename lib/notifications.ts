import { sql } from "./db"
import { formatDay } from "./week"

export type Note = { id: number; kind: string; title: string; body: string; link: string; created_at: string; unread: boolean }
export type BookingEvent = "received" | "paid" | "confirmed" | "ready" | "delivered" | "cancelled"

/** Only show links inside the app, or plain https pages. */
export const safeLink = (v: string) => (/^\/(?!\/)/.test(v) || /^https:\/\//.test(v) ? v.slice(0, 500) : "")

/**
 * Tells a signed-in customer what happened to their booking. Guests have no account, so nothing is stored for them.
 * Takes a transaction or the pool, so it can run inside the booking's own transaction.
 */
export async function notifyBooking(db: typeof sql, bookingId: number, event: BookingEvent, locale = "en-NG") {
  const [b] = await db<{ customer_id: number | null; ref: string; fulfilment: string; cook_date: string }[]>`
    SELECT b.customer_id, b.ref, b.fulfilment, w.cook_date::text AS cook_date FROM bookings b JOIN weeks w ON w.id = b.week_id WHERE b.id = ${bookingId}`
  if (!b?.customer_id) return
  const day = formatDay(b.cook_date, locale)
  const delivery = b.fulfilment === "delivery"
  const text: Record<BookingEvent, [string, string]> = {
    received: ["Booking received", `We've got your booking ${b.ref} for ${day}. Pay by bank transfer and send your receipt to confirm it.`],
    paid: ["Payment received", `Thank you! Your payment for ${b.ref} is confirmed.`],
    confirmed: ["Booking confirmed", `${b.ref} is confirmed. Chef Beauty will cook your meals fresh on ${day}.`],
    ready: [delivery ? "Your meals are ready" : "Ready to collect", delivery ? `Your meals for ${b.ref} are cooked and on their way to you.` : `Your meals for ${b.ref} are cooked and ready to collect.`],
    delivered: [delivery ? "Delivered" : "Collected", `Enjoy your meals! Thank you for booking with Healthy Foods.`],
    cancelled: ["Booking cancelled", `Booking ${b.ref} was cancelled. Message us on WhatsApp if this isn't right.`],
  }
  const [title, body] = text[event]
  await db`INSERT INTO notifications (customer_id, booking_id, kind, title, body, link) VALUES (${b.customer_id}, ${bookingId}, ${event}, ${title}, ${body}, ${`/order/${b.ref}`})`
}

/** The customer's own notifications plus the admin's messages to everyone, newest first. */
export async function getNotes(customer: { id: number; notifications_seen_at: string }, limit = 50): Promise<Note[]> {
  return sql<Note[]>`
    SELECT id, kind, title, body, link, created_at, created_at > ${customer.notifications_seen_at} AS unread
    FROM notifications
    WHERE customer_id = ${customer.id} OR (customer_id IS NULL AND created_at > now() - interval '60 days')
    ORDER BY created_at DESC LIMIT ${limit}`
}

export async function unreadCount(customerId: number) {
  const [r] = await sql<{ n: number }[]>`
    SELECT count(*)::int AS n FROM notifications n, customers c
    WHERE c.id = ${customerId} AND n.created_at > c.notifications_seen_at
      AND (n.customer_id = c.id OR (n.customer_id IS NULL AND n.created_at > now() - interval '60 days'))`
  return r?.n ?? 0
}

export async function markSeen(customerId: number) {
  await sql`UPDATE customers SET notifications_seen_at = now() WHERE id = ${customerId}`
}
