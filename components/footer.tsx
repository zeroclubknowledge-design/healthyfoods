import Link from "next/link"
import type { Settings } from "@/lib/settings"
import { whatsappLink } from "@/lib/settings"

export function Footer({ s }: { s: Settings }) {
  const wa = whatsappLink(s.whatsapp || s.phone)
  const socials = [
    { label: "YouTube", href: s.youtube_channel },
    { label: "Instagram", href: s.instagram && (s.instagram.startsWith("http") ? s.instagram : `https://instagram.com/${s.instagram.replace(/^@/, "")}`) },
    { label: "TikTok", href: s.tiktok && (s.tiktok.startsWith("http") ? s.tiktok : `https://tiktok.com/@${s.tiktok.replace(/^@/, "")}`) },
    { label: "Facebook", href: s.facebook },
  ].filter((x) => x.href)
  const hasContact = s.phone || s.email || s.address || wa
  return (
    <footer className="ftr">
      <div className="shell">
        <div className="ftr-grid">
          <div>
            <img src="/brand/healthy-foods-logo.png" alt="Healthy Foods" width={132} height={44} style={{ height: 44, width: "auto" }} />
            <p className="muted" style={{ maxWidth: "34ch", margin: ".9rem 0 0" }}>{s.tagline}</p>
          </div>
          <div>
            <h4>Order</h4>
            <ul><li><Link href="/menu">This week’s menu</Link></li><li><Link href="/track">Track an order</Link></li><li><Link href="/#how">How it works</Link></li></ul>
          </div>
          <div>
            <h4>{s.founder_name || "Chef"}</h4>
            <ul><li><Link href="/watch">Watch</Link></li><li><Link href="/blog">Blog</Link></li>{socials.map((x) => <li key={x.label}><a href={x.href} target="_blank" rel="noopener noreferrer">{x.label}</a></li>)}</ul>
          </div>
          {hasContact && (
            <div>
              <h4>Contact</h4>
              <ul>
                {wa && <li><a href={wa} target="_blank" rel="noopener noreferrer">WhatsApp</a></li>}
                {s.phone && <li><a href={`tel:${s.phone.replace(/\s/g, "")}`}>{s.phone}</a></li>}
                {s.email && <li><a href={`mailto:${s.email}`}>{s.email}</a></li>}
                {s.address && <li className="muted">{s.address}</li>}
              </ul>
            </div>
          )}
        </div>
        <small>© {new Date().getFullYear()} {s.shop_name}</small>
      </div>
    </footer>
  )
}
