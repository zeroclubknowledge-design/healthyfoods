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

test("formatted text keeps the editor's styles and drops anything unsafe", async () => {
  const { cleanRich, renderRich, renderRichInline, plainText } = await import("../lib/rich")
  const ok = '<h2 class="al-center"><span class="c-orange">Eating</span> well</h2><p class="note"><strong><mark>Fresh</mark></strong> <u class="wavy">water</u></p><ol><li>One</li></ol><hr>'
  assert.equal(cleanRich(ok), ok.replace("<hr>", "<hr />"))
  const bad = cleanRich('<p onclick="x()">Hi<script>alert(1)</script><img src=x onerror=alert(1)><span class="evil c-red" style="position:fixed">red</span><a href="javascript:alert(1)">link</a><iframe src="//x"></iframe></p>')
  assert.ok(!/script|onerror|onclick|javascript|iframe|img|style=|evil/.test(bad), bad)
  assert.match(bad, /<span class="c-red">red<\/span>/)
  assert.equal(cleanRich("<p><br></p>"), "")
  assert.equal(renderRich("Line one\nLine two\n\n<b>x</b>"), "<p>Line one<br>Line two</p><p>&lt;b&gt;x&lt;/b&gt;</p>")
  assert.match(renderRich("## Old post\n**bold**", "markdown"), /<h2>Old post<\/h2>[\s\S]*<strong>bold<\/strong>/)
  assert.equal(renderRichInline("<h2>Title</h2><ul><li>a</li><li><strong>b</strong></li></ul>"), "Title a <strong>b</strong>")
  assert.equal(plainText("<p>Rice &amp; beans</p><p>Fresh</p>"), "Rice & beans Fresh")
})

test("post pictures and videos: only uploaded files, https and YouTube embeds survive", async () => {
  const { cleanRich } = await import("../lib/rich")
  const good = cleanRich('<figure class="rich-media"><img src="/api/media/blog/a.jpg" alt="Jollof" onerror="x()"><figcaption>Fresh</figcaption></figure><figure class="rich-video"><video src="https://x.supabase.co/storage/v1/object/public/healthyfoods-videos/videos/a.mp4" autoplay></video></figure><figure class="rich-youtube"><iframe src="https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ"></iframe></figure>')
  assert.match(good, /<img src="\/api\/media\/blog\/a.jpg" alt="Jollof" loading="lazy" \/>/)
  assert.match(good, /<video src="https:\/\/x.supabase.co[^"]+" controls playsinline preload="metadata"><\/video>/)
  assert.match(good, /<iframe src="https:\/\/www.youtube-nocookie.com\/embed\/dQw4w9WgXcQ\?/)
  assert.ok(!/onerror|autoplay/.test(good))
  const bad = cleanRich('<p>x</p><img src="javascript:alert(1)"><img src="data:image/png;base64,AA"><img src="/api/media/../secret.jpg"><iframe src="https://evil.com/embed/dQw4w9WgXcQ"></iframe><video src="//evil.com/a.mp4"></video>')
  assert.equal(bad, "<p>x</p>")
})

test("time until booking closes, in words", async () => {
  const { timeUntil } = await import("../lib/week")
  const now = new Date("2026-12-16T10:00:00Z")
  assert.equal(timeUntil(new Date("2026-12-18T15:00:00Z"), now), "2 days, 5 hours")
  assert.equal(timeUntil(new Date("2026-12-17T10:00:00Z"), now), "1 day")
  assert.equal(timeUntil(new Date("2026-12-16T13:20:00Z"), now), "3 hours, 20 minutes")
  assert.equal(timeUntil(new Date("2026-12-16T10:00:20Z"), now), "1 minute")
})

test("portions left", async () => {
  const { portionsLeft } = await import("../lib/week")
  assert.equal(portionsLeft({ portions: null, booked: 12 }), null)
  assert.equal(portionsLeft({ portions: 5, booked: 3 }), 2)
  assert.equal(portionsLeft({ portions: 2, booked: 4 }), 0)
})
