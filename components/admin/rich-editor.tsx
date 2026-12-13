"use client"

import { useCallback, useEffect, useRef, useState } from "react"
import { RICH_COLORS, RICH_FONTS, RICH_SIZES } from "@/lib/rich-palette"
import { youtubeEmbed, youtubeId } from "@/lib/youtube"
import { shrink } from "./forms"

/*
 * A notes-style writing box for the admin: Title / Subtitle / Heading / Body, bold, italic, strikethrough,
 * underline, highlight, links, bullet and numbered lists, indent, a divider line, font, size and colour.
 * On phones the formatting tools open in a sheet at the bottom (Aa); on wider screens they sit above the text.
 * What is saved is a small, clean set of HTML (see lib/rich.ts); the server cleans it again before storing.
 */

type Block = "h2" | "h3" | "h4" | "p" | "note"
const BLOCKS: { tag: Block; label: string }[] = [
  { tag: "h2", label: "Title" },
  { tag: "h3", label: "Subtitle" },
  { tag: "h4", label: "Heading" },
  { tag: "p", label: "Body" },
  { tag: "note", label: "Note" },
]
// The browser's own size steps (1–6) map onto the editor's sizes in order.
const SIZE_STEP = (px: number) => RICH_SIZES.indexOf(px as (typeof RICH_SIZES)[number]) + 1
const KEYWORD_SIZE: Record<string, number> = { "x-small": 12, small: 14, medium: 16, large: 18, "x-large": 24, "xx-large": 32 }
const STEP_SIZE: Record<string, number> = { "1": 12, "2": 14, "3": 16, "4": 18, "5": 24, "6": 32, "7": 32 }

function hexToRgb(hex: string) {
  const n = parseInt(hex.slice(1), 16)
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255]
}
function parseColor(value: string): number[] | null {
  const v = value.trim().toLowerCase()
  if (!v || v === "transparent" || v === "inherit" || v === "initial") return null
  const m = v.match(/rgba?\(([^)]+)\)/)
  if (m) {
    const p = m[1].split(",").map((x) => parseFloat(x))
    if (p.length === 4 && p[3] === 0) return null
    return p.slice(0, 3)
  }
  if (/^#[0-9a-f]{6}$/.test(v)) return hexToRgb(v)
  if (/^#[0-9a-f]{3}$/.test(v)) return hexToRgb("#" + v.slice(1).split("").map((c) => c + c).join(""))
  return null
}
/** The palette colour a browser colour value is closest to (only if it is really close). */
function colorKey(value: string) {
  const rgb = parseColor(value)
  if (!rgb) return null
  let best: string | null = null
  let bestD = 40 * 40 * 3
  for (const c of RICH_COLORS) {
    const [r, g, b] = hexToRgb(c.hex)
    const d = (r - rgb[0]) ** 2 + (g - rgb[1]) ** 2 + (b - rgb[2]) ** 2
    if (d < bestD) { bestD = d; best = c.key }
  }
  return best
}
function fontKey(value: string) {
  const v = value.toLowerCase().replace(/["']/g, "")
  return RICH_FONTS.find((f) => v.split(",")[0].trim() === f.family.toLowerCase())?.key ?? null
}
const isYellowish = (value: string) => {
  const rgb = parseColor(value)
  return !!rgb && rgb[0] > 200 && rgb[1] > 180 && rgb[2] < 170
}

const esc = (s: string) => s.replace(/[&<>]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" })[c]!)

type Ctx = { color: boolean; size: boolean; font: boolean; mark: boolean }

const attr = (s: string) => s.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;")

/** A picture, video or YouTube clip (with its optional caption) as saved HTML. */
function mediaHtml(el: HTMLElement) {
  const media = el.matches("img, video, iframe") ? el : el.querySelector("img, video, iframe")
  if (!media) return ""
  const cap = (el.querySelector("figcaption")?.textContent || "").trim()
  const caption = cap ? `<figcaption>${esc(cap)}</figcaption>` : ""
  const src = media.getAttribute("src") || ""
  if (media.tagName === "IMG") return `<figure class="rich-media"><img src="${attr(src)}" alt="${attr(media.getAttribute("alt") || cap)}">${caption}</figure>`
  if (media.tagName === "VIDEO") return `<figure class="rich-video"><video src="${attr(src)}" controls playsinline preload="metadata"></video>${caption}</figure>`
  const id = youtubeId(src)
  return id ? `<figure class="rich-youtube"><iframe src="${attr(youtubeEmbed(id))}" title="YouTube video" allowfullscreen></iframe>${caption}</figure>` : ""
}

/** Makes a saved picture/video block editable-around: the media can't be typed into, the caption can, and it has a Remove button. */
function prepareFigure(fig: HTMLElement) {
  fig.setAttribute("contenteditable", "false")
  fig.classList.add("rte-figure")
  let cap = fig.querySelector("figcaption")
  if (!cap) { cap = document.createElement("figcaption"); fig.append(cap) }
  cap.setAttribute("contenteditable", "true")
  cap.setAttribute("data-placeholder", "Add a caption (optional)")
  if (!fig.querySelector(".rte-remove")) {
    const btn = document.createElement("button")
    btn.type = "button"
    btn.className = "rte-remove"
    btn.textContent = "Remove"
    btn.setAttribute("aria-label", "Remove this picture or video")
    fig.prepend(btn)
  }
}

/** Turns what the browser built into the small, clean HTML that is saved. */
function serialize(root: HTMLElement) {
  const walk = (node: Node, ctx: Ctx): string => {
    if (node.nodeType === Node.TEXT_NODE) return esc(node.textContent || "").replace(/ /g, "&nbsp;")
    if (node.nodeType !== Node.ELEMENT_NODE) return ""
    const el = node as HTMLElement
    const tag = el.tagName.toLowerCase()
    const kids = (c: Ctx = ctx) => Array.from(el.childNodes).map((n) => walk(n, c)).join("")
    const hasBlockKids = () => Array.from(el.children).some((k) => /^(P|DIV|H[1-6]|UL|OL|BLOCKQUOTE|HR|FIGURE)$/.test(k.tagName))

    // Inline styling: from <font> attributes or style="" (both are what browsers produce).
    const st = el.style
    const classes: string[] = []
    let mark = false
    let next = ctx
    const color = (tag === "font" && el.getAttribute("color")) || st.color
    if (color) {
      const key = colorKey(color)
      if (key && (key !== "default" || ctx.color)) { classes.push(`c-${key}`); next = { ...next, color: key !== "default" } }
    }
    const size = tag === "font" && el.getAttribute("size") ? STEP_SIZE[el.getAttribute("size")!] : KEYWORD_SIZE[st.fontSize] ?? (st.fontSize.endsWith("px") ? RICH_SIZES.find((s) => s === Math.round(parseFloat(st.fontSize))) : undefined)
    if (size && (size !== 16 || ctx.size)) { classes.push(`fs-${size}`); next = { ...next, size: size !== 16 } }
    const face = (tag === "font" && el.getAttribute("face")) || st.fontFamily
    if (face) {
      const key = fontKey(face)
      if (key && (key !== "body" || ctx.font)) { classes.push(`ff-${key}`); next = { ...next, font: key !== "body" } }
    }
    if (st.backgroundColor && isYellowish(st.backgroundColor) && !ctx.mark) { mark = true; next = { ...next, mark: true } }
    let bold = /^(bold|[6-9]00)$/.test(st.fontWeight)
    let italic = st.fontStyle === "italic"
    let strike = /line-through/.test(st.textDecorationLine || st.textDecoration)
    let under = /underline/.test(st.textDecorationLine || st.textDecoration)
    let wavy = (tag === "u" && el.classList.contains("wavy")) || /wavy/.test(st.textDecorationStyle || st.textDecoration)
    if (wavy) under = false
    const align = (st.textAlign || el.getAttribute("align") || (el.classList.contains("al-center") ? "center" : el.classList.contains("al-right") ? "right" : "")).toLowerCase()
    const blockCls = (extra: string[] = []) => { const c = [...extra, align === "center" ? "al-center" : align === "right" ? "al-right" : ""].filter(Boolean); return c.length ? ` class="${c.join(" ")}"` : "" }

    let inner: string
    let wrap = (s: string) => s
    switch (tag) {
      case "br": return "<br>"
      case "button": return ""
      case "figcaption": return ""
      case "figure": case "img": case "video": case "iframe": return mediaHtml(el)
      case "hr": return "<hr>"
      case "b": case "strong": bold = true; inner = kids(next); break
      case "i": case "em": italic = true; inner = kids(next); break
      case "s": case "strike": case "del": strike = true; inner = kids(next); break
      case "u": if (!wavy) under = true; inner = kids(next); break
      case "mark": if (!ctx.mark) { mark = true; next = { ...next, mark: true } } inner = kids(next); break
      case "a": {
        const href = el.getAttribute("href") || ""
        inner = kids(next)
        if (/^(https?:\/\/|mailto:|\/(?!\/))/i.test(href)) wrap = (s) => `<a href="${href.replace(/"/g, "&quot;")}">${s}</a>`
        break
      }
      case "h1": case "h2": return `<h2${blockCls()}>${kids(next)}</h2>`
      case "h3": return `<h3${blockCls()}>${kids(next)}</h3>`
      case "h4": case "h5": case "h6": return `<h4${blockCls()}>${kids(next)}</h4>`
      case "ul": case "ol": return `<${tag}>${Array.from(el.childNodes).map((n) => (n.nodeName === "LI" || n.nodeName === "UL" || n.nodeName === "OL" ? walk(n, next) : (n.textContent || "").trim() ? `<li>${walk(n, next)}</li>` : "")).join("")}</${tag}>`
      case "li": return `<li${blockCls()}>${kids(next)}</li>`
      case "blockquote": return `<blockquote class="indent">${kids(next)}</blockquote>`
      case "p": case "div":
        if (hasBlockKids()) return kids(next)
        return `<p${blockCls(el.classList.contains("note") ? ["note"] : [])}>${kids(next) || "<br>"}</p>`
      default: inner = kids(next)
    }
    let out = inner
    if (classes.length) out = `<span class="${classes.join(" ")}">${out}</span>`
    if (mark) out = `<mark>${out}</mark>`
    if (under) out = `<u>${out}</u>`
    if (wavy) out = `<u class="wavy">${out}</u>`
    if (strike) out = `<s>${out}</s>`
    if (italic) out = `<em>${out}</em>`
    if (bold) out = `<strong>${out}</strong>`
    return wrap(out)
  }
  // Loose text or inline bits at the top level go into paragraphs.
  let html = ""
  let loose = ""
  const flush = () => { if (loose.replace(/<br>|&nbsp;/g, "").trim()) html += `<p>${loose}</p>`; loose = "" }
  for (const n of Array.from(root.childNodes)) {
    const isBlock = n.nodeType === 1 && /^(P|DIV|H[1-6]|UL|OL|BLOCKQUOTE|HR|FIGURE)$/.test((n as Element).tagName)
    if (isBlock) { flush(); html += walk(n, { color: false, size: false, font: false, mark: false }) }
    else loose += walk(n, { color: false, size: false, font: false, mark: false })
  }
  flush()
  // Drop empty paragraphs at the end, and the whole thing if there are no words.
  html = html.replace(/(<p><br><\/p>)+$/, "")
  const words = (root.textContent || "").replace(/ /g, " ").trim()
  return words || /<hr>/.test(html) ? html : ""
}

/** Saved classes back to what the browser's editing commands understand, so they can be changed again. */
function toEditable(html: string) {
  if (typeof document === "undefined") return html
  const box = document.createElement("div")
  box.innerHTML = html
  box.querySelectorAll("span[class]").forEach((span) => {
    const el = span as HTMLElement
    for (const cls of Array.from(el.classList)) {
      const dash = cls.indexOf("-")
      const [kind, value] = [cls.slice(0, dash), cls.slice(dash + 1)]
      if (kind === "c") el.style.color = RICH_COLORS.find((c) => c.key === value)?.hex ?? ""
      if (kind === "fs") el.style.fontSize = Object.entries(KEYWORD_SIZE).find(([, px]) => String(px) === value)?.[0] ?? ""
      if (kind === "ff") el.style.fontFamily = RICH_FONTS.find((f) => f.key === value)?.family ?? ""
    }
    el.removeAttribute("class")
  })
  box.querySelectorAll("mark").forEach((m) => {
    const span = document.createElement("span")
    span.style.backgroundColor = "#ffe27a"
    span.append(...Array.from(m.childNodes))
    m.replaceWith(span)
  })
  box.querySelectorAll("blockquote").forEach((b) => b.removeAttribute("class"))
  box.querySelectorAll(".al-center, .al-right").forEach((b) => {
    const el = b as HTMLElement
    el.style.textAlign = el.classList.contains("al-center") ? "center" : "right"
    el.classList.remove("al-center", "al-right")
    if (!el.classList.length) el.removeAttribute("class")
  })
  box.querySelectorAll("figure").forEach((f) => prepareFigure(f as HTMLElement))
  return box.innerHTML
}

type State = { block: string; align: string; wavy: boolean; bold: boolean; italic: boolean; strike: boolean; under: boolean; ul: boolean; ol: boolean; color: string; size: number; font: string; mark: boolean }
const EMPTY: State = { block: "p", align: "left", wavy: false, bold: false, italic: false, strike: false, under: false, ul: false, ol: false, color: "default", size: 16, font: "body", mark: false }

function Ico({ d, size = 22 }: { d: React.ReactNode; size?: number }) {
  return <svg viewBox="0 0 24 24" width={size} height={size} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{d}</svg>
}
const I = {
  undo: <Ico d={<path d="M9 14 4 9l5-5M4 9h10.5a5.5 5.5 0 0 1 0 11H11" />} />,
  redo: <Ico d={<path d="m15 14 5-5-5-5M20 9H9.5a5.5 5.5 0 0 0 0 11H13" />} />,
  bold: <Ico d={<path d="M7 5h6a3.5 3.5 0 0 1 0 7H7zm0 7h7a3.5 3.5 0 0 1 0 7H7z" />} />,
  italic: <Ico d={<path d="M14 5h-4M14 19h-4M14 5l-4 14" transform="translate(1 0)" />} />,
  strike: <Ico d={<path d="M4 12h16M16.5 7.5C16 6 14.4 5 12 5 9.2 5 7.5 6.4 7.5 8.2c0 1.2.6 2.1 2 2.8M8 16.2C8.6 18 10.2 19 12.4 19c2.8 0 4.6-1.4 4.6-3.4 0-.6-.1-1.1-.4-1.6" />} />,
  under: <Ico d={<><path d="m8 15 4-10 4 10M9.4 11.5h5.2" /><path d="M5 19.5h14" stroke="#3157c9" strokeWidth="1.6" /></>} />,
  mark: <svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="4" fill="#f7d54a" /><path d="m8 17 4-10 4 10M9.4 13.5h5.2" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" /></svg>,
  wavy: <Ico d={<><path d="m8 15 4-10 4 10M9.4 11.5h5.2" /><path d="M5 19.5c1.2-1.4 2.3-1.4 3.5 0s2.3 1.4 3.5 0 2.3-1.4 3.5 0 2.3 1.4 3.5 0" stroke="#1f8a47" strokeWidth="1.4" /></>} />,
  center: <Ico d={<path d="M5 6h14M8 10h8M5 14h14M8 18h8" />} />,
  right: <Ico d={<path d="M5 6h14M10 10h9M5 14h14M10 18h9" />} />,
  link: <Ico d={<path d="M10 14a4 4 0 0 0 5.66 0l3-3a4 4 0 0 0-5.66-5.66l-1 1M14 10a4 4 0 0 0-5.66 0l-3 3a4 4 0 0 0 5.66 5.66l1-1" />} />,
  ul: <Ico d={<><path d="M9 6h11M9 12h11M9 18h11" /><circle cx="4.5" cy="6" r="1" fill="currentColor" /><circle cx="4.5" cy="12" r="1" fill="currentColor" /><circle cx="4.5" cy="18" r="1" fill="currentColor" /></>} />,
  ol: <Ico d={<><path d="M10 6h10M10 12h10M10 18h10" /><path d="M4 4.5 5 4v4M4 10.5c.3-.6 1.7-.8 1.9 0 .2.9-1.9 1.8-1.9 3h2M4 16h2l-1 1.3c.8 0 1.3.4 1.2 1-.1.9-1.6 1-2.2.4" strokeWidth="1.3" /></>} />,
  indent: <Ico d={<path d="M4 5h16M11 10h9M11 14h9M4 19h16M4 9.5 7 12l-3 2.5" />} />,
  outdent: <Ico d={<path d="M4 5h16M11 10h9M11 14h9M4 19h16M7 9.5 4 12l3 2.5" />} />,
  divider: <Ico d={<path d="M3 12h18M3 7h3M18 7h3M3 17h3M18 17h3" />} />,
  quote: <Ico d={<path d="M7 7h4v4c0 3-1.5 5-4 6M14 7h4v4c0 3-1.5 5-4 6" />} />,
  clear: <Ico d={<path d="M6 5h11M11.5 5 8 19M14 14l5 5M19 14l-5 5" />} />,
  check: <Ico d={<path d="m5 12.5 4.5 4.5L19 7.5" />} />,
}

const keepFocus = (e: React.SyntheticEvent) => e.preventDefault()
function Btn({ on, label, onClick, children }: { on?: boolean; label: string; onClick: () => void; children: React.ReactNode }) {
  return <button type="button" className="rte-btn" data-on={on ? "true" : undefined} aria-label={label} aria-pressed={on === undefined ? undefined : on} title={label} onMouseDown={keepFocus} onClick={onClick}>{children}</button>
}

/**
 * The editor. `name` is the form field it fills; `initial` is clean HTML (see renderRich).
 * `compact` gives a shorter box for descriptions.
 */
export function RichEditor({ name, initial, placeholder = "Start writing…", compact = false, label, meta, media = false }: { name: string; initial: string; placeholder?: string; compact?: boolean; label?: string; meta?: string; media?: boolean }) {
  const box = useRef<HTMLDivElement>(null)
  const range = useRef<Range | null>(null)
  const [value, setValue] = useState(initial)
  const [state, setState] = useState<State>(EMPTY)
  const [sheet, setSheet] = useState(false)
  const [pop, setPop] = useState<"" | "color" | "size" | "font">("")
  const [words, setWords] = useState(0)
  const [empty, setEmpty] = useState(!initial)
  const [lift, setLift] = useState(0)
  const [addOpen, setAddOpen] = useState(false)
  const [upload, setUpload] = useState<{ text: string; error?: boolean } | null>(null)
  const photoInput = useRef<HTMLInputElement>(null)
  const videoInput = useRef<HTMLInputElement>(null)

  const sync = useCallback(() => {
    const el = box.current
    if (!el) return
    const html = serialize(el)
    setValue(html)
    const text = (el.textContent || "").trim()
    setEmpty(!text && !el.querySelector("hr, li, figure"))
    setWords(text ? text.split(/\s+/).length : 0)
  }, [])

  useEffect(() => {
    const el = box.current
    if (!el) return
    el.innerHTML = toEditable(initial)
    try { document.execCommand("defaultParagraphSeparator", false, "p") } catch {}
    sync()
  }, [initial, sync])

  // Remember where the cursor was, and show which styles are on there.
  useEffect(() => {
    const onSel = () => {
      const sel = document.getSelection()
      const el = box.current
      if (!sel || !sel.rangeCount || !el || !el.contains(sel.anchorNode)) return
      range.current = sel.getRangeAt(0).cloneRange()
      const q = (c: string) => { try { return document.queryCommandState(c) } catch { return false } }
      const v = (c: string) => { try { return String(document.queryCommandValue(c) || "") } catch { return "" } }
      const block = v("formatBlock").toLowerCase() || "p"
      let node: Node | null = sel.anchorNode
      let markOn = false
      while (node && node !== el) {
        if (node.nodeType === 1 && isYellowish((node as HTMLElement).style.backgroundColor)) { markOn = true; break }
        node = node.parentNode
      }
      const blockEl = (sel.anchorNode?.nodeType === 1 ? (sel.anchorNode as Element) : sel.anchorNode?.parentElement)?.closest("p, h1, h2, h3, h4, li, div")
      const isNote = !!blockEl && el.contains(blockEl) && blockEl.classList.contains("note")
      const wavyOn = !!(sel.anchorNode?.nodeType === 1 ? (sel.anchorNode as Element) : sel.anchorNode?.parentElement)?.closest("u.wavy")
      setState({
        block: isNote ? "note" : ["h2", "h3", "h4"].includes(block) ? block : block === "h1" ? "h2" : "p",
        align: q("justifyCenter") ? "center" : q("justifyRight") ? "right" : "left",
        wavy: wavyOn,
        bold: q("bold"), italic: q("italic"), strike: q("strikeThrough"), under: q("underline"),
        ul: q("insertUnorderedList"), ol: q("insertOrderedList"),
        color: colorKey(v("foreColor")) ?? "default",
        size: STEP_SIZE[v("fontSize")] ?? 16,
        font: fontKey(v("fontName")) ?? "body",
        mark: markOn,
      })
    }
    document.addEventListener("selectionchange", onSel)
    return () => document.removeEventListener("selectionchange", onSel)
  }, [])

  // Phones: keep the bottom sheet above the on-screen keyboard.
  useEffect(() => {
    if (!sheet || !window.visualViewport) return
    const vv = window.visualViewport
    const place = () => setLift(Math.max(0, window.innerHeight - vv.height - vv.offsetTop))
    place()
    vv.addEventListener("resize", place)
    vv.addEventListener("scroll", place)
    return () => { vv.removeEventListener("resize", place); vv.removeEventListener("scroll", place) }
  }, [sheet])

  const restore = () => {
    const el = box.current
    if (!el) return
    const sel = document.getSelection()
    if (document.activeElement !== el) el.focus({ preventScroll: true })
    if (sel && range.current && el.contains(range.current.startContainer)) { sel.removeAllRanges(); sel.addRange(range.current) }
    else if (sel && !el.contains(sel.anchorNode)) {
      const r = document.createRange(); r.selectNodeContents(el); r.collapse(false); sel.removeAllRanges(); sel.addRange(r)
    }
  }
  const run = (cmd: string, arg?: string, css = false) => {
    restore()
    try {
      document.execCommand("styleWithCSS", false, String(css))
      document.execCommand(cmd, false, arg)
    } finally {
      try { document.execCommand("styleWithCSS", false, "false") } catch {}
    }
    sync()
    document.dispatchEvent(new Event("selectionchange"))
  }
  const keep = (e: React.SyntheticEvent) => e.preventDefault() // tools don't take the cursor away from the text

  /** The paragraphs the selection touches. */
  const blocksInSelection = () => {
    const el = box.current
    const sel = document.getSelection()
    if (!el || !sel || !sel.rangeCount) return [] as HTMLElement[]
    const rng = sel.getRangeAt(0)
    return Array.from(el.querySelectorAll<HTMLElement>("p, h2, h3, h4, li")).filter((b) => rng.intersectsNode(b))
  }
  const setBlock = (tag: Block) => {
    run("formatBlock", tag === "note" ? "<p>" : `<${tag}>`)
    for (const b of blocksInSelection()) {
      if (b.tagName !== "P") continue
      if (tag === "note") b.classList.add("note")
      else { b.classList.remove("note"); if (!b.classList.length) b.removeAttribute("class") }
    }
    sync()
    document.dispatchEvent(new Event("selectionchange"))
  }
  const toggleWavy = () => {
    restore()
    const sel = document.getSelection()
    const el = box.current
    if (!sel || !sel.rangeCount || !el) return
    const at = (sel.anchorNode?.nodeType === 1 ? (sel.anchorNode as Element) : sel.anchorNode?.parentElement)?.closest("u.wavy")
    if (at && el.contains(at)) { at.replaceWith(...Array.from(at.childNodes)); sync(); document.dispatchEvent(new Event("selectionchange")); return }
    if (sel.isCollapsed) return
    const holder = document.createElement("div")
    holder.append(sel.getRangeAt(0).cloneContents())
    holder.querySelectorAll("p, h2, h3, h4, li, div").forEach((b) => b.after(document.createElement("br")))
    holder.querySelectorAll("p, h2, h3, h4, li, div, ul, ol").forEach((b) => b.replaceWith(...Array.from(b.childNodes)))
    document.execCommand("insertHTML", false, `<u class="wavy">${holder.innerHTML.replace(/(<br>)+$/, "")}</u>`)
    sync()
  }
  const toggleMark = () => run("hiliteColor", state.mark ? "transparent" : "#ffe27a", true)
  const addLink = () => {
    restore()
    const sel = document.getSelection()
    if (!sel || sel.isCollapsed) { window.alert("Select the words you want to link first."); return }
    const url = window.prompt("Link address (https://… or a page like /menu)", "https://")
    if (url === null) return
    if (!url.trim() || url.trim() === "https://") return run("unlink")
    if (!/^(https?:\/\/|mailto:|\/(?!\/))/i.test(url.trim())) { window.alert("Use a link that starts with https:// or /"); return }
    run("createLink", url.trim())
  }
  const onPaste = (e: React.ClipboardEvent) => {
    // Paste words only (formatting from other sites is dropped), keeping line breaks as paragraphs.
    e.preventDefault()
    const text = e.clipboardData.getData("text/plain")
    const html = text.split(/\r?\n/).map((l) => esc(l) || "<br>").join("</p><p>")
    document.execCommand("insertHTML", false, text.includes("\n") ? `<p>${html}</p>` : esc(text))
    sync()
  }
  const onKey = (e: React.KeyboardEvent) => {
    const mod = e.metaKey || e.ctrlKey
    if (!mod) return
    const k = e.key.toLowerCase()
    if (k === "b") { e.preventDefault(); run("bold") }
    else if (k === "i") { e.preventDefault(); run("italic") }
    else if (k === "u") { e.preventDefault(); run("underline") }
    else if (k === "k") { e.preventDefault(); addLink() }
  }

  /** Puts a picture/video block after the paragraph the cursor is in (or in place of it, if it is empty). */
  const insertFigure = (html: string) => {
    const el = box.current
    if (!el) return
    const holder = document.createElement("div")
    holder.innerHTML = html
    const fig = holder.firstElementChild as HTMLElement
    prepareFigure(fig)
    let at: Node | null = range.current && el.contains(range.current.startContainer) ? range.current.startContainer : null
    while (at && at.parentNode !== el) at = at.parentNode
    const after = document.createElement("p")
    after.innerHTML = "<br>"
    if (at && at.nodeType === 1 && !(at.textContent || "").trim() && (at as Element).matches("p, div, h2, h3, h4")) (at as Element).replaceWith(fig)
    else if (at) (at as Element).after(fig)
    else el.append(fig)
    fig.after(after)
    const r = document.createRange(); r.setStart(after, 0); r.collapse(true)
    const sel = document.getSelection(); sel?.removeAllRanges(); sel?.addRange(r)
    range.current = r.cloneRange()
    el.focus({ preventScroll: true })
    fig.scrollIntoView({ block: "nearest" })
    sync()
  }

  async function addPhoto(file?: File) {
    if (!file) return
    setUpload({ text: "Uploading picture…" })
    try {
      const blob = await shrink(file, 1800)
      const res = await fetch("/api/upload?folder=blog", { method: "POST", headers: { "Content-Type": "image/jpeg" }, body: blob })
      const data = await res.json().catch(() => ({}))
      if (!res.ok || !data.url) throw new Error(data.error || "Upload failed. Please try again.")
      insertFigure(`<figure class="rich-media"><img src="${attr(data.url)}" alt=""></figure>`)
      setUpload(null)
    } catch (e) {
      setUpload({ text: (e as Error).message, error: true })
    } finally {
      if (photoInput.current) photoInput.current.value = ""
    }
  }

  async function addVideo(file?: File) {
    if (!file) return
    const type = file.type || (/\.mov$/i.test(file.name) ? "video/quicktime" : /\.webm$/i.test(file.name) ? "video/webm" : "video/mp4")
    setUpload({ text: "Preparing video…" })
    try {
      const res = await fetch("/api/upload/video", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ type, size: file.size }) })
      const plan = await res.json().catch(() => ({}))
      if (!res.ok || !plan.uploadUrl) throw new Error(plan.error || "Could not start the upload.")
      await new Promise<void>((resolve, reject) => {
        const xhr = new XMLHttpRequest()
        xhr.open("PUT", plan.uploadUrl)
        xhr.upload.onprogress = (e) => { if (e.lengthComputable) setUpload({ text: `Uploading video… ${Math.round((e.loaded / e.total) * 100)}%` }) }
        xhr.onload = () => (xhr.status >= 200 && xhr.status < 300 ? resolve() : reject(new Error(`Video upload failed (${xhr.status}). Please try again.`)))
        xhr.onerror = () => reject(new Error("Video upload failed. Check your connection and try again."))
        if (plan.uploadUrl.startsWith("/")) { xhr.setRequestHeader("Content-Type", type); xhr.send(file) }
        else {
          // Supabase signed upload link: same form the official client sends.
          const form = new FormData()
          form.append("cacheControl", "31536000")
          form.append("", new File([file], file.name, { type }))
          xhr.setRequestHeader("x-upsert", "false")
          xhr.send(form)
        }
      })
      insertFigure(`<figure class="rich-video"><video src="${attr(plan.url)}" controls playsinline preload="metadata"></video></figure>`)
      setUpload(null)
    } catch (e) {
      setUpload({ text: (e as Error).message, error: true })
    } finally {
      if (videoInput.current) videoInput.current.value = ""
    }
  }

  const addYoutube = () => {
    const link = window.prompt("Paste a YouTube link")
    if (!link) return
    const id = youtubeId(link)
    if (!id) { window.alert("That doesn’t look like a YouTube link. Copy it from the Share button on YouTube."); return }
    insertFigure(`<figure class="rich-youtube"><iframe src="${attr(youtubeEmbed(id))}" title="YouTube video" allowfullscreen></iframe></figure>`)
  }

  const fontLabel = RICH_FONTS.find((f) => f.key === state.font)?.label ?? "System font"
  const colorHex = RICH_COLORS.find((c) => c.key === state.color)?.hex ?? RICH_COLORS[0].hex

  const tools = (
    <>
      <div className="rte-styles" role="group" aria-label="Text style">
        {BLOCKS.map((b) => (
          <button key={b.tag} type="button" className={`rte-style rte-${b.tag}`} data-on={state.block === b.tag ? "true" : undefined} aria-pressed={state.block === b.tag} onMouseDown={keep} onClick={() => setBlock(b.tag)}>{b.label}</button>
        ))}
      </div>
      <div className="rte-row" role="group" aria-label="Emphasis">
        <Btn label="Bold" on={state.bold} onClick={() => run("bold")}>{I.bold}</Btn>
        <Btn label="Italic" on={state.italic} onClick={() => run("italic")}>{I.italic}</Btn>
        <Btn label="Strikethrough" on={state.strike} onClick={() => run("strikeThrough")}>{I.strike}</Btn>
        <Btn label="Highlight" on={state.mark} onClick={toggleMark}>{I.mark}</Btn>
        <Btn label="Underline" on={state.under} onClick={() => run("underline")}>{I.under}</Btn>
        <Btn label="Wavy underline" on={state.wavy} onClick={toggleWavy}>{I.wavy}</Btn>
      </div>
      <div className="rte-row" role="group" aria-label="Lists and indents">
        <Btn label="Bulleted list" on={state.ul} onClick={() => run("insertUnorderedList")}>{I.ul}</Btn>
        <Btn label="Numbered list" on={state.ol} onClick={() => run("insertOrderedList")}>{I.ol}</Btn>
        <Btn label="Indent" onClick={() => run("indent")}>{I.indent}</Btn>
        <Btn label="Outdent" onClick={() => run("outdent")}>{I.outdent}</Btn>
        <Btn label="Centre" on={state.align === "center"} onClick={() => run(state.align === "center" ? "justifyLeft" : "justifyCenter")}>{I.center}</Btn>
        <Btn label="Align right" on={state.align === "right"} onClick={() => run(state.align === "right" ? "justifyLeft" : "justifyRight")}>{I.right}</Btn>
      </div>
      <div className="rte-row rte-row-last">
        <Btn label="Divider line" onClick={() => run("insertHorizontalRule")}>{I.divider}</Btn>
        <div className="rte-pop-wrap">
          <button type="button" className="rte-btn rte-font" aria-haspopup="listbox" aria-expanded={pop === "font"} onMouseDown={keep} onClick={() => setPop(pop === "font" ? "" : "font")}>{fontLabel}</button>
          {pop === "font" ? (
            <div className="rte-pop" role="listbox" aria-label="Font">
              {RICH_FONTS.map((f) => (
                <button key={f.key} type="button" role="option" aria-selected={state.font === f.key} onMouseDown={keep} onClick={() => { setPop(""); run("fontName", f.family) }} style={{ fontFamily: f.key === "body" ? "var(--font-body)" : f.key === "head" ? "var(--font-head)" : f.family }}>
                  <span>{f.label}</span>{state.font === f.key ? I.check : null}
                </button>
              ))}
            </div>
          ) : null}
        </div>
        <div className="rte-pop-wrap">
          <button type="button" className="rte-btn rte-size" aria-label={`Text size ${state.size}`} aria-haspopup="listbox" aria-expanded={pop === "size"} onMouseDown={keep} onClick={() => setPop(pop === "size" ? "" : "size")}>{state.size}</button>
          {pop === "size" ? (
            <div className="rte-pop" role="listbox" aria-label="Text size">
              {RICH_SIZES.map((s) => (
                <button key={s} type="button" role="option" aria-selected={state.size === s} onMouseDown={keep} onClick={() => { setPop(""); run("fontSize", String(SIZE_STEP(s))) }}>
                  <span>{s}{s === 16 ? " · normal" : ""}</span>{state.size === s ? I.check : null}
                </button>
              ))}
            </div>
          ) : null}
        </div>
        <div className="rte-pop-wrap">
          <button type="button" className="rte-btn rte-color" aria-label="Text colour" aria-haspopup="listbox" aria-expanded={pop === "color"} onMouseDown={keep} onClick={() => setPop(pop === "color" ? "" : "color")}>
            <span className="rte-ring"><span style={{ background: colorHex }} /></span>
          </button>
          {pop === "color" ? (
            <div className="rte-pop rte-pop-end" role="listbox" aria-label="Text colour">
              {RICH_COLORS.map((c) => (
                <button key={c.key} type="button" role="option" aria-selected={state.color === c.key} onMouseDown={keep} onClick={() => { setPop(""); run("foreColor", c.hex) }}>
                  <span className="rte-dot" style={{ background: c.hex }} /><span>{c.label}</span>{state.color === c.key ? I.check : null}
                </button>
              ))}
            </div>
          ) : null}
        </div>
      </div>
    </>
  )

  return (
    <div className="rte" data-compact={compact ? "true" : undefined}>
      <input type="hidden" name={name} value={value} />
      <div className="rte-bar">
        <button type="button" className="rte-btn rte-round" aria-label="Undo" title="Undo" onMouseDown={keep} onClick={() => run("undo")}>{I.undo}</button>
        <button type="button" className="rte-btn rte-round" aria-label="Redo" title="Redo" onMouseDown={keep} onClick={() => run("redo")}>{I.redo}</button>
        <span className="rte-meta">{meta ? `${meta} | ` : ""}{words} word{words === 1 ? "" : "s"}</span>
        {media ? (
          <div className="rte-pop-wrap">
            <button type="button" className="rte-add" aria-haspopup="menu" aria-expanded={addOpen} onMouseDown={keep} onClick={() => { setAddOpen(!addOpen); setPop("") }}>
              <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14" /></svg><span>Add</span>
            </button>
            {addOpen ? (
              <div className="rte-pop rte-pop-end rte-pop-down" role="menu" aria-label="Add to the post">
                <button type="button" role="menuitem" onMouseDown={keep} onClick={() => { setAddOpen(false); photoInput.current?.click() }}><span>Picture</span><small>From your phone or computer</small></button>
                <button type="button" role="menuitem" onMouseDown={keep} onClick={() => { setAddOpen(false); videoInput.current?.click() }}><span>Video</span><small>MP4 or MOV, up to 50 MB</small></button>
                <button type="button" role="menuitem" onMouseDown={keep} onClick={() => { setAddOpen(false); addYoutube() }}><span>YouTube video</span><small>Paste a link</small></button>
              </div>
            ) : null}
            <input ref={photoInput} type="file" accept="image/*" hidden onChange={(e) => addPhoto(e.target.files?.[0])} />
            <input ref={videoInput} type="file" accept="video/mp4,video/webm,video/quicktime,.mov,.mp4" hidden onChange={(e) => addVideo(e.target.files?.[0])} />
          </div>
        ) : null}
        <button type="button" className="rte-aa" aria-expanded={sheet} onMouseDown={keep} onClick={() => { setSheet(!sheet); setPop("") }}>Aa<span> Format</span></button>
      </div>
      {upload ? <p className={upload.error ? "rte-upload rte-upload-error" : "rte-upload"} role={upload.error ? "alert" : "status"}>{upload.text}{upload.error ? <button type="button" onClick={() => setUpload(null)}>OK</button> : null}</p> : null}
      <div className="rte-tools rte-desktop">{tools}</div>
      <div
        ref={box}
        className="rte-text o-rich"
        contentEditable
        suppressContentEditableWarning
        role="textbox"
        aria-multiline="true"
        aria-label={label ?? placeholder}
        data-empty={empty ? "true" : undefined}
        data-placeholder={placeholder}
        onFocus={() => {
          // An empty box starts with a paragraph, so the first line can be styled like any other.
          const el = box.current
          if (!el || (el.textContent || "").trim() || el.querySelector("hr, li, p, h2, h3, h4")) return
          el.innerHTML = "<p><br></p>"
          const r = document.createRange(); r.setStart(el.firstChild!, 0); r.collapse(true)
          const sel = document.getSelection(); sel?.removeAllRanges(); sel?.addRange(r)
        }}
        onInput={sync}
        onBlur={sync}
        onPaste={onPaste}
        onKeyDown={onKey}
        onClick={(e) => {
          setPop(""); setAddOpen(false)
          const rm = (e.target as Element).closest?.(".rte-remove")
          if (rm) { rm.closest("figure")?.remove(); sync() }
        }}
      />
      {sheet ? (
        <div className="rte-sheet" role="dialog" aria-label="Format" style={{ bottom: lift }}>
          <div className="rte-sheet-head">
            <button type="button" className="rte-close" onMouseDown={keep} onClick={() => { setSheet(false); setPop("") }}>Close</button>
            <strong>Format</strong>
            <span />
          </div>
          {tools}
        </div>
      ) : null}
    </div>
  )
}
