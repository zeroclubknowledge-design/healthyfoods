"use client"
import Link from "next/link"
import { usePathname } from "next/navigation"

const NAV = [
  { href: "/admin", label: "Overview", i: "🏠" },
  { href: "/admin/bookings", label: "Bookings", i: "🧾" },
  { href: "/admin/weeks", label: "Saturday menus", i: "📅" },
  { href: "/admin/meals", label: "Meals", i: "🍲" },
  { href: "/admin/blog", label: "Blog", i: "✍️" },
  { href: "/admin/videos", label: "Videos", i: "🎬" },
  { href: "/admin/settings", label: "Settings", i: "⚙️" },
]

export function AdminNav() {
  const path = usePathname()
  return (
    <nav className="adm-nav" aria-label="Admin">
      {NAV.map((n) => {
        const active = n.href === "/admin" ? path === "/admin" : path.startsWith(n.href)
        return <Link key={n.href} href={n.href} aria-current={active ? "page" : undefined}><span className="i" aria-hidden>{n.i}</span>{n.label}</Link>
      })}
    </nav>
  )
}
