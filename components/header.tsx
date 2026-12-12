"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { useEffect, useState } from "react"
import { CartButton } from "./cart"

const NAV = [
  { href: "/menu", label: "Menu" },
  { href: "/watch", label: "Watch" },
  { href: "/blog", label: "Blog" },
  { href: "/track", label: "Track order" },
]

export function Header({ badge }: { badge: { phase: string; text: string } | null }) {
  const path = usePathname()
  const [open, setOpen] = useState(false)
  useEffect(() => setOpen(false), [path])
  const current = (href: string) => (path === href || path.startsWith(`${href}/`) ? "page" : undefined)

  return (
    <header className="hdr">
      <div className="shell">
        <Link href="/" className="brand" aria-label="Healthy Foods, home">
          <img src="/brand/healthy-foods-logo.png" alt="Healthy Foods" width={120} height={40} />
        </Link>
        <nav className="nav" aria-label="Main">
          {NAV.map((n) => <Link key={n.href} href={n.href} aria-current={current(n.href)}>{n.label}</Link>)}
        </nav>
        <div className="hdr-end">
          {badge && <Link href="/menu" className="badge" data-phase={badge.phase}><i />{badge.text}</Link>}
          <CartButton />
          <button type="button" className="menu-toggle" aria-label="Menu" aria-expanded={open} onClick={() => setOpen((v) => !v)}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">{open ? <path d="M6 6l12 12M18 6 6 18" /> : <path d="M4 7h16M4 12h16M4 17h16" />}</svg>
          </button>
        </div>
      </div>
      <nav className="mobile-nav" data-open={open} aria-label="Main">
        <Link href="/">Home</Link>
        {NAV.map((n) => <Link key={n.href} href={n.href} aria-current={current(n.href)}>{n.label}</Link>)}
      </nav>
    </header>
  )
}
