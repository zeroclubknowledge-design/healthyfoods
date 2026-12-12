import assert from "node:assert/strict"
import { test } from "node:test"
import { bookingWindow, isSaturday, nextSaturday, phaseOf, pickCurrentWeek } from "../lib/week"
import { youtubeId } from "../lib/youtube"
import { formatMoney, parseMoney } from "../lib/money"

const tz = "Africa/Lagos"

test("booking opens Monday 00:00 and closes Saturday 00:00, Lagos time", () => {
  const { opensAt, closesAt } = bookingWindow("2026-12-19", tz)
  assert.equal(opensAt.toISOString(), "2026-12-13T23:00:00.000Z")
  assert.equal(closesAt.toISOString(), "2026-12-18T23:00:00.000Z")
  assert.equal(phaseOf("2026-12-19", tz, new Date("2026-12-13T22:59:00Z")), "upcoming")
  assert.equal(phaseOf("2026-12-19", tz, new Date("2026-12-18T22:59:00Z")), "open")
  assert.equal(phaseOf("2026-12-19", tz, new Date("2026-12-18T23:00:00Z")), "closed")
})

test("week picking and Saturdays", () => {
  assert.equal(isSaturday("2026-12-19"), true)
  assert.equal(isSaturday("2026-12-18"), false)
  assert.equal(nextSaturday("2026-12-14"), "2026-12-19")
  assert.equal(nextSaturday("2026-12-19"), "2026-12-19")
  const weeks = [{ cook_date: "2026-12-26" }, { cook_date: "2026-12-19" }, { cook_date: "2026-12-12" }]
  assert.equal(pickCurrentWeek(weeks, tz, new Date("2026-12-16T10:00:00Z"))?.cook_date, "2026-12-19")
  assert.equal(pickCurrentWeek(weeks, tz, new Date("2026-12-19T10:00:00Z"))?.cook_date, "2026-12-26")
})

test("YouTube links", () => {
  for (const l of ["https://youtu.be/jNQXAC9IVRw", "youtube.com/watch?v=jNQXAC9IVRw", "https://m.youtube.com/shorts/jNQXAC9IVRw", "https://www.youtube.com/live/jNQXAC9IVRw?si=x"]) assert.equal(youtubeId(l), "jNQXAC9IVRw", l)
  for (const l of ["https://youtube.com/@chef", "https://vimeo.com/123", "", "javascript:alert(1)"]) assert.equal(youtubeId(l), null, l)
})

test("money", () => {
  assert.equal(parseMoney("4,500"), 450000)
  assert.equal(parseMoney("abc"), null)
  assert.match(formatMoney(450000), /4,500/)
})

test("Vercel uses the Supabase transaction pooler", async () => {
  const { runtimeDatabaseUrl } = await import("../lib/db-url")
  const session = "postgresql://postgres.abc:pw@aws-0-eu-west-1.pooler.supabase.com:5432/postgres"
  assert.match(runtimeDatabaseUrl(session, true), /pooler\.supabase\.com:6543\//)
  assert.equal(runtimeDatabaseUrl(session, false), session)
  const local = "postgresql://postgres:postgres@localhost:5432/healthyfoods"
  assert.equal(runtimeDatabaseUrl(local, true), local)
})

test("profile photos must be ones the app stored", async () => {
  const { isOwnPhoto } = await import("../lib/storage")
  const id = "2026-12-12-8874134c-4509-4996-867e-90ff291776d9"
  assert.equal(isOwnPhoto(`/api/media/avatars/${id}.jpg`, "avatars"), true)
  assert.equal(isOwnPhoto(`/api/media/meals/${id}.jpg`, "avatars"), false)
  assert.equal(isOwnPhoto("https://example.com/me.jpg", "avatars"), false)
  assert.equal(isOwnPhoto("/api/media/avatars/../secret.jpg", "avatars"), false)
})
