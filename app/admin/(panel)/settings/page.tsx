import type { Metadata } from "next"
import { RichEditor } from "@/components/admin/rich-editor"
import { renderRich } from "@/lib/rich"
import { ActionForm, PhotoField } from "@/components/admin/forms"
import { changePassword, saveSettings } from "@/lib/admin-actions"
import { toMajor } from "@/lib/money"
import { getSettings } from "@/lib/settings"

export const metadata: Metadata = { title: "Settings" }

const F = ({ k, label, v, hint, area, ph, type }: { k: string; label: string; v: string | number; hint?: string; area?: boolean; ph?: string; type?: string }) => (
  <div className="field">
    <label htmlFor={k}>{label}{hint && <span className="hint"> ({hint})</span>}</label>
    {area ? <RichEditor compact name={k} label={label} initial={renderRich(String(v))} placeholder={ph} /> : <input id={k} name={k} type={type ?? "text"} defaultValue={String(v)} placeholder={ph} />}
  </div>
)

export default async function Settings() {
  const s = await getSettings()
  return (
    <>
      <div className="adm-head"><div><h1>Settings</h1><p>Payment details, delivery, contact and your profile on the home page.</p></div></div>
      <div className="card pad" style={{ maxWidth: 860 }}>
        <ActionForm action={saveSettings}>
          <h2 className="h3">Payment</h2>
          <div className="grid2"><F k="bank_name" label="Bank" v={s.bank_name} ph="GTBank" /><F k="account_number" label="Account number" v={s.account_number} /></div>
          <F k="account_name" label="Account name" v={s.account_name} />
          <F k="payment_note" label="Payment instructions" v={s.payment_note} area />

          <h2 className="h3" style={{ marginTop: "1rem" }}>Delivery & pickup</h2>
          <div className="grid2">
            <label className="check"><input type="checkbox" name="delivery_enabled" defaultChecked={s.delivery_enabled} /> Offer delivery</label>
            <label className="check"><input type="checkbox" name="pickup_enabled" defaultChecked={s.pickup_enabled} /> Offer pickup</label>
          </div>
          <div className="grid2"><F k="delivery_fee" label={`Delivery fee (${s.currency})`} v={toMajor(s.delivery_fee, s.currency)} hint="0 for free" /><F k="delivery_areas" label="Areas you deliver to" v={s.delivery_areas} ph="Lekki, Ajah, VI" /></div>
          <F k="pickup_note" label="Pickup details" v={s.pickup_note} ph="Pick up from 12 Admiralty Way, 1–4pm" />

          <h2 className="h3" style={{ marginTop: "1rem" }}>Contact</h2>
          <div className="grid2"><F k="whatsapp" label="WhatsApp number" v={s.whatsapp} ph="0803 000 0000" /><F k="phone" label="Phone" v={s.phone} /></div>
          <div className="grid2"><F k="email" label="Email" v={s.email} type="email" /><F k="address" label="Address" v={s.address} /></div>

          <h2 className="h3" style={{ marginTop: "1rem" }}>Founder (home page)</h2>
          <PhotoField name="founder_photo_url" label="Your profile photo (shows on the home page)" value={s.founder_photo_url} folder="founder" />
          <div className="grid2"><F k="founder_name" label="Name" v={s.founder_name} /><F k="founder_title" label="Title" v={s.founder_title} /></div>
          <F k="founder_bio" label="About you" v={s.founder_bio} area />
          <div className="grid2"><F k="youtube_channel" label="YouTube channel link" v={s.youtube_channel} ph="https://youtube.com/@…" /><F k="instagram" label="Instagram" v={s.instagram} ph="@chefbeauty" /></div>
          <div className="grid2"><F k="tiktok" label="TikTok" v={s.tiktok} ph="@chefbeauty" /><F k="facebook" label="Facebook page link" v={s.facebook} /></div>

          <h2 className="h3" style={{ marginTop: "1rem" }}>Shop</h2>
          <div className="grid2"><F k="shop_name" label="Shop name" v={s.shop_name} /><F k="timezone" label="Time zone" v={s.timezone} hint="booking closes at midnight here" /></div>
          <F k="tagline" label="Tagline" v={s.tagline} />
        </ActionForm>
      </div>

      <div className="card pad" style={{ maxWidth: 860, marginTop: "1.5rem" }}>
        <h2 className="h3" style={{ marginBottom: "1rem" }}>Change password</h2>
        <ActionForm action={changePassword} submit="Change password">
          <div className="field"><label htmlFor="current">Current password</label><input id="current" name="current" type="password" autoComplete="current-password" required /></div>
          <div className="grid2">
            <div className="field"><label htmlFor="next">New password</label><input id="next" name="next" type="password" autoComplete="new-password" minLength={8} required /></div>
            <div className="field"><label htmlFor="confirm">New password again</label><input id="confirm" name="confirm" type="password" autoComplete="new-password" minLength={8} required /></div>
          </div>
        </ActionForm>
      </div>
    </>
  )
}
