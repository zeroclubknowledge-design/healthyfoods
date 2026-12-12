"use server"
import { gql } from "graphql-request"
import { cache } from "react"
import { openfrontClient } from "../config"
import { getStoreSettings } from "./menu"
import { venueDateString } from "@/features/lib/venue-time"
import { pickCurrentWeeklyMenu, weeklyOrderingWindow, weeklyPhase, weeklyStatusLine, formatCookDay, type WeeklyPhase } from "@/features/lib/weekly-menu"

export type StorefrontWeek = {
  id: string
  title: string
  cookDate: string
  cookDayLabel: string
  note: string | null
  phase: WeeklyPhase
  statusText: string
  opensAt: string
  closesAt: string
  menuItemIds: string[]
}

/** This week's published Saturday menu as the storefront shows it, or null when none is published. */
export const getCurrentWeek = cache(async function (): Promise<StorefrontWeek | null> {
  const settings = await getStoreSettings()
  const timezone = settings?.timezone || "UTC"
  const locale = settings?.locale || "en-US"
  const now = new Date()
  try {
    const data: any = await openfrontClient.request(gql`
      query StorefrontWeeks($from: String!) {
        weeklyMenus(where: { status: { equals: "published" }, cookDate: { gte: $from } }, orderBy: [{ cookDate: asc }], take: 6) {
          id title cookDate status note menuItems { id }
        }
      }
    `, { from: venueDateString(now, timezone) })
    const menu = pickCurrentWeeklyMenu<any>(data?.weeklyMenus || [], timezone, now)
    if (!menu) return null
    const { opensAt, closesAt } = weeklyOrderingWindow(menu.cookDate, timezone)
    return {
      id: menu.id,
      title: menu.title,
      cookDate: menu.cookDate,
      cookDayLabel: formatCookDay(menu.cookDate, locale),
      note: menu.note || null,
      phase: weeklyPhase(menu, timezone, now),
      statusText: weeklyStatusLine(menu, timezone, locale, now).text,
      opensAt: opensAt.toISOString(),
      closesAt: closesAt.toISOString(),
      menuItemIds: (menu.menuItems || []).map((item: any) => item.id),
    }
  } catch (error) {
    console.error("Error fetching weekly menu:", error)
    return null
  }
})
