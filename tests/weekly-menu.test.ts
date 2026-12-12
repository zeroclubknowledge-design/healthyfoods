import test from "node:test"
import assert from "node:assert/strict"
import { isSaturday, nextSaturday, pickCurrentWeeklyMenu, weeklyOrderingWindow, weeklyPhase, weeklyStatusLine } from "../features/lib/weekly-menu"

const TZ = "Africa/Lagos" // UTC+1, no DST
const week = (id: string, cookDate: string, status = "published") => ({ id, cookDate, status })

test("cook days must be Saturdays", () => {
  assert.equal(isSaturday("2026-12-19"), true)
  assert.equal(isSaturday("2026-12-18"), false)
  assert.equal(isSaturday("19-12-2026"), false)
  assert.equal(nextSaturday("2026-12-14"), "2026-12-19")
  assert.equal(nextSaturday("2026-12-19"), "2026-12-19")
})

test("ordering runs Monday 00:00 to the end of Friday, store time", () => {
  const { opensAt, closesAt } = weeklyOrderingWindow("2026-12-19", TZ)
  assert.equal(opensAt.toISOString(), "2026-12-13T23:00:00.000Z") // Mon 14 Dec 00:00 Lagos
  assert.equal(closesAt.toISOString(), "2026-12-18T23:00:00.000Z") // Sat 19 Dec 00:00 Lagos
})

test("phase follows the window", () => {
  const sat = { cookDate: "2026-12-19" }
  assert.equal(weeklyPhase(sat, TZ, new Date("2026-12-13T22:59:00Z")), "upcoming") // Sunday night
  assert.equal(weeklyPhase(sat, TZ, new Date("2026-12-13T23:00:00Z")), "open") // Monday 00:00
  assert.equal(weeklyPhase(sat, TZ, new Date("2026-12-18T22:59:00Z")), "open") // Friday 23:59
  assert.equal(weeklyPhase(sat, TZ, new Date("2026-12-18T23:00:00Z")), "closed") // Saturday
})

test("the storefront sells the open week, else the next one, never drafts or past weeks", () => {
  const menus = [week("past", "2026-12-12"), week("draft", "2026-12-19", "draft"), week("next", "2026-12-26"), week("this", "2026-12-19")]
  assert.equal(pickCurrentWeeklyMenu(menus, TZ, new Date("2026-12-16T10:00:00Z"))?.id, "this") // Wednesday
  assert.equal(pickCurrentWeeklyMenu(menus, TZ, new Date("2026-12-19T10:00:00Z"))?.id, "next") // Saturday: next week upcoming
  assert.equal(pickCurrentWeeklyMenu([week("draft", "2026-12-19", "draft")], TZ, new Date("2026-12-16T10:00:00Z")), null)
})

test("status lines read naturally", () => {
  const sat = { cookDate: "2026-12-19" }
  assert.match(weeklyStatusLine(sat, TZ, "en-GB", new Date("2026-12-12T12:00:00Z")).text, /^Ordering opens Monday 14 Dec, for meals cooked on Saturday 19 December\.$/)
  assert.match(weeklyStatusLine(sat, TZ, "en-GB", new Date("2026-12-16T12:00:00Z")).text, /until Friday 18 Dec \(end of day\)/)
  assert.match(weeklyStatusLine(sat, TZ, "en-GB", new Date("2026-12-19T12:00:00Z")).text, /closed/)
})
