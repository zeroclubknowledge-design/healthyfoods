import { cache } from "react"
import { sql } from "./db"

export type Settings = {
  shop_name: string; tagline: string; phone: string; whatsapp: string; email: string; address: string
  instagram: string; tiktok: string; facebook: string; youtube_channel: string
  founder_name: string; founder_title: string; founder_bio: string; founder_photo_url: string
  timezone: string; currency: string; locale: string
  delivery_enabled: boolean; delivery_fee: number; delivery_areas: string
  pickup_enabled: boolean; pickup_note: string
  bank_name: string; account_name: string; account_number: string; payment_note: string
}

/** Shop settings, read once per request. */
export const getSettings = cache(async (): Promise<Settings> => {
  const rows = await sql<Settings[]>`SELECT * FROM settings WHERE id = 1`
  return rows[0]
})

/** wa.me link for a Nigerian or international number, or null. */
export function whatsappLink(number: string, text?: string) {
  let digits = String(number || "").replace(/\D/g, "")
  if (!digits) return null
  if (digits.startsWith("0") && digits.length === 11) digits = `234${digits.slice(1)}`
  return `https://wa.me/${digits}${text ? `?text=${encodeURIComponent(text)}` : ""}`
}

/** The founder's social links that are filled in, as full URLs. */
export function socialLinks(s: Pick<Settings, "youtube_channel" | "instagram" | "tiktok" | "facebook">) {
  const handle = (v: string, base: string) => (v.startsWith("http") ? v : `${base}${v.replace(/^@/, "")}`)
  return [
    { label: "YouTube", href: s.youtube_channel },
    { label: "Instagram", href: s.instagram && handle(s.instagram, "https://instagram.com/") },
    { label: "TikTok", href: s.tiktok && handle(s.tiktok, "https://tiktok.com/@") },
    { label: "Facebook", href: s.facebook },
  ].filter((x): x is { label: string; href: string } => Boolean(x.href))
}
