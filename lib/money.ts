/** Prices are stored in minor units (kobo for NGN). */
export function formatMoney(minor: number, currency = "NGN", locale = "en-NG") {
  const digits = currency === "JPY" ? 0 : 2
  const major = minor / 10 ** digits
  return new Intl.NumberFormat(locale, { style: "currency", currency, minimumFractionDigits: Number.isInteger(major) ? 0 : digits, maximumFractionDigits: digits }).format(major)
}

/** "4,500" or "4500.50" typed by the admin → minor units. Null when unreadable. */
export function parseMoney(text: string, currency = "NGN") {
  const value = Number(String(text).replace(/[^\d.]/g, ""))
  if (!/\d/.test(String(text)) || !Number.isFinite(value) || value < 0) return null
  return Math.round(value * 10 ** (currency === "JPY" ? 0 : 2))
}

export const toMajor = (minor: number, currency = "NGN") => minor / 10 ** (currency === "JPY" ? 0 : 2)
