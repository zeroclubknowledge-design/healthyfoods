/** The 11-character video id from any common YouTube link (watch, youtu.be, shorts, live, embed). */
export function youtubeId(link?: string | null): string | null {
  let url = String(link || "").trim()
  if (!url) return null
  if (!/^https?:\/\//i.test(url)) url = `https://${url}`
  let u: URL
  try { u = new URL(url) } catch { return null }
  const host = u.hostname.replace(/^(www|m|music)\./, "")
  let id: string | null | undefined = null
  if (host === "youtu.be") id = u.pathname.split("/")[1]
  else if (host === "youtube.com" || host === "youtube-nocookie.com") {
    id = u.searchParams.get("v") || u.pathname.match(/^\/(?:embed|shorts|live|v)\/([\w-]+)/)?.[1]
  }
  return id && /^[\w-]{11}$/.test(id) ? id : null
}

/** Plays inside the site; youtube-nocookie keeps tracking cookies off until the viewer presses play. */
export const youtubeEmbed = (id: string) => `https://www.youtube-nocookie.com/embed/${id}?rel=0&playsinline=1&modestbranding=1`
export const youtubeThumb = (id: string) => `https://i.ytimg.com/vi/${id}/hqdefault.jpg`

/** One item per non-empty line, without "1." / "-" / "•" prefixes. */
export function lines(text?: string | null) {
  return String(text || "").split(/\r?\n/).map((l) => l.replace(/^\s*(?:[-*•]|\d+[.)])\s*/, "").trim()).filter(Boolean)
}
