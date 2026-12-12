import Link from "next/link"

export default function NotFound() {
  return (
    <main style={{ minHeight: "70dvh", display: "grid", placeItems: "center", textAlign: "center", padding: "2rem" }}>
      <div><h1 className="split sm"><span className="thin">Page</span><span className="heavy">not found</span></h1><p className="muted">That page doesn’t exist.</p><Link className="btn" href="/">Go home</Link></div>
    </main>
  )
}
