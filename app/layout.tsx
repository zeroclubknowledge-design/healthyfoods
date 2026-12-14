import type { Metadata, Viewport } from "next"
import { Lexend, Montserrat } from "next/font/google"
import "./globals.css"
import { share, SHARE_DESCRIPTION, SHARE_TITLE, SITE_NAME, SITE_URL } from "@/lib/share"

// Body text: Montserrat. Headings: Lexend, the closest match to the lettering in the Healthy Foods logo. Both are variable fonts (one file each).
const body = Montserrat({ subsets: ["latin"], variable: "--font-body", display: "swap" })
const head = Lexend({ subsets: ["latin"], variable: "--font-head", display: "swap" })

export const metadata: Metadata = {
  metadataBase: SITE_URL,
  applicationName: SITE_NAME,
  title: { default: SHARE_TITLE, template: "%s · Healthy Foods" },
  description: SHARE_DESCRIPTION,
  // Shared links show the Healthy Foods logo card (pages with their own photo swap it in).
  ...share({}),
  icons: { icon: "/brand/healthy-foods-icon.png", apple: "/brand/apple-icon.png" },
}

export const viewport: Viewport = { themeColor: "#f7f8f4", width: "device-width", initialScale: 1, viewportFit: "cover" }

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${body.variable} ${head.variable}`}>
      <body>{children}</body>
    </html>
  )
}
