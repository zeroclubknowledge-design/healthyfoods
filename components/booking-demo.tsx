"use client"

import { useEffect, useRef, useState } from "react"

type Food = { name: string; photo: string; price: string }
const STEPS = ["Pick your meals", "Check your basket", "Pay by transfer", "Saturday delivery"]
const STEP_MS = 3400

/** A phone that plays the whole journey on a loop: pick real meals → basket → pay → Saturday delivery. */
export function BookingDemo({ foods, total, bank }: { foods: Food[]; total: string; bank: string }) {
  const [step, setStep] = useState(0)
  const [paused, setPaused] = useState(false)
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return
    // Only play while on screen.
    let visible = true
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting }, { threshold: 0.2 })
    if (ref.current) io.observe(ref.current)
    const t = setInterval(() => { if (visible && !paused) setStep((s) => (s + 1) % STEPS.length) }, STEP_MS)
    return () => { clearInterval(t); io.disconnect() }
  }, [paused])

  const picks = foods.slice(0, 4)
  return (
    <div className="demo" ref={ref} onPointerEnter={(e) => e.pointerType === "mouse" && setPaused(true)} onPointerLeave={() => setPaused(false)}>
      <div className="phone" aria-hidden="true">
        <div className="notch" />
        <div className="scr">
          <div className="scene" data-on={step === 0}>
            <div className="scn-top"><b>This Saturday</b><span className="pill-bag">{step === 0 ? <i key="b" className="bump">2</i> : 2}</span></div>
            <div className="pick-grid">
              {picks.map((f, i) => (
                <div className="pick" key={f.name} style={{ animationDelay: `${i * 90}ms` }}>
                  <img src={f.photo} alt="" />
                  <span>{f.name}</span>
                  {i < 2 && <em className="added" style={{ animationDelay: `${900 + i * 650}ms` }}>✓ Added</em>}
                  {i < 2 && <span className="tap" style={{ animationDelay: `${700 + i * 650}ms` }} />}
                </div>
              ))}
            </div>
          </div>

          <div className="scene" data-on={step === 1}>
            <div className="scn-top"><b>Your basket</b><span className="muted">2 meals</span></div>
            {picks.slice(0, 2).map((f, i) => (
              <div className="bline" key={f.name} style={{ animationDelay: `${i * 140}ms` }}>
                <img src={f.photo} alt="" /><span><b>{f.name}</b><small>{f.price}</small></span><span className="q">1</span>
              </div>
            ))}
            <div className="btotal"><span>Total</span><b>{total}</b></div>
            <div className="fake-btn press">Book for Saturday</div>
          </div>

          <div className="scene" data-on={step === 2}>
            <div className="scn-top"><b>Pay by transfer</b><span className="muted">HF-7Q2K</span></div>
            <div className="bank">
              <small>Transfer {total} to</small>
              <b>{bank}</b>
              <span className="acct">0123 456 789</span>
            </div>
            <div className="mini">
              {picks.slice(0, 2).map((f) => <div key={f.name}><span>1 × {f.name}</span><span>{f.price}</span></div>)}
              <div className="t"><span>Total</span><span>{total}</span></div>
            </div>
            <div className="paid"><span className="tick">✓</span><div><b>Payment received</b><small>Your meals are booked</small></div></div>
          </div>

          <div className="scene" data-on={step === 3}>
            <div className="deliver">
              <img src={picks[0]?.photo} alt="" />
              <div className="dl-chip"><span className="dot" /> Cooked fresh this morning</div>
            </div>
            <div className="route"><span className="van">🛵</span></div>
            <div className="paid"><span className="tick">✓</span><div><b>On its way to you</b><small>Saturday, hot and fresh</small></div></div>
          </div>
        </div>
      </div>
      <ol className="demo-steps">
        {STEPS.map((s, i) => (
          <li key={s}>
            <button type="button" aria-current={i === step ? "step" : undefined} onClick={() => setStep(i)}>
              <span className="n">{i + 1}</span>{s}
              {i === step && !paused && <span className="bar" key={`${step}`} style={{ animationDuration: `${STEP_MS}ms` }} />}
            </button>
          </li>
        ))}
      </ol>
    </div>
  )
}
