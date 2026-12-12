"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { useEffect, useState } from "react"
import { createPortal } from "react-dom"
import { Bag, CartButton, useCart } from "../cart"
import { MORE_LINKS, NAV_LINKS } from "./links"
import { Brand } from "./brand"
import { Icon, type IconName } from "../icons"

export type WeekStatus = { phase: "open" | "upcoming" | "closed" | "none"; label: string }

export function Header({ week, user }: { week: WeekStatus; user: string | null }) {
  const [menuOpen, setMenuOpen] = useState(false)
  const pathname = usePathname()
  useEffect(() => setMenuOpen(false), [pathname])
  useEffect(() => {
    if (!menuOpen) return
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setMenuOpen(false) }
    document.addEventListener("keydown", onKey)
    return () => document.removeEventListener("keydown", onKey)
  }, [menuOpen])

  return (
    <header className="o-header">
      <div className="o-shell o-header-row">
        <Brand />
        <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
          <nav className="o-nav" aria-label="Storefront">
            {NAV_LINKS.map((link) => (
              <Link key={link.href} href={link.href} aria-current={pathname === link.href || pathname.startsWith(link.href + "/") ? "page" : undefined}>{link.label}</Link>
            ))}
          </nav>
          <Link href="/#how" className="o-status">
            <span className="o-dot" data-on={week.phase === "open" ? "true" : "false"} aria-hidden="true" />
            <span>{week.label}</span>
          </Link>
          <Link href="/account" className="o-acct-btn" aria-label={user ? `Your account, ${user}` : "Sign in or sign up"}>
            <Icon name="User" size={22} />
            <span>{user ? user.split(" ")[0] : "Sign in"}</span>
          </Link>
          <CartButton />
          <button type="button" className="o-icon-btn" aria-label="More pages" aria-expanded={menuOpen} onClick={() => setMenuOpen(true)}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" aria-hidden="true"><path d="M4 9h16M4 15h10" /></svg>
          </button>
        </div>
      </div>
      {menuOpen ? createPortal(
        <>
          <div className="o-drawer-backdrop" onClick={() => setMenuOpen(false)} aria-hidden="true" />
          <div className="o-drawer orbit-ui" role="dialog" aria-modal="true" aria-label="Pages">
            <div className="o-drawer-head">
              <p className="o-split o-split-md"><span className="o-thin">Find</span><span className="o-heavy">Your way</span></p>
              <button type="button" className="o-icon-btn" onClick={() => setMenuOpen(false)} aria-label="Close" autoFocus>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18" /></svg>
              </button>
            </div>
            <nav className="o-drawer-body" aria-label="All pages">
              {[{ href: "/", label: "Home" }, ...NAV_LINKS, ...MORE_LINKS, { href: "/account", label: user ? "Your account" : "Sign in / Sign up" }].map((link) => (
                <Link key={link.href} href={link.href} data-in-dock={user && DOCK_HREFS.has(link.href) ? "true" : undefined} onClick={() => setMenuOpen(false)} style={{ display: "flex", alignItems: "center", minHeight: 52, fontSize: 20, fontWeight: 600, color: "var(--o-ink)", textDecoration: "none", borderBottom: "1px solid var(--o-line)" }}>
                  {link.label}
                </Link>
              ))}
            </nav>
          </div>
        </>,
        document.body,
      ) : null}
    </header>
  )
}

const TABS: { href: string; label: string; icon: IconName; on: (p: string) => boolean }[] = [
  { href: "/", label: "Home", icon: "Home", on: (p) => p === "/" },
  { href: "/menu", label: "Menu", icon: "Notebook", on: (p) => p.startsWith("/menu") },
  { href: "/watch", label: "Watch", icon: "Video", on: (p) => p.startsWith("/watch") },
  { href: "/account", label: "Bookings", icon: "Calendar", on: (p) => p.startsWith("/account") || p.startsWith("/order") },
]
const DOCK_HREFS = new Set(TABS.map((t) => t.href))

/**
 * Phones only. Signed-in customers get the bottom tab bar, with the order bar joined to its top once the basket has meals.
 * Visitors who aren't signed in get only the order bar, when there is something in the basket.
 */
export function Dock({ tabs }: { tabs: boolean }) {
  const pathname = usePathname() || "/"
  const { count, total, open } = useCart()
  const hideBar = count === 0 || pathname.startsWith("/checkout") || pathname.startsWith("/order")
  if (!tabs && hideBar) return null
  return (
    <div className="o-dock">
      {!hideBar ? (
        <button type="button" className="o-dock-cart" onClick={open} aria-label={`View order, ${count} item${count === 1 ? "" : "s"}, ${total}`}>
          <Bag />
          <span>View order</span>
          <small>{count} item{count === 1 ? "" : "s"}</small>
          <b>{total}</b>
        </button>
      ) : null}
      {tabs ? (
        <nav className="o-tabbar" aria-label="Main pages">
          {TABS.map((tab) => (
            <Link key={tab.href} href={tab.href} className="o-tab" aria-current={tab.on(pathname) ? "page" : undefined}>
              <span className="o-tab-ico"><Icon name={tab.icon} size={22} /></span>
              {tab.label}
            </Link>
          ))}
          <button type="button" className="o-tab" onClick={open} aria-label={count ? `Cart, ${count} item${count === 1 ? "" : "s"}` : "Cart"}>
            <span className="o-tab-ico"><Icon name="Bag" size={22} />{count ? <span className="o-badge" aria-hidden="true">{count > 99 ? "99+" : count}</span> : null}</span>
            Cart
          </button>
        </nav>
      ) : null}
    </div>
  )
}
