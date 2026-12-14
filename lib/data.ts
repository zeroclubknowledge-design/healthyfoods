import { sql } from "./db"
import { getSettings } from "./settings"
import { phaseOf, pickCurrentWeek, type Phase } from "./week"

export type Meal = {
  id: number; name: string; description: string; category: string; price: number; photo_url: string; available: boolean; sort_order: number
  ingredients: string; allergens: string; serving: string; spice: number
}
/** A meal on a Saturday menu: how many portions the chef is cooking (null = no limit) and how many are booked. */
export type MenuMeal = Meal & { portions: number | null; booked: number }

export { portionsLeft } from "./week"
export type Week = { id: number; cook_date: string; note: string; published: boolean }
export type Episode = { id: number; title: string; youtube_url: string; is_live: boolean; summary: string; ingredients: string; steps: string; meal_id: number | null; published: boolean; published_at: string | null }
export type Post = { id: number; slug: string; title: string; excerpt: string; cover_url: string; body: string; published: boolean; published_at: string | null; updated_at: string }

/** Now, or HF_TEST_NOW in local development (to try booking on a day when it would be closed). */
export function clock() {
  const fake = process.env.NODE_ENV !== "production" && process.env.HF_TEST_NOW
  return fake ? new Date(fake) : new Date()
}

const weekCols = sql`id, to_char(cook_date, 'YYYY-MM-DD') AS cook_date, note, published`

export type CurrentWeek = Week & { phase: Phase; meals: MenuMeal[] }

/** The published Saturday customers see now (open for booking, else the next one), with its meals. */
export async function getCurrentWeek(now = clock()): Promise<CurrentWeek | null> {
  const settings = await getSettings()
  const weeks = await sql<Week[]>`SELECT ${weekCols} FROM weeks WHERE published AND cook_date >= CURRENT_DATE - 1 ORDER BY cook_date LIMIT 6`
  const week = pickCurrentWeek(weeks, settings.timezone, now)
  if (!week) return null
  const meals = await sql<MenuMeal[]>`
    SELECT m.*, wm.portions, COALESCE(b.booked, 0)::int AS booked
    FROM meals m JOIN week_meals wm ON wm.meal_id = m.id
    LEFT JOIN (${bookedSql(week.id)}) b ON b.meal_id = m.id
    WHERE wm.week_id = ${week.id} AND m.available
    ORDER BY m.category, m.sort_order, m.name`
  return { ...week, phase: phaseOf(week.cook_date, settings.timezone, now), meals }
}

/** Portions booked per meal for a Saturday. Cancelled bookings give their portions back. */
export const bookedSql = (weekId: number) => sql`
  SELECT bi.meal_id, SUM(bi.quantity) AS booked, COUNT(DISTINCT bi.booking_id) AS orders
  FROM booking_items bi JOIN bookings bk ON bk.id = bi.booking_id
  WHERE bk.week_id = ${weekId} AND bk.status <> 'cancelled'
  GROUP BY bi.meal_id`

/** How many separate orders include this meal for a Saturday. */
export async function mealOrders(weekId: number, mealId: number) {
  const [row] = await sql<{ orders: number }[]>`SELECT orders::int FROM (${bookedSql(weekId)}) b WHERE meal_id = ${mealId}`
  return row?.orders ?? 0
}

/** Episodes where the chef cooks this meal. */
export async function getMealEpisodes(mealId: number, limit = 3) {
  return sql<Episode[]>`SELECT * FROM episodes WHERE published AND meal_id = ${mealId} ORDER BY published_at DESC NULLS LAST, id DESC LIMIT ${limit}`
}

export async function getMeal(id: number) {
  const rows = await sql<Meal[]>`SELECT * FROM meals WHERE id = ${id}`
  return rows[0] ?? null
}

/** A few meal photos for the landing page, newest first. */
export async function getShowcaseMeals(limit = 8) {
  return sql<Meal[]>`SELECT * FROM meals WHERE available AND photo_url <> '' ORDER BY sort_order, created_at DESC LIMIT ${limit}`
}

export async function getEpisodes(limit = 60) {
  return sql<Episode[]>`SELECT * FROM episodes WHERE published ORDER BY published_at DESC NULLS LAST, id DESC LIMIT ${limit}`
}

export async function getEpisode(id: number) {
  const rows = await sql<Episode[]>`SELECT * FROM episodes WHERE id = ${id} AND published`
  return rows[0] ?? null
}

export async function getPosts(limit = 50) {
  return sql<Post[]>`SELECT * FROM posts WHERE published ORDER BY published_at DESC NULLS LAST, id DESC LIMIT ${limit}`
}

export async function getPost(slug: string) {
  const rows = await sql<Post[]>`SELECT * FROM posts WHERE slug = ${slug} AND published`
  return rows[0] ?? null
}

export { weekCols }
