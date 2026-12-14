/**
 * The weekly rhythm: the admin publishes the meals for a Saturday (the cook day); customers book from
 * Monday 00:00 until Saturday 00:00 in the shop's time zone; the food is cooked and delivered on Saturday.
 */

function offsetMinutes(instant: Date, timezone: string) {
  const parts = Object.fromEntries(
    new Intl.DateTimeFormat("en-US", { timeZone: timezone, hourCycle: "h23", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", second: "2-digit" })
      .formatToParts(instant).map((p) => [p.type, p.value]),
  )
  const asUtc = Date.UTC(Number(parts.year), Number(parts.month) - 1, Number(parts.day), Number(parts.hour), Number(parts.minute), Number(parts.second))
  return (asUtc - Math.floor(instant.getTime() / 1000) * 1000) / 60000
}

/** The instant the shop's wall clock reads `date` (YYYY-MM-DD) at midnight + `minutes`. */
export function wallClockToInstant(date: string, minutes: number, timezone: string): Date {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(date)
  if (!m) throw new Error("Invalid date")
  const naive = Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3]), 0, minutes)
  let guess = new Date(naive - offsetMinutes(new Date(naive), timezone) * 60000)
  guess = new Date(naive - offsetMinutes(guess, timezone) * 60000)
  return guess
}

/** YYYY-MM-DD of an instant on the shop's calendar. */
export function dateInZone(instant: Date, timezone: string) {
  const p = Object.fromEntries(new Intl.DateTimeFormat("en-US", { timeZone: timezone, year: "numeric", month: "2-digit", day: "2-digit" }).formatToParts(instant).map((x) => [x.type, x.value]))
  return `${p.year}-${p.month}-${p.day}`
}

export function addDays(date: string, days: number) {
  const [y, m, d] = date.split("-").map(Number)
  const t = new Date(Date.UTC(y, m - 1, d + days))
  return t.toISOString().slice(0, 10)
}

function weekday(date: string) {
  const [y, m, d] = date.split("-").map(Number)
  return new Date(Date.UTC(y, m - 1, d)).getUTCDay()
}

export const isSaturday = (date: string) => /^\d{4}-\d{2}-\d{2}$/.test(date) && weekday(date) === 6

/** First Saturday on or after `from`. */
export function nextSaturday(from: string) {
  return addDays(from, (6 - weekday(from) + 7) % 7)
}

export type Phase = "upcoming" | "open" | "closed"

/** Booking opens Monday 00:00 and closes Saturday 00:00 (the start of the cook day). */
export function bookingWindow(cookDate: string, timezone: string) {
  return { opensAt: wallClockToInstant(addDays(cookDate, -5), 0, timezone), closesAt: wallClockToInstant(cookDate, 0, timezone) }
}

export function phaseOf(cookDate: string, timezone: string, now = new Date()): Phase {
  const { opensAt, closesAt } = bookingWindow(cookDate, timezone)
  if (now < opensAt) return "upcoming"
  if (now < closesAt) return "open"
  return "closed"
}

/** The week customers should see: the one open now, else the next upcoming one. */
export function pickCurrentWeek<T extends { cook_date: string }>(weeks: T[], timezone: string, now = new Date()): T | null {
  const today = dateInZone(now, timezone)
  const ahead = weeks.filter((w) => w.cook_date >= today).sort((a, b) => a.cook_date.localeCompare(b.cook_date))
  return ahead.find((w) => phaseOf(w.cook_date, timezone, now) === "open") ?? ahead.find((w) => phaseOf(w.cook_date, timezone, now) === "upcoming") ?? null
}

export function formatDay(date: string, locale = "en-NG", style: "long" | "short" = "long") {
  const [y, m, d] = date.split("-").map(Number)
  return new Intl.DateTimeFormat(locale, style === "long"
    ? { weekday: "long", day: "numeric", month: "long", timeZone: "UTC" }
    : { weekday: "short", day: "numeric", month: "short", timeZone: "UTC" }).format(new Date(Date.UTC(y, m - 1, d)))
}

/** "Booking opens Monday, 14 December" / "Book by Friday, 18 December" / "Booking closed". */
export function statusLine(cookDate: string, timezone: string, locale = "en-NG", now = new Date()) {
  const phase = phaseOf(cookDate, timezone, now)
  if (phase === "upcoming") return `Booking opens ${formatDay(addDays(cookDate, -5), locale)}`
  if (phase === "open") return `Book by ${formatDay(addDays(cookDate, -1), locale)} (end of day)`
  return "Booking for this Saturday has closed"
}

/** "2 days, 5 hours" / "3 hours, 20 minutes" / "12 minutes": the time from `now` until `then`, two units at most. */
export function timeUntil(then: Date, now = new Date()) {
  let mins = Math.max(0, Math.round((then.getTime() - now.getTime()) / 60000))
  const days = Math.floor(mins / 1440); mins -= days * 1440
  const hours = Math.floor(mins / 60); mins -= hours * 60
  const part = (n: number, w: string) => `${n} ${w}${n === 1 ? "" : "s"}`
  if (days) return hours ? `${part(days, "day")}, ${part(hours, "hour")}` : part(days, "day")
  if (hours) return mins ? `${part(hours, "hour")}, ${part(mins, "minute")}` : part(hours, "hour")
  return part(Math.max(1, mins), "minute")
}

/** Portions of a meal still free to book on a Saturday, or null when the chef set no limit. */
export const portionsLeft = (m: { portions: number | null; booked: number }) => m.portions === null ? null : Math.max(0, m.portions - m.booked)
