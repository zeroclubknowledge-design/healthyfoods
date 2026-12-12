import type { Context } from ".keystone/types";
import { shopperError } from "./shopperError";
import { venueDateString } from "../../lib/venue-time";
import { formatCookDay, pickCurrentWeeklyMenu, weeklyPhase, weeklyStatusLine, type WeeklyMenuLike } from "../../lib/weekly-menu";

async function storeClock(context: Context) {
  const settings = await context.sudo().query.StoreSettings.findOne({ where: { id: "1" }, query: "timezone locale" });
  return { timezone: settings?.timezone || "UTC", locale: settings?.locale || "en-US" };
}

async function publishedWeeks(context: Context, fromDate: string): Promise<WeeklyMenuLike[]> {
  return (await context.sudo().query.WeeklyMenu.findMany({
    where: { status: { equals: "published" }, cookDate: { gte: fromDate } },
    orderBy: [{ cookDate: "asc" }],
    query: "id title cookDate status note menuItems { id }",
  })) as any;
}

/** The week the storefront is selling right now (open), else the next one coming (upcoming), else null. */
export async function getCurrentWeeklyMenu(context: Context, now = new Date()) {
  const { timezone, locale } = await storeClock(context);
  const menus = await publishedWeeks(context, venueDateString(now, timezone));
  const menu = pickCurrentWeeklyMenu(menus, timezone, now);
  return menu ? { menu, phase: weeklyPhase(menu, timezone, now), timezone, locale } : null;
}

/**
 * Online ordering rule. `stage` says how strict to be:
 *  - "basket": the meal must be on this week's (open or upcoming) menu; guests may fill a basket early.
 *  - "pay":    as above, and ordering must be open (Monday–Friday before the cook day).
 */
export async function assertWeeklyOrderable(context: Context, menuItem: { id: string; name?: string | null }, stage: "basket" | "pay") {
  const current = await getCurrentWeeklyMenu(context);
  if (!current) throw shopperError("This week's meals aren't published yet. Please check back soon.", "WEEKLY_MENU_UNAVAILABLE");
  const { menu, phase, timezone, locale } = current;
  if (!(menu.menuItems || []).some((item) => item.id === menuItem.id)) {
    throw shopperError(`${menuItem.name || "This meal"} isn't on the menu for ${formatCookDay(menu.cookDate, locale)}.`, "NOT_ON_WEEKLY_MENU");
  }
  if (stage === "pay" && phase !== "open") {
    throw shopperError(weeklyStatusLine(menu, timezone, locale).text + " Orders and payments are taken Monday to Friday.", "WEEKLY_ORDERING_CLOSED");
  }
  return menu;
}

/** The week an order belongs to: the earliest published week from the order day on that carries all of its meals. */
export async function resolveWeeklyMenuForOrder(context: Context, menuItemIds: string[], at = new Date()) {
  const { timezone } = await storeClock(context);
  const menus = await publishedWeeks(context, venueDateString(at, timezone));
  const ids = menuItemIds.filter(Boolean);
  return menus.find((menu) => ids.every((id) => (menu.menuItems || []).some((item) => item.id === id))) || menus[0] || null;
}
