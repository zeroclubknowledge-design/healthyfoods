import { addDays, venueDateString, venueWallClockToInstant, weekdayOf } from "./venue-time";

/**
 * Healthy Foods runs on a weekly rhythm:
 *   - the admin publishes the meals she will cook on a Saturday (the "cook day"),
 *   - customers order and pay from Monday 00:00 until Friday 23:59 (store time) of that week,
 *   - on Saturday the kitchen cooks every paid order and delivers it or has it ready for pickup.
 * These helpers are shared by the server (to refuse orders outside the window) and the storefront
 * (to show the window), so both always agree.
 */

export type WeeklyMenuLike = {
  id: string;
  title?: string | null;
  cookDate: string;
  status?: string | null;
  note?: string | null;
  menuItems?: { id: string }[] | null;
};

export type WeeklyPhase = "upcoming" | "open" | "closed";

export function isSaturday(date: string) {
  return /^\d{4}-\d{2}-\d{2}$/.test(date) && weekdayOf(date) === "saturday";
}

/** Ordering opens Monday 00:00 and closes when Saturday starts (i.e. the end of Friday), in the store's time zone. */
export function weeklyOrderingWindow(cookDate: string, timezone: string) {
  return {
    opensAt: venueWallClockToInstant(addDays(cookDate, -5), 0, timezone),
    closesAt: venueWallClockToInstant(cookDate, 0, timezone),
  };
}

export function weeklyPhase(menu: Pick<WeeklyMenuLike, "cookDate">, timezone: string, now = new Date()): WeeklyPhase {
  const { opensAt, closesAt } = weeklyOrderingWindow(menu.cookDate, timezone);
  if (now < opensAt) return "upcoming";
  if (now < closesAt) return "open";
  return "closed";
}

/**
 * The menu the storefront should show: the published week whose window is open now, else the next
 * upcoming one (so guests can see what is coming), else nothing.
 */
export function pickCurrentWeeklyMenu<T extends WeeklyMenuLike>(menus: T[], timezone: string, now = new Date()): T | null {
  const today = venueDateString(now, timezone);
  const live = menus
    .filter((menu) => (menu.status || "published") === "published" && isSaturday(menu.cookDate) && menu.cookDate >= today)
    .sort((a, b) => a.cookDate.localeCompare(b.cookDate));
  return live.find((menu) => weeklyPhase(menu, timezone, now) === "open") || live.find((menu) => weeklyPhase(menu, timezone, now) === "upcoming") || null;
}

/** The Saturday on or after a given date, as YYYY-MM-DD. */
export function nextSaturday(from: string) {
  let date = from;
  for (let i = 0; i < 7 && weekdayOf(date) !== "saturday"; i++) date = addDays(date, 1);
  return date;
}

export function formatCookDay(cookDate: string, locale = "en-US", style: "long" | "short" = "long") {
  const [y, m, d] = cookDate.split("-").map(Number);
  return new Intl.DateTimeFormat(locale, {
    weekday: style,
    day: "numeric",
    month: style === "long" ? "long" : "short",
    timeZone: "UTC",
  }).format(new Date(Date.UTC(y, m - 1, d)));
}

export function formatWindowEdge(instant: Date, timezone: string, locale = "en-US") {
  const day = new Intl.DateTimeFormat(locale, { weekday: "long", day: "numeric", month: "short", timeZone: timezone }).format(instant);
  const clock = new Intl.DateTimeFormat("en-GB", { hour: "2-digit", minute: "2-digit", hourCycle: "h23", timeZone: timezone }).format(instant);
  if (clock === "00:00") return day; // the start of a day reads as just the day
  if (clock === "23:59") return `${day} (end of day)`;
  return `${day}, ${new Intl.DateTimeFormat(locale, { hour: "numeric", minute: "2-digit", timeZone: timezone }).format(instant)}`;
}

/** A short sentence for banners: where this week's ordering stands. */
export function weeklyStatusLine(menu: Pick<WeeklyMenuLike, "cookDate">, timezone: string, locale = "en-US", now = new Date()) {
  const phase = weeklyPhase(menu, timezone, now);
  const day = formatCookDay(menu.cookDate, locale);
  const { opensAt, closesAt } = weeklyOrderingWindow(menu.cookDate, timezone);
  if (phase === "open") {
    const lastDay = new Date(closesAt.getTime() - 60_000);
    return { phase, day, text: `Ordering is open until ${formatWindowEdge(lastDay, timezone, locale)}. Meals are cooked fresh on ${day}.` };
  }
  if (phase === "upcoming") return { phase, day, text: `Ordering opens ${formatWindowEdge(opensAt, timezone, locale)}, for meals cooked on ${day}.` };
  return { phase, day, text: `Orders for ${day} are closed.` };
}
