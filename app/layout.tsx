import type { Metadata, Viewport } from "next"
import { Outfit } from "next/font/google"
import "./globals.css"

const outfit = Outfit({ subsets: ["latin"], variable: "--font-outfit", display: "swap", weight: ["200", "300", "400", "500", "600", "700", "800"] })

export const metadata: Metadata = {
  title: { default: "Healthy Foods — fresh meals every Saturday", template: "%s · Healthy Foods" },
  description: "Book fresh, home-cooked meals Monday to Friday. Chef Beauty cooks them on Saturday and we bring them to you.",
  icons: { icon: "/brand/healthy-foods-icon.png", apple: "/brand/apple-icon.png" },
}

export const viewport: Viewport = { themeColor: "#f7f8f4", width: "device-width", initialScale: 1, viewportFit: "cover" }

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={outfit.variable}>
      <body>{children}</body>
    </html>
  )
}
