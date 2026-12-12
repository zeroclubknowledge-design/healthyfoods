/** How an episode's video plays: an uploaded file, a YouTube/Vimeo embed, or a direct video link. */
export type EpisodeSource =
  | { kind: "file"; src: string }
  | { kind: "embed"; src: string }
  | null

export function mediaUrl(path?: string | null) {
  if (!path) return null
  if (/^https?:\/\//i.test(path) || path.startsWith("/")) return path
  return `/api/media/${path.split("/").map(encodeURIComponent).join("/")}`
}

/** The 11-character video id from any common YouTube link (watch, youtu.be, shorts, live, embed). */
function youtubeId(u: URL) {
  const host = u.hostname.replace(/^(www|m|music)\./, "")
  let id: string | null | undefined = null
  if (host === "youtu.be") id = u.pathname.split("/")[1]
  else if (host === "youtube.com" || host === "youtube-nocookie.com") {
    id = u.searchParams.get("v") || u.pathname.match(/^\/(?:embed|shorts|live|v)\/([\w-]+)/)?.[1]
  }
  return id && /^[\w-]{11}$/.test(id) ? id : null
}

/** True when the link is a YouTube or Vimeo video the site can play. */
export function isPlayableLink(url?: string | null) {
  return episodeSource({ videoUrl: url })?.kind === "embed"
}

export function episodeSource(episode: { videoPath?: string | null; videoUrl?: string | null }): EpisodeSource {
  if (episode.videoPath) return { kind: "file", src: mediaUrl(episode.videoPath)! }
  let url = String(episode.videoUrl || "").trim()
  if (!url) return null
  if (!/^https?:\/\//i.test(url) && /^(www\.|m\.)?(youtu\.be|youtube\.com|vimeo\.com)\//i.test(url)) url = `https://${url}`
  try {
    const u = new URL(url)
    const host = u.hostname.replace(/^www\.|^m\./, "")
    const id = youtubeId(u)
    if (id) return { kind: "embed", src: `https://www.youtube-nocookie.com/embed/${id}?rel=0&playsinline=1&modestbranding=1` }
    if (host === "youtu.be" || host.endsWith("youtube.com")) return null
    if (host === "vimeo.com") {
      const id = u.pathname.match(/\/(\d+)/)?.[1]
      if (id) return { kind: "embed", src: `https://player.vimeo.com/video/${id}` }
    }
    if (host === "player.vimeo.com") return { kind: "embed", src: url }
    if (u.protocol === "https:" || u.protocol === "http:") return { kind: "file", src: url }
  } catch {}
  return null
}

export function youtubeThumb(videoUrl?: string | null) {
  const src = episodeSource({ videoUrl })
  const id = src?.kind === "embed" ? src.src.match(/youtube-nocookie\.com\/embed\/([\w-]+)/)?.[1] : null
  return id ? `https://i.ytimg.com/vi/${id}/hqdefault.jpg` : null
}

export function formatDuration(seconds?: number | null) {
  if (!seconds || seconds <= 0) return ""
  const h = Math.floor(seconds / 3600), m = Math.floor((seconds % 3600) / 60), s = Math.floor(seconds % 60)
  return h ? `${h}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}` : `${m}:${String(s).padStart(2, "0")}`
}

export function lines(text?: string | null) {
  return String(text || "").split(/\r?\n/).map((line) => line.replace(/^\s*(?:[-*•]|\d+[.)])\s*/, "").trim()).filter(Boolean)
}
