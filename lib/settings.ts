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
