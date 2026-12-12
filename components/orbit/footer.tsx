import Link from "next/link"
import type { Settings } from "@/lib/settings"
import { socialLinks, whatsappLink } from "@/lib/settings"
import { Arcs } from "./Arcs"
import { Brand } from "./brand"
import { MORE_LINKS, NAV_LINKS } from "./links"

export function Footer({ s }: { s: Settings }) {
  const address = s.address.trim()
  const wa = whatsappLink(s.whatsapp || s.phone)
  const socials = socialLinks(s)
  return (
    <footer id="contact" className="o-footer o-rel">
      <Arcs variant="footer" />
      <div className="o-shell o-footer-grid">
        <div>
          <Brand style={{ marginBottom: 12 }} />
          {s.tagline ? <p style={{ color: "var(--o-ink-soft)", maxWidth: "32ch" }}>{s.tagline}</p> : null}
        </div>
        <div>
          <h3>How it works</h3>
          <dl className="o-hours">
            <dt>Mon – Fri</dt><dd>Book &amp; pay</dd>
            <dt>Saturday</dt><dd>Cooked fresh &amp; delivered</dd>
          </dl>
        </div>
        {address || s.phone || s.email || wa || socials.length ? <div>
          <h3>Contact</h3>
          {address ? <a href={`https://maps.google.com/?q=${encodeURIComponent(address)}`} target="_blank" rel="noopener noreferrer" style={{ display: "block", minHeight: 0, lineHeight: 1.6, padding: "4px 0" }}>{address}</a> : null}
          {wa ? <p><a href={wa} target="_blank" rel="noopener noreferrer">WhatsApp</a></p> : null}
          {s.phone ? <p><a href={`tel:${s.phone.replace(/[^\d+]/g, "")}`}>{s.phone}</a></p> : null}
          {s.email ? <p><a href={`mailto:${s.email}`}>{s.email}</a></p> : null}
          {socials.map((x) => <p key={x.label}><a href={x.href} target="_blank" rel="noopener noreferrer">{x.label}</a></p>)}
        </div> : null}
        <div>
          <h3>Pages</h3>
          <ul>
            {[...NAV_LINKS, ...MORE_LINKS.filter((l) => l.href !== "/#contact")].map((link) => (
              <li key={link.href}><Link href={link.href}>{link.label}</Link></li>
            ))}
          </ul>
        </div>
      </div>
      <div className="o-shell" style={{ marginTop: 28, fontSize: 13, color: "var(--o-ink-soft)" }}>
        © {new Date().getFullYear()} {s.shop_name}
      </div>
    </footer>
  )
}
