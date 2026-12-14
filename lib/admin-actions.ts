"use server"

import { revalidatePath } from "next/cache"
import { cleanRich } from "./rich"
import { redirect } from "next/navigation"
import { hashPassword, requireAdmin, verifyPassword } from "./auth"
import { sql } from "./db"
import { slugify } from "./markdown"
import { parseMoney } from "./money"
import { notifyBooking, safeLink, type BookingEvent } from "./notifications"
import { getSettings } from "./settings"
import { isSaturday } from "./week"
import { youtubeId } from "./youtube"

export type FormState = { error?: string; ok?: string }
const str = (f: FormData, k: string, max = 5000) => String(f.get(k) ?? "").trim().slice(0, max)
const on = (f: FormData, k: string) => f.get(k) === "on" || f.get(k) === "true"
const photo = (f: FormData, k: string) => {
  const v = str(f, k, 1000)
  return /^(https?:\/\/|\/api\/media\/)/.test(v) ? v : ""
}

/* Meals */
export async function saveMeal(_p: FormState, f: FormData): Promise<FormState> {
  await requireAdmin()
  const s = await getSettings()
  const id = Number(f.get("id")) || null
  const name = str(f, "name", 120)
  const price = parseMoney(str(f, "price"), s.currency)
  if (!name) return { error: "Please give the meal a name." }
  if (price === null) return { error: "Please enter a price, e.g. 4500." }
  const v = { name, description: cleanRich(str(f, "description", 6000)), category: str(f, "category", 60) || "Meals", price, photo_url: photo(f, "photo_url"), available: on(f, "available"), sort_order: Number(f.get("sort_order")) || 0,
    ingredients: str(f, "ingredients", 1000), allergens: str(f, "allergens", 300), serving: str(f, "serving", 120), spice: Math.min(3, Math.max(0, Math.floor(Number(f.get("spice")) || 0))) }
  if (id) await sql`UPDATE meals SET ${sql(v)}, updated_at = now() WHERE id = ${id}`
  else await sql`INSERT INTO meals ${sql(v)}`
  revalidatePath("/", "layout")
  redirect("/admin/meals?saved=1")
}

export async function deleteMeal(f: FormData) {
  await requireAdmin()
  await sql`DELETE FROM meals WHERE id = ${Number(f.get("id"))}`
  revalidatePath("/", "layout")
  redirect("/admin/meals")
}

/* Saturday menus */
export async function saveWeek(_p: FormState, f: FormData): Promise<FormState> {
  await requireAdmin()
  const id = Number(f.get("id")) || null
  const cookDate = str(f, "cook_date", 10)
  if (!isSaturday(cookDate)) return { error: "The cook day must be a Saturday." }
  const mealIds = f.getAll("meals").map(Number).filter(Boolean)
  const publish = on(f, "published")
  if (publish && mealIds.length === 0) return { error: "Pick at least one meal before publishing." }
  try {
    await sql.begin(async (tx) => {
      let weekId = id
      if (weekId) await tx`UPDATE weeks SET cook_date = ${cookDate}, note = ${str(f, "note", 300)}, published = ${publish} WHERE id = ${weekId}`
      else [{ id: weekId }] = await tx<{ id: number }[]>`INSERT INTO weeks (cook_date, note, published) VALUES (${cookDate}, ${str(f, "note", 300)}, ${publish}) RETURNING id`
      await tx`DELETE FROM week_meals WHERE week_id = ${weekId!}`
      for (const m of mealIds) {
        // Blank means no limit.
        const raw = str(f, `portions_${m}`, 6)
        const portions = raw === "" ? null : Math.max(0, Math.floor(Number(raw)) || 0)
        await tx`INSERT INTO week_meals (week_id, meal_id, portions) VALUES (${weekId!}, ${m}, ${portions})`
      }
    })
  } catch (e) {
    if (String((e as Error).message).includes("weeks_cook_date_key")) return { error: "There is already a menu for that Saturday." }
    throw e
  }
  revalidatePath("/", "layout")
  redirect("/admin/weeks?saved=1")
}

export async function deleteWeek(f: FormData) {
  await requireAdmin()
  const id = Number(f.get("id"))
  const [{ n }] = await sql<{ n: number }[]>`SELECT count(*)::int AS n FROM bookings WHERE week_id = ${id}`
  if (n > 0) redirect(`/admin/weeks/${id}?error=has-bookings`)
  await sql`DELETE FROM weeks WHERE id = ${id}`
  revalidatePath("/", "layout")
  redirect("/admin/weeks")
}

/* Bookings */
export async function updateBooking(f: FormData) {
  await requireAdmin()
  const id = Number(f.get("id"))
  const pay = str(f, "payment_status")
  const status = str(f, "status")
  const [before] = await sql<{ payment_status: string; status: string }[]>`SELECT payment_status, status FROM bookings WHERE id = ${id}`
  if (!before) return
  const { locale } = await getSettings()
  if ((pay === "paid" || pay === "unpaid") && pay !== before.payment_status) {
    await sql`UPDATE bookings SET payment_status = ${pay} WHERE id = ${id}`
    if (pay === "paid") await notifyBooking(sql, id, "paid", locale)
  }
  if (["new", "confirmed", "ready", "delivered", "cancelled"].includes(status) && status !== before.status) {
    await sql`UPDATE bookings SET status = ${status} WHERE id = ${id}`
    if (status !== "new") await notifyBooking(sql, id, status as BookingEvent, locale)
  }
  revalidatePath("/admin", "layout")
}

/* Blog */
export async function savePost(_p: FormState, f: FormData): Promise<FormState> {
  await requireAdmin()
  const id = Number(f.get("id")) || null
  const title = str(f, "title", 200)
  if (!title) return { error: "Please give the post a title." }
  const publish = on(f, "published")
  let slug = slugify(str(f, "slug", 90) || title)
  const clash = await sql`SELECT 1 FROM posts WHERE slug = ${slug} AND id <> ${id ?? 0}`
  if (clash.length) slug = `${slug}-${Date.now().toString(36).slice(-4)}`
  const v = { title, slug, excerpt: cleanRich(str(f, "excerpt", 3000)), cover_url: photo(f, "cover_url"), body: cleanRich(str(f, "body", 200000)), published: publish }
  if (id) await sql`UPDATE posts SET ${sql(v)}, published_at = CASE WHEN ${publish} THEN COALESCE(published_at, now()) ELSE published_at END, updated_at = now() WHERE id = ${id}`
  else await sql`INSERT INTO posts ${sql({ ...v, published_at: publish ? new Date() : null })}`
  revalidatePath("/", "layout")
  redirect("/admin/blog?saved=1")
}

export async function deletePost(f: FormData) {
  await requireAdmin()
  await sql`DELETE FROM posts WHERE id = ${Number(f.get("id"))}`
  revalidatePath("/", "layout")
  redirect("/admin/blog")
}

/* Videos */
export async function saveEpisode(_p: FormState, f: FormData): Promise<FormState> {
  await requireAdmin()
  const id = Number(f.get("id")) || null
  const title = str(f, "title", 200)
  const link = str(f, "youtube_url", 500)
  if (!title) return { error: "Please give the video a title." }
  if (!youtubeId(link)) return { error: "That doesn’t look like a YouTube video link. Copy the link from the Share button on YouTube." }
  const publish = on(f, "published")
  const live = on(f, "is_live")
  const v = { title, youtube_url: link, summary: cleanRich(str(f, "summary", 6000)), ingredients: str(f, "ingredients"), steps: str(f, "steps", 10000), meal_id: Number(f.get("meal_id")) || null, published: publish, is_live: live }
  await sql.begin(async (tx) => {
    // Only one video is "live" at a time.
    if (live) await tx`UPDATE episodes SET is_live = false WHERE id <> ${id ?? 0}`
    if (id) await tx`UPDATE episodes SET ${sql(v)}, published_at = CASE WHEN ${publish} THEN COALESCE(published_at, now()) ELSE published_at END WHERE id = ${id}`
    else await tx`INSERT INTO episodes ${sql({ ...v, published_at: publish ? new Date() : null })}`
  })
  revalidatePath("/", "layout")
  redirect("/admin/videos?saved=1")
}

export async function deleteEpisode(f: FormData) {
  await requireAdmin()
  await sql`DELETE FROM episodes WHERE id = ${Number(f.get("id"))}`
  revalidatePath("/", "layout")
  redirect("/admin/videos")
}

/* Settings */
const RICH_SETTINGS = new Set(["founder_bio", "payment_note"])
const TEXT = ["shop_name", "tagline", "phone", "whatsapp", "email", "address", "instagram", "tiktok", "facebook", "youtube_channel", "founder_name", "founder_title", "founder_bio", "delivery_areas", "pickup_note", "bank_name", "account_name", "account_number", "payment_note", "timezone"] as const

export async function saveSettings(_p: FormState, f: FormData): Promise<FormState> {
  await requireAdmin()
  const s = await getSettings()
  const fee = parseMoney(str(f, "delivery_fee") || "0", s.currency)
  if (fee === null) return { error: "Please enter the delivery fee as a number (0 for free)." }
  const v: Record<string, string | number | boolean> = Object.fromEntries(TEXT.map((k) => [k, RICH_SETTINGS.has(k) ? cleanRich(str(f, k, 8000)) : str(f, k, 2000)]))
  try { new Intl.DateTimeFormat("en", { timeZone: String(v.timezone) }) } catch { return { error: "That time zone isn’t valid. Use e.g. Africa/Lagos." } }
  v.founder_photo_url = photo(f, "founder_photo_url")
  v.delivery_fee = fee
  v.delivery_enabled = on(f, "delivery_enabled")
  v.pickup_enabled = on(f, "pickup_enabled")
  if (!v.delivery_enabled && !v.pickup_enabled) return { error: "Turn on delivery, pickup or both, so customers can book." }
  await sql`UPDATE settings SET ${sql(v)}, updated_at = now() WHERE id = 1`
  revalidatePath("/", "layout")
  return { ok: "Saved." }
}

export async function changePassword(_p: FormState, f: FormData): Promise<FormState> {
  const admin = await requireAdmin()
  const current = String(f.get("current") ?? "")
  const next = String(f.get("next") ?? "")
  const [row] = await sql<{ password_hash: string }[]>`SELECT password_hash FROM admins WHERE id = ${admin.id}`
  if (!row || !(await verifyPassword(current, row.password_hash))) return { error: "Your current password isn’t right." }
  if (next.length < 8) return { error: "The new password needs at least 8 characters." }
  if (next !== String(f.get("confirm") ?? "")) return { error: "The two new passwords don’t match." }
  await sql`UPDATE admins SET password_hash = ${await hashPassword(next)} WHERE id = ${admin.id}`
  return { ok: "Password changed." }
}

/* Notifications: a message from the admin to every customer with an account. */
export async function sendNotice(_p: FormState, f: FormData): Promise<FormState> {
  await requireAdmin()
  const title = str(f, "title", 120)
  const body = cleanRich(str(f, "body", 6000))
  const rawLink = str(f, "link", 500)
  const link = safeLink(rawLink)
  if (!title) return { error: "Give the notification a short title." }
  if (rawLink && !link) return { error: "The link must start with / (a page in the app) or https://." }
  await sql`INSERT INTO notifications (customer_id, kind, title, body, link) VALUES (NULL, 'message', ${title}, ${body}, ${link})`
  revalidatePath("/admin/notifications")
  redirect("/admin/notifications?sent=1")
}

export async function deleteNotice(f: FormData) {
  await requireAdmin()
  await sql`DELETE FROM notifications WHERE id = ${Number(f.get("id"))} AND customer_id IS NULL`
  revalidatePath("/admin/notifications")
}
