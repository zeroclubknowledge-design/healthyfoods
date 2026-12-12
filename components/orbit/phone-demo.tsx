import { Icon } from "../icons"

export type DemoFood = { name: string; photo: string; price: string }

/**
 * A 10-second motion design: a titanium phone turns gently in 3D while a fingertip books two real meals,
 * opens the basket, pays by bank transfer and lands on the Saturday confirmation. Pure CSS, loops forever,
 * holds still on the first screen for people who prefer less motion.
 */
export function PhoneDemo({ foods, total, bank, account }: { foods: DemoFood[]; total: string; bank: string; account: string }) {
  const [a, b, c] = [foods[0], foods[1] ?? foods[0], foods[2] ?? foods[0]]
  return (
    <div className="pd-stage" aria-label="How booking works: pick your meals, check your basket, pay by transfer, get them on Saturday" role="img">
      <div className="pd-shadow" aria-hidden="true" />
      <div className="pd-phone" aria-hidden="true">
        <i className="pd-btn pd-btn-a" /><i className="pd-btn pd-btn-b" /><i className="pd-btn pd-btn-c" /><i className="pd-btn pd-btn-d" />
        <div className="pd-screen">
          <div className="pd-status"><b>9:41</b><span className="pd-island" /><span className="pd-sig"><i /><i /><i /><i /></span></div>

          {/* 1 · Pick meals */}
          <section className="pd-scr pd-s1">
            <p className="pd-kick">This Saturday</p>
            <p className="pd-h"><span>Pick your</span><b>Meals</b></p>
            <div className="pd-grid">
              {[a, b, c, a].map((f, i) => (
                <div key={i} className="pd-food">
                  <img src={f.photo} alt="" />
                  <p>{f.name}</p>
                  <small>{f.price}</small>
                  <span className={`pd-plus pd-plus-${i}`}><Icon name="Check" size={14} className="pd-tick" /><b>+</b></span>
                </div>
              ))}
            </div>
            <div className="pd-bar"><Icon name="Bag" size={18} /><span>View order</span><em>2</em></div>
          </section>

          {/* 2 · Basket */}
          <section className="pd-scr pd-s2">
            <p className="pd-kick">Your order</p>
            <p className="pd-h"><span>For</span><b>Saturday</b></p>
            {[a, b].map((f, i) => (
              <div key={i} className="pd-line"><img src={f.photo} alt="" /><div><p>{f.name}</p><small>1 × {f.price}</small></div></div>
            ))}
            <div className="pd-row"><span><Icon name="Scooter" size={16} /> Delivery</span><b>Saturday</b></div>
            <div className="pd-row pd-tot"><span>Total</span><b>{total}</b></div>
            <div className="pd-cta">Book for Saturday</div>
          </section>

          {/* 3 · Pay by transfer */}
          <section className="pd-scr pd-s3">
            <p className="pd-kick">Pay by transfer</p>
            <p className="pd-amt">{total}</p>
            <div className="pd-bank">
              <Icon name="Wallet" size={22} />
              <div><small>{bank}</small><p>{account}</p></div>
            </div>
            <div className="pd-keys">{["1","2","3","4","5","6","7","8","9","","0","←"].map((k, i) => <span key={i}>{k}</span>)}</div>
            <div className="pd-cta pd-cta-green">I&rsquo;ve paid</div>
          </section>

          {/* 4 · Confirmed */}
          <section className="pd-scr pd-s4">
            <div className="pd-done">
              <svg viewBox="0 0 52 52" className="pd-check"><circle cx="26" cy="26" r="23" /><path d="M15 27l7 7 15-16" /></svg>
              <p className="pd-h pd-center"><span>Booked for</span><b>Saturday</b></p>
              <p className="pd-ref">HF-7Q2KMB</p>
              <div className="pd-steps">
                <span><Icon name="ChefHat" size={18} /> Cooked fresh Saturday morning</span>
                <span><Icon name="Scooter" size={18} /> Delivered to your door</span>
              </div>
            </div>
          </section>

          <span className="pd-home" />
        </div>
      </div>
      <span className="pd-tap" aria-hidden="true" />
    </div>
  )
}
