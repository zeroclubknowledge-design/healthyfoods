import sanitizeHtml from "sanitize-html"
import { renderMarkdown } from "./markdown"
import { youtubeEmbed } from "./youtube"
import { RICH_COLORS, RICH_FONTS, RICH_SIZES } from "./rich-palette"
export { RICH_COLORS, RICH_FONTS, RICH_SIZES }

/**
 * Formatted text from the admin's editor (blog posts, meal descriptions, video summaries) is stored as a small,
 * fixed set of HTML: headings, paragraphs, lists, bold/italic/strike/underline, highlight, a divider, links,
 * and spans whose only styling is one of the classes below. Everything else is removed when it is saved and
 * again when it is shown, so nothing a browser pastes in can run or break the page.
 * Older entries written before the editor (Markdown or plain text) still show as before.
 */
const CLASSES = [
  ...RICH_COLORS.map((c) => `c-${c.key}`),
  ...RICH_SIZES.map((s) => `fs-${s}`),
  ...RICH_FONTS.map((f) => `ff-${f.key}`),
  "indent",
]

const ALIGN = ["al-center", "al-right"]

/** Pictures and videos: ones uploaded through the app (or any https address); never data: or javascript: links. */
const MEDIA_SRC = /^(https:\/\/[^\s"'<>]+|\/api\/media\/(blog|videos)\/[\w.-]+)$/

const safeHref = (href: string) => /^(https?:\/\/|mailto:|\/(?!\/))/i.test(href.trim())

const RICH: sanitizeHtml.IOptions = {
  allowedTags: ["p", "br", "h2", "h3", "h4", "strong", "em", "s", "u", "mark", "span", "ul", "ol", "li", "blockquote", "hr", "a", "figure", "figcaption", "img", "video", "iframe"],
  allowedAttributes: { a: ["href"], span: ["class"], blockquote: ["class"], u: ["class"], p: ["class"], h2: ["class"], h3: ["class"], h4: ["class"], li: ["class"], figure: ["class"], img: ["src", "alt", "loading"], video: ["src", "controls", "playsinline", "preload"], iframe: ["src", "title", "allow", "allowfullscreen", "loading", "referrerpolicy"] },
  allowedClasses: { span: CLASSES, blockquote: ["indent"], u: ["wavy"], p: ["note", ...ALIGN], h2: ALIGN, h3: ALIGN, h4: ALIGN, li: ALIGN, figure: ["rich-media", "rich-video", "rich-youtube"] },
  allowedSchemes: ["http", "https", "mailto"],
  allowProtocolRelative: false,
  allowedSchemesByTag: { img: ["https"], video: ["https"], iframe: ["https"] },
  allowedIframeHostnames: ["www.youtube-nocookie.com"],
  transformTags: {
    img: (_t, a): sanitizeHtml.Tag => ({ tagName: "img", attribs: { src: a.src || "", alt: (a.alt || "").slice(0, 200), loading: "lazy" } }),
    video: (_t, a): sanitizeHtml.Tag => ({ tagName: "video", attribs: { src: a.src || "", controls: "", playsinline: "", preload: "metadata" } }),
    iframe: (_t, a): sanitizeHtml.Tag => {
      const id = /^https:\/\/www\.youtube-nocookie\.com\/embed\/([\w-]{11})(\?|$)/.exec(a.src || "")?.[1]
      return { tagName: "iframe", attribs: id ? { src: youtubeEmbed(id), title: "YouTube video", allow: "accelerometer; encrypted-media; gyroscope; picture-in-picture; fullscreen", allowfullscreen: "", loading: "lazy", referrerpolicy: "strict-origin-when-cross-origin" } : {} }
    },
    a: (_tag, attribs): sanitizeHtml.Tag => {
      const href = attribs.href || ""
      if (!safeHref(href)) return { tagName: "span", attribs: {} as sanitizeHtml.Attributes }
      const out: sanitizeHtml.Attributes = /^https?:/i.test(href) ? { href, target: "_blank", rel: "noopener noreferrer" } : { href }
      return { tagName: "a", attribs: out }
    },
  },
  exclusiveFilter: (frame) =>
    (frame.tag === "span" && !frame.attribs.class && !frame.text.trim() && !frame.mediaChildren.length) ||
    ((frame.tag === "img" || frame.tag === "video") && !MEDIA_SRC.test(frame.attribs.src || "")) ||
    (frame.tag === "iframe" && !frame.attribs.src) ||
    (frame.tag === "figure" && !frame.mediaChildren.length && !/<(img|video|iframe)/.test(frame.text)),
}
RICH.allowedAttributes = { ...RICH.allowedAttributes, a: ["href", "target", "rel"] }

const escape = (s: string) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!)

/** True when the text came from the editor (it always starts with a tag). */
export const isRich = (text: string) => /^\s*<(p|h[234]|ul|ol|blockquote|hr)[\s>/]/i.test(String(text || ""))

/** Clean editor HTML: what is stored, and what is shown. Empty formatting gives "". */
export function cleanRich(html: string) {
  const out = sanitizeHtml(String(html || ""), RICH).trim()
  return plainText(out) || /<(hr|img|video|iframe)/.test(out) ? out : ""
}

/** Older plain text: paragraphs at blank lines, line breaks kept. */
function plainToHtml(text: string) {
  return String(text || "").trim().split(/\n{2,}/).filter(Boolean).map((p) => `<p>${escape(p).replace(/\n/g, "<br>")}</p>`).join("")
}

/** HTML to show for a stored value. Older entries: Markdown (blog posts) or plain text (descriptions). */
export function renderRich(text: string, older: "markdown" | "plain" = "plain") {
  if (isRich(text)) return cleanRich(text)
  return older === "markdown" ? cleanRich(renderMarkdown(text)) : plainToHtml(text)
}

/** For short spots (meal cards): bold, colour and highlight stay; headings, lists and paragraphs run on in one line. */
export function renderRichInline(text: string) {
  if (!isRich(text)) return escape(String(text || "").replace(/\s+/g, " ").trim())
  const spaced = cleanRich(text).replace(/<\/(p|h[234]|li|blockquote)>/g, "$& ").replace(/<(br|hr)\s*\/?>/g, " ")
  return sanitizeHtml(spaced, { allowedTags: ["strong", "em", "s", "u", "mark", "span"], allowedAttributes: { span: ["class"], u: ["class"] }, allowedClasses: { span: CLASSES, u: ["wavy"] } }).replace(/\s+/g, " ").trim()
}

/** Words only: for page descriptions, previews and counts. */
export function plainText(text: string) {
  const html = String(text || "")
  if (!/<[a-z]/i.test(html)) return html.trim()
  return sanitizeHtml(html.replace(/<\/(p|h[234]|li|blockquote)>|<br\s*\/?>/gi, "$& "), { allowedTags: [], allowedAttributes: {} })
    .replace(/&nbsp;/g, " ").replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&#39;/g, "'")
    .replace(/\s+/g, " ").trim()
}
