"use client"

import Link from "next/link"
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react"
import { createPortal } from "react-dom"
import { formatMoney } from "@/lib/money"

export type CartLine = { id: number; name: string; price: number; photo: string; qty: number }
type Ctx = {
  lines: CartLine[]; count: number; subtotal: number; total: string; weekId: number | null; isOpen: boolean
  open: () => void; close: () => void; add: (l: Omit<CartLine, "qty">) => void; setQty: (id: number, qty: number) => void; clear: () => void
  money: (minor: number) => string; canOrder: boolean
}
const CartContext = createContext<Ctx | null>(null)
const KEY = "hf-basket-v1"

export const Bag = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 8h14l-1.2 11.2a2 2 0 0 1-2 1.8H8.2a2 2 0 0 1-2-1.8z" /><path d="M9 8V6.5a3 3 0 0 1 6 0V8" /></svg>
)
const Close = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18" /></svg>
)
export const Plus = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14" /></svg>
)
export const Minus = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true"><path d="M5 12h14" /></svg>
)

/** The basket, kept in the browser for the week it was filled for: header button, drawer, and every + button. */
export function CartProvider({ children, weekId, canOrder, currency, locale }: { children: React.ReactNode; weekId: number | null; canOrder: boolean; currency: string; locale: string }) {
  const [lines, setLines] = useState<CartLine[]>([])
  const [isOpen, setOpen] = useState(false)
  const [ready, setReady] = useState(false)

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(KEY) || "null")
      if (saved && saved.weekId === weekId && Array.isArray(saved.lines)) setLines(saved.lines)
    } catch {}
    setReady(true)
  }, [weekId])
  useEffect(() => {
    if (ready) localStorage.setItem(KEY, JSON.stringify({ weekId, lines }))
  }, [ready, weekId, lines])

  const add = useCallback((l: Omit<CartLine, "qty">) => {
    setLines((cur) => cur.some((x) => x.id === l.id) ? cur.map((x) => x.id === l.id ? { ...x, qty: Math.min(50, x.qty + 1) } : x) : [...cur, { ...l, qty: 1 }])
  }, [])
  const setQty = useCallback((id: number, qty: number) => {
    setLines((cur) => qty <= 0 ? cur.filter((x) => x.id !== id) : cur.map((x) => x.id === id ? { ...x, qty: Math.min(50, qty) } : x))
  }, [])
  const clear = useCallback(() => setLines([]), [])
  const money = useCallback((m: number) => formatMoney(m, currency, locale), [currency, locale])
  const open = useCallback(() => setOpen(true), [])
  const close = useCallback(() => setOpen(false), [])

  useEffect(() => {
    if (!isOpen) return
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false)
    document.addEventListener("keydown", onKey)
    document.body.style.overflow = "hidden"
    return () => { document.removeEventListener("keydown", onKey); document.body.style.overflow = "" }
  }, [isOpen])

  const count = lines.reduce((s, l) => s + l.qty, 0)
  const subtotal = lines.reduce((s, l) => s + l.qty * l.price, 0)
  const value = useMemo<Ctx>(() => ({
    lines, isOpen, open, close, add, setQty, clear, money, weekId, canOrder, count, subtotal, total: money(subtotal),
  }), [lines, isOpen, open, close, add, setQty, clear, money, weekId, canOrder, count, subtotal])

  const drawer = isOpen ? (
    <>
      <div className="o-drawer-backdrop" onClick={close} aria-hidden="true" />
      <div className="o-drawer orbit-ui" role="dialog" aria-modal="true" aria-labelledby="o-bag-title">
        <div className="o-drawer-head">
          <div>
            <h2 id="o-bag-title" className="o-split o-split-md"><span className="o-thin">Your</span><span className="o-heavy">Order</span></h2>
            <p className="o-lede" style={{ marginTop: 6, fontSize: 14 }}>{count ? `${count} item${count === 1 ? "" : "s"}` : "Nothing in it yet"}</p>
          </div>
          <button type="button" className="o-icon-btn" onClick={close} aria-label="Close your order" autoFocus><Close /></button>
        </div>
        <div className="o-drawer-body">
          {lines.length === 0 ? (
            <div style={{ padding: "2rem 0", textAlign: "center" }}>
              <p className="o-lede" style={{ marginInline: "auto" }}>Pick a meal from the menu and it lands here.</p>
              <Link href="/menu" className="o-btn" style={{ marginTop: 18 }} onClick={close}>Browse the menu</Link>
            </div>
          ) : lines.map((line) => (
            <div key={line.id} className="o-line">
              {line.photo ? <img src={line.photo} alt="" width={64} height={64} className="o-photo" /> : <span />}
              <div style={{ minWidth: 0 }}>
                <p className="o-line-name">{line.name}</p>
                <p className="o-line-mods">{money(line.price)} each</p>
                <div style={{ display: "flex", alignItems: "center", gap: 4, flexWrap: "wrap" }}>
                  <div className="o-stepper">
                    <button type="button" onClick={() => setQty(line.id, line.qty - 1)} aria-label={line.qty === 1 ? `Remove ${line.name}` : `One less ${line.name}`}><Minus /></button>
                    <output aria-live="polite">{line.qty}</output>
                    <button type="button" onClick={() => setQty(line.id, line.qty + 1)} aria-label={`One more ${line.name}`}><Plus /></button>
                  </div>
                  <button type="button" className="o-remove" onClick={() => setQty(line.id, 0)}>Remove</button>
                </div>
              </div>
              <span className="o-line-price">{money(line.qty * line.price)}</span>
            </div>
          ))}
        </div>
        {lines.length ? (
          <div className="o-drawer-foot">
            <dl className="o-totals"><div className="o-total"><dt>Subtotal</dt><dd>{money(subtotal)}</dd></div></dl>
            {canOrder ? (
              <Link href="/checkout" className="o-btn o-btn-wide" onClick={close}>
                Book for Saturday
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
              </Link>
            ) : <p className="o-note">Booking is closed right now. It opens again on Monday.</p>}
          </div>
        ) : null}
      </div>
    </>
  ) : null

  return (
    <CartContext.Provider value={value}>
      {children}
      {drawer ? createPortal(drawer, document.body) : null}
    </CartContext.Provider>
  )
}

export function useCart() {
  const ctx = useContext(CartContext)
  if (!ctx) throw new Error("useCart outside CartProvider")
  return ctx
}

export function CartButton() {
  const { count, open } = useCart()
  return (
    <button type="button" className="o-cart-btn" onClick={open} aria-label={count ? `Your order, ${count} item${count === 1 ? "" : "s"}` : "Your order"}>
      <span className="o-cart-ico"><Bag />{count ? <span className="o-badge" aria-hidden="true">{count > 99 ? "99+" : count}</span> : null}</span>
      <span className="o-cart-label">Cart</span>
    </button>
  )
}

/** The round + on a plate card; once the meal is in the basket it shows − n +. */
export function AddButton({ meal }: { meal: Omit<CartLine, "qty"> }) {
  const { lines, add, setQty, canOrder } = useCart()
  const line = lines.find((l) => l.id === meal.id)
  if (!canOrder) return null
  if (line) {
    return (
      <div className="o-stepper" onClick={(e) => e.stopPropagation()}>
        <button type="button" onClick={() => setQty(meal.id, line.qty - 1)} aria-label={`One less ${meal.name}`}><Minus /></button>
        <output aria-live="polite">{line.qty}</output>
        <button type="button" onClick={() => setQty(meal.id, line.qty + 1)} aria-label={`One more ${meal.name}`}><Plus /></button>
      </div>
    )
  }
  return <button type="button" className="o-plus" aria-label={`Add ${meal.name} to your order`} onClick={(e) => { e.preventDefault(); e.stopPropagation(); add(meal) }}><Plus /></button>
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
