"use server"

import { randomInt } from "node:crypto"
import { redirect } from "next/navigation"
import { currentCustomer } from "./customer"
import { notifyBooking } from "./notifications"
import { sql } from "./db"
import { getCurrentWeek } from "./data"
import { getSettings } from "./settings"

export type BookingState = { error?: string; fields?: Record<string, string> }

const ALPHABET = "ABCDEFGHJKMNPQRSTUVWXYZ23456789"
const newRef = () => `HF-${Array.from({ length: 6 }, () => ALPHABET[randomInt(ALPHABET.length)]).join("")}`

/** Guest booking: checks the basket against this week's menu and prices, then saves it. */
export async function placeBooking(_prev: BookingState, form: FormData): Promise<BookingState> {
  const get = (k: string) => String(form.get(k) ?? "").trim()
  const fields = { name: get("name"), phone: get("phone"), email: get("email"), fulfilment: get("fulfilment"), address: get("address"), notes: get("notes") }
  const fail = (error: string): BookingState => ({ error, fields })

  let basket: { id: number; qty: number }[]
  try { basket = JSON.parse(get("basket")) } catch { return fail("Your basket could not be read. Please refresh and try again.") }
  if (!Array.isArray(basket) || basket.length === 0) return fail("Your basket is empty.")

  const [s, week] = await Promise.all([getSettings(), getCurrentWeek()])
  if (!week || week.phase !== "open") return fail("Booking for this Saturday is closed. It opens again on Monday.")
  if (fields.name.length < 2) return fail("Please enter your name.")
  if (fields.phone.replace(/\D/g, "").length < 7) return fail("Please enter a phone number we can reach you on.")
  if (fields.email && !/^\S+@\S+\.\S+$/.test(fields.email)) return fail("That email doesn’t look right.")
  const fulfilment = fields.fulfilment === "pickup" ? "pickup" : "delivery"
  if (fulfilment === "delivery" && !s.delivery_enabled) return fail("Delivery isn’t available. Please choose pickup.")
  if (fulfilment === "pickup" && !s.pickup_enabled) return fail("Pickup isn’t available. Please choose delivery.")
  if (fulfilment === "delivery" && fields.address.length < 6) return fail("Please enter your delivery address.")

  const menu = new Map(week.meals.map((m) => [m.id, m]))
  const items: { meal: (typeof week.meals)[number]; qty: number }[] = []
  for (const line of basket) {
    const meal = menu.get(Number(line.id))
    const qty = Math.floor(Number(line.qty))
    if (!meal) return fail("Something in your basket is no longer on this week’s menu. Please check your basket.")
    if (!(qty >= 1 && qty <= 50)) return fail("Please check the quantities in your basket.")
    items.push({ meal, qty })
  }
  const subtotal = items.reduce((t, i) => t + i.meal.price * i.qty, 0)
  const deliveryFee = fulfilment === "delivery" ? s.delivery_fee : 0

  const customer = await currentCustomer()
  let ref = newRef()
  await sql.begin(async (tx) => {
    for (let tries = 0; (await tx`SELECT 1 FROM bookings WHERE ref = ${ref}`).length && tries < 5; tries++) ref = newRef()
    const [b] = await tx<{ id: number }[]>`
      INSERT INTO bookings (ref, week_id, customer_id, customer_name, phone, email, fulfilment, address, notes, subtotal, delivery_fee, total)
      VALUES (${ref}, ${week.id}, ${customer?.id ?? null}, ${fields.name}, ${fields.phone}, ${fields.email}, ${fulfilment}, ${fulfilment === "delivery" ? fields.address : ""}, ${fields.notes.slice(0, 1000)}, ${subtotal}, ${deliveryFee}, ${subtotal + deliveryFee})
      RETURNING id`
    for (const i of items) {
      await tx`INSERT INTO booking_items (booking_id, meal_id, meal_name, unit_price, quantity) VALUES (${b.id}, ${i.meal.id}, ${i.meal.name}, ${i.meal.price}, ${i.qty})`
    }
    // Remember the latest phone and address on the account for next time.
    if (customer) await notifyBooking(tx as unknown as typeof sql, b.id, "received", s.locale)
    if (customer) await tx`UPDATE customers SET phone = ${fields.phone}, address = CASE WHEN ${fulfilment} = 'delivery' THEN ${fields.address} ELSE address END WHERE id = ${customer.id}`
  })
  redirect(`/order/${ref}?new=1`)
}

/** Track page: find a booking by its reference. */
export async function findBooking(_prev: { error?: string }, form: FormData): Promise<{ error?: string }> {
  const ref = String(form.get("ref") ?? "").trim().toUpperCase().replace(/^(HF)?-?/, "HF-")
  if (!/^HF-[A-Z0-9]{6}$/.test(ref)) return { error: "Your order number looks like HF-7Q2K9M." }
  const rows = await sql`SELECT 1 FROM bookings WHERE ref = ${ref}`
  if (!rows.length) return { error: "We couldn’t find that order number." }
  redirect(`/order/${ref}`)
}
