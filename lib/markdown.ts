import { Marked } from "marked"

// Blog posts are written in Markdown by the admin. Raw HTML in a post is shown as text, never run,
// and links that are not http(s)/mailto are dropped.
const marked = new Marked({
  gfm: true,
  breaks: true,
  renderer: {
    html({ text }) {
      return text.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!)
    },
    link({ href, text }) {
      if (!/^(https?:|mailto:|\/)/i.test(href)) return text
      const external = /^https?:/i.test(href)
      return `<a href="${href.replace(/"/g, "&quot;")}"${external ? ' target="_blank" rel="noopener noreferrer"' : ""}>${text}</a>`
    },
    image({ href, text }) {
      if (!/^https?:|^\//i.test(href)) return ""
      return `<img src="${href.replace(/"/g, "&quot;")}" alt="${text.replace(/"/g, "&quot;")}" loading="lazy" />`
    },
  },
})

export function renderMarkdown(text: string) {
  return marked.parse(String(text || ""), { async: false }) as string
}

export function slugify(text: string) {
  return String(text).toLowerCase().normalize("NFKD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 80) || "post"
}

/** Minutes to read, at about 220 words a minute. */
export const readingMinutes = (text: string) => Math.max(1, Math.round(String(text).split(/\s+/).filter(Boolean).length / 220))
