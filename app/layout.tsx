import type { Metadata, Viewport } from "next"
import { Lexend, Montserrat } from "next/font/google"
import "./globals.css"

// Body text: Montserrat. Headings: Lexend, the closest match to the lettering in the Healthy Foods logo. Both are variable fonts (one file each).
const body = Montserrat({ subsets: ["latin"], variable: "--font-body", display: "swap" })
const head = Lexend({ subsets: ["latin"], variable: "--font-head", display: "swap" })

export const metadata: Metadata = {
  title: { default: "Healthy Foods — fresh meals every Saturday", template: "%s · Healthy Foods" },
  description: "Book fresh, home-cooked meals Monday to Friday. Chef Beauty cooks them on Saturday and we bring them to you.",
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
