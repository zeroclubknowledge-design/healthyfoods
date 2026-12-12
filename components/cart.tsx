"use client"

import { usePathname } from "next/navigation"
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react"
import { formatMoney } from "@/lib/money"

export type CartLine = { id: number; name: string; price: number; photo: string; qty: number }
type Ctx = {
  lines: CartLine[]; count: number; subtotal: number; weekId: number | null; open: boolean
  setOpen: (v: boolean) => void; add: (l: Omit<CartLine, "qty">) => void; setQty: (id: number, qty: number) => void; clear: () => void
  money: (minor: number) => string; canOrder: boolean
}
const CartContext = createContext<Ctx | null>(null)
const KEY = "hf-basket-v1"

export function CartProvider({ children, weekId, canOrder, currency, locale }: { children: React.ReactNode; weekId: number | null; canOrder: boolean; currency: string; locale: string }) {
  const [lines, setLines] = useState<CartLine[]>([])
  const [open, setOpen] = useState(false)
  const [ready, setReady] = useState(false)

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(KEY) || "null")
      // A basket only belongs to the week it was filled for.
      if (saved && saved.weekId === weekId && Array.isArray(saved.lines)) setLines(saved.lines)
    } catch {}
    setReady(true)
  }, [weekId])
  useEffect(() => {
    if (ready) localStorage.setItem(KEY, JSON.stringify({ weekId, lines }))
  }, [ready, weekId, lines])
  useEffect(() => {
    document.documentElement.style.setProperty("--bagbar", lines.length ? "84px" : "0px")
  }, [lines.length])

  const add = useCallback((l: Omit<CartLine, "qty">) => {
    setLines((cur) => cur.some((x) => x.id === l.id) ? cur.map((x) => x.id === l.id ? { ...x, qty: Math.min(50, x.qty + 1) } : x) : [...cur, { ...l, qty: 1 }])
  }, [])
  const setQty = useCallback((id: number, qty: number) => {
    setLines((cur) => qty <= 0 ? cur.filter((x) => x.id !== id) : cur.map((x) => x.id === id ? { ...x, qty: Math.min(50, qty) } : x))
  }, [])
  const clear = useCallback(() => setLines([]), [])
  const money = useCallback((m: number) => formatMoney(m, currency, locale), [currency, locale])

  const value = useMemo<Ctx>(() => ({
    lines, open, setOpen, add, setQty, clear, money, weekId, canOrder,
    count: lines.reduce((s, l) => s + l.qty, 0), subtotal: lines.reduce((s, l) => s + l.qty * l.price, 0),
  }), [lines, open, add, setQty, clear, money, weekId, canOrder])
  return <CartContext.Provider value={value}>{children}</CartContext.Provider>
}

export function useCart() {
  const ctx = useContext(CartContext)
  if (!ctx) throw new Error("useCart outside CartProvider")
  return ctx
}

const Plus = () => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round"><path d="M12 5v14M5 12h14" /></svg>
export const BagIcon = () => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M6 7h12l-1 13H7L6 7Z" /><path d="M9 7a3 3 0 0 1 6 0" /></svg>

/** The + button on a meal card, which turns into − 2 + once the meal is in the basket. */
export function AddButton({ meal }: { meal: Omit<CartLine, "qty"> }) {
  const { lines, add, setQty, canOrder } = useCart()
  const line = lines.find((l) => l.id === meal.id)
  if (!canOrder) return null
  if (line) {
    return (
      <span className="qty">
        <button type="button" aria-label={`One less ${meal.name}`} onClick={() => setQty(meal.id, line.qty - 1)}>−</button>
        <span aria-live="polite">{line.qty}</span>
        <button type="button" aria-label={`One more ${meal.name}`} onClick={() => setQty(meal.id, line.qty + 1)}>+</button>
      </span>
    )
  }
  return <button type="button" className="add" aria-label={`Add ${meal.name}`} onClick={() => add(meal)}><Plus /></button>
}

export function CartButton() {
  const { count, setOpen } = useCart()
  return (
    <button type="button" className="cart-btn" onClick={() => setOpen(true)} aria-label={`Basket, ${count} item${count === 1 ? "" : "s"}`}>
      <BagIcon />{count > 0 && <b>{count}</b>}
    </button>
  )
}

export function CartDrawer() {
  const { lines, open, setOpen, setQty, subtotal, money, count, canOrder } = useCart()
  const path = usePathname()
  const showBar = count > 0 && !open && !path.startsWith("/checkout") && !path.startsWith("/order")
  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false)
    document.addEventListener("keydown", onKey)
    document.body.style.overflow = "hidden"
    return () => { document.removeEventListener("keydown", onKey); document.body.style.overflow = "" }
  }, [open, setOpen])

  return (
    <>
      {showBar && (
        <button type="button" className="bagbar" onClick={() => setOpen(true)}>
          <BagIcon /> View basket <small>· {count} item{count === 1 ? "" : "s"}</small><b>{money(subtotal)}</b>
        </button>
      )}
      {open && (
        <>
          <div className="scrim" onClick={() => setOpen(false)} />
          <aside className="drawer" role="dialog" aria-modal="true" aria-label="Your basket">
            <header>
              <strong style={{ fontSize: "1.2rem" }}>Your basket</strong>
              <button type="button" className="x" aria-label="Close basket" onClick={() => setOpen(false)}>✕</button>
            </header>
            <div className="items">
              {lines.length === 0 && <p className="muted center" style={{ marginTop: "3rem" }}>Your basket is empty.<br /><a className="link" href="/menu" onClick={() => setOpen(false)}>See this week’s menu</a></p>}
              {lines.map((l) => (
                <div className="line" key={l.id}>
                  {l.photo ? <img src={l.photo} alt="" /> : <span className="noimg" />}
                  <div><b>{l.name}</b><span className="muted">{money(l.price)}</span></div>
                  <span className="qty">
                    <button type="button" aria-label={`One less ${l.name}`} onClick={() => setQty(l.id, l.qty - 1)}>−</button>
                    <span>{l.qty}</span>
                    <button type="button" aria-label={`One more ${l.name}`} onClick={() => setQty(l.id, l.qty + 1)}>+</button>
                  </span>
                </div>
              ))}
            </div>
            {lines.length > 0 && (
              <footer>
                <div className="row" style={{ justifyContent: "space-between", marginBottom: ".9rem" }}><span className="muted">Subtotal</span><strong style={{ fontSize: "1.2rem" }}>{money(subtotal)}</strong></div>
                {canOrder
                  ? <a className="btn block" href="/checkout">Book for Saturday</a>
                  : <p className="alert">Booking is closed right now. It opens again on Monday.</p>}
              </footer>
            )}
          </aside>
        </>
      )}
    </>
  )
}

/** On the confirmation page of a new booking: empty the basket. */
export function ClearBasket() {
  const { clear } = useCart()
  useEffect(() => { clear() }, [clear])
  return null
}

export function CopyButton({ text }: { text: string }) {
  const [done, setDone] = useState(false)
  return <button type="button" className="copy" onClick={() => { navigator.clipboard?.writeText(text).then(() => { setDone(true); setTimeout(() => setDone(false), 1800) }) }}>{done ? "Copied ✓" : "Copy account number"}</button>
}
