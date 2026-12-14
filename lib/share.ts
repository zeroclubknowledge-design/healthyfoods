import type { Metadata } from "next"

/** What a shared link shows (WhatsApp, Facebook, X, iMessage…): the Healthy Foods name and logo card. */

const host = process.env.NEXT_PUBLIC_SITE_URL || process.env.VERCEL_PROJECT_PRODUCTION_URL || process.env.VERCEL_URL
/** The site's public address, so share pictures get a full link. */
export const SITE_URL = new URL(host ? (host.startsWith("http") ? host : `https://${host}`) : "http://localhost:3000")

export const SITE_NAME = "Healthy Foods"
export const SHARE_TITLE = "Healthy Foods — fresh meals every Saturday"
export const SHARE_DESCRIPTION = "Book fresh, home-cooked meals Monday to Friday. Chef Beauty cooks them on Saturday and we bring them to you."

/** The branded card: the Healthy Foods logo on the site's cream, 1200 × 630 (the size every app expects). */
export const SHARE_CARD = { url: "/brand/share-card.png", width: 1200, height: 630, alt: "Healthy Foods: fresh meals cooked every Saturday by Chef Beauty" }

/**
 * Share tags for one page. Pass a photo for meals, posts and videos; without one the logo card is used.
 * (Next replaces the whole openGraph block per page, so the site name is repeated here every time.)
 */
export function share({ title, description, image, path }: { title?: string; description?: string; image?: string | null; path?: string }): Pick<Metadata, "openGraph" | "twitter"> {
  const t = title ? `${title} · ${SITE_NAME}` : SHARE_TITLE
  const d = description || SHARE_DESCRIPTION
  const images = image ? [{ url: image, alt: title || SITE_NAME }] : [SHARE_CARD]
  return {
    openGraph: { type: "website", siteName: SITE_NAME, locale: "en_NG", title: t, description: d, images, ...(path ? { url: path } : {}) },
    twitter: { card: "summary_large_image", title: t, description: d, images: images.map((i) => i.url) },
  }
}
