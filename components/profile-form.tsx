"use client"

import { useActionState, useRef, useState } from "react"
import { shrink } from "./admin/forms"
import { Avatar } from "./orbit/avatar"
import { saveProfile, type ProfileState } from "@/lib/customer-actions"

/** Profile photo and details. The photo uploads as soon as it is picked; Save stores everything. */
export function ProfileForm({ me, inDrawer = false }: { me: { name: string; email?: string; phone: string; address: string; photo_url: string }; inDrawer?: boolean }) {
  const [state, action, pending] = useActionState<ProfileState, FormData>(saveProfile, {})
  const [photo, setPhoto] = useState(me.photo_url)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState("")
  const input = useRef<HTMLInputElement>(null)

  async function pick(file?: File) {
    if (!file) return
    setError(""); setBusy(true)
    try {
      const blob = await shrink(file, 640)
      const res = await fetch("/api/upload?folder=avatars", { method: "POST", headers: { "Content-Type": "image/jpeg" }, body: blob })
      const data = await res.json().catch(() => ({}))
      if (!res.ok || !data.url) throw new Error(data.error || "Upload failed. Please try again.")
      setPhoto(data.url)
    } catch (e) {
      setError((e as Error).message)
    } finally {
      setBusy(false)
      if (input.current) input.current.value = ""
    }
  }

  return (
    <form action={action} className={inDrawer ? "o-profile o-profile-drawer" : "o-profile o-glass"}>
      <input type="hidden" name="photo_url" value={photo} />
      <div className="o-profile-photo">
        <Avatar name={me.name} photo={photo} size={inDrawer ? 104 : 88} />
        {inDrawer ? <div className="o-profile-who"><strong>{me.name}</strong>{me.email ? <small>{me.email}</small> : null}</div> : null}
        <div style={{ display: "grid", gap: 8, justifyItems: "start" }}>
          <button type="button" className="o-btn o-btn-ghost" disabled={busy} onClick={() => input.current?.click()}>{busy ? "Uploading…" : photo ? "Change photo" : "Add a profile photo"}</button>
          {photo ? <button type="button" className="o-remove" onClick={() => setPhoto("")}>Remove photo</button> : null}
        </div>
        <input ref={input} type="file" accept="image/*" hidden onChange={(e) => pick(e.target.files?.[0])} />
      </div>
      {error ? <p className="o-auth-error" role="alert">{error}</p> : null}
      <div className="o-auth-field"><label htmlFor="p-name">Full name</label><input id="p-name" name="name" autoComplete="name" required defaultValue={me.name} /></div>
      <div className="o-auth-field"><label htmlFor="p-phone">Phone (WhatsApp)</label><input id="p-phone" name="phone" type="tel" inputMode="tel" autoComplete="tel" defaultValue={me.phone} /></div>
      <div className="o-auth-field"><label htmlFor="p-address">Delivery address</label><input id="p-address" name="address" autoComplete="street-address" defaultValue={me.address} placeholder="House number, street, area" /></div>
      {state.error ? <p className="o-auth-error" role="alert">{state.error}</p> : null}
      <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
        <button className="o-btn" disabled={pending || busy}>{pending ? "Saving…" : "Save profile"}</button>
        {state.ok && !pending ? <span role="status" style={{ color: "var(--o-green-deep)", fontWeight: 600 }}>{state.ok}</span> : null}
      </div>
    </form>
  )
}
