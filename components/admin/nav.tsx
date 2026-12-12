"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { useEffect, useState } from "react"
import { createPortal } from "react-dom"
import { Icon, type IconName } from "../icons"

const NAV: { href: string; label: string; icon: IconName }[] = [
  { href: "/admin", label: "Overview", icon: "Widget" },
  { href: "/admin/bookings", label: "Bookings", icon: "Document" },
  { href: "/admin/weeks", label: "Saturday menus", icon: "Calendar" },
  { href: "/admin/meals", label: "Meals", icon: "Plate" },
  { href: "/admin/blog", label: "Blog", icon: "Pen" },
  { href: "/admin/videos", label: "Videos", icon: "Video" },
  { href: "/admin/notifications", label: "Notifications", icon: "Bell" },
  { href: "/admin/settings", label: "Settings", icon: "Settings" },
]
const isOn = (path: string, href: string) => (href === "/admin" ? path === "/admin" : path.startsWith(href))

function Links({ path, onPick }: { path: string; onPick?: () => void }) {
  return (
    <nav className="adm-links" aria-label="Dashboard">
      {NAV.map((n) => (
        <Link key={n.href} href={n.href} onClick={onPick} aria-current={isOn(path, n.href) ? "page" : undefined}>
          <Icon name={n.icon} size={24} />{n.label}
        </Link>
      ))}
    </nav>
  )
}

/** The dashboard's navigation: a fixed sidebar on big screens, and on phones the shop's slide-in drawer behind the two-line button. */
export function AdminNav({ name, logout }: { name: string; logout: React.ReactNode }) {
  const path = usePathname() || "/admin"
  const [open, setOpen] = useState(false)
  useEffect(() => setOpen(false), [path])
  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(false) }
    document.addEventListener("keydown", onKey)
    document.body.style.overflow = "hidden"
    return () => { document.removeEventListener("keydown", onKey); document.body.style.overflow = "" }
  }, [open])
  const current = NAV.find((n) => isOn(path, n.href))

  const foot = (
    <div className="adm-foot">
      <span>Signed in as <b>{name}</b></span>
      <a href="/" target="_blank" rel="noopener noreferrer" className="o-link">View the shop</a>
      {logout}
    </div>
  )

  return (
    <>
      {/* Phones and tablets: a slim bar, like the shop's header. */}
      <header className="adm-bar">
        <Link href="/admin" className="adm-logo"><img src="/brand/healthy-foods-logo.png" alt="Healthyfoods Dashboard" width={772} height={284} /></Link>
        <span className="adm-here">{current?.label}</span>
        <button type="button" className="o-icon-btn" aria-label="Open the dashboard menu" aria-expanded={open} onClick={() => setOpen(true)}>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" aria-hidden="true"><path d="M4 9h16M4 15h10" /></svg>
        </button>
      </header>

      {/* Big screens: the same list, always open on the left. */}
      <aside className="adm-side">
        <Link href="/admin" className="adm-logo"><img src="/brand/healthy-foods-logo.png" alt="Healthyfoods Dashboard" width={772} height={284} /></Link>
        <Links path={path} />
        {foot}
      </aside>

      {open ? createPortal(
        <>
          <div className="o-drawer-backdrop" onClick={() => setOpen(false)} aria-hidden="true" />
          <div className="o-drawer orbit-ui adm-drawer" role="dialog" aria-modal="true" aria-label="Dashboard menu">
            <div className="o-drawer-head">
              <p className="o-split o-split-md"><span className="o-thin">Your</span><span className="o-heavy">Dashboard</span></p>
              <button type="button" className="o-icon-btn" onClick={() => setOpen(false)} aria-label="Close" autoFocus>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18" /></svg>
              </button>
            </div>
            <div className="o-drawer-body"><Links path={path} onPick={() => setOpen(false)} /></div>
            <div className="o-drawer-foot">{foot}</div>
          </div>
        </>,
        document.body,
      ) : null}
    </>
  )
}
