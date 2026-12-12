"use client"

import { useActionState, useRef, useState } from "react"
import type { FormState } from "@/lib/admin-actions"

/** A form bound to a server action, with an error / saved message and a sticky Save bar. */
export function ActionForm({ action, children, submit = "Save", extra }: { action: (p: FormState, f: FormData) => Promise<FormState>; children: React.ReactNode; submit?: string; extra?: React.ReactNode }) {
  const [state, run, pending] = useActionState(action, {})
  return (
    <form action={run} className="form">
      {children}
      <div className="sticky-save">
        <div style={{ flex: 1, minWidth: 200 }}>{state.error && <p className="alert" role="alert" style={{ margin: 0 }}>{state.error}</p>}{state.ok && <p className="ok" role="status" style={{ margin: 0 }}>{state.ok}</p>}</div>
        <div className="row">{extra}<button className="btn" disabled={pending}>{pending ? "Saving…" : submit}</button></div>
      </div>
    </form>
  )
}

/** Shrinks a photo in the browser (max 1600px, JPEG) so uploads are quick on a phone. */
export async function shrink(file: File, maxSide = 1600): Promise<Blob> {
  if (!/^image\/(jpeg|png|webp|heic|heif)$/i.test(file.type) && !/\.(jpe?g|png|webp|heic)$/i.test(file.name)) throw new Error("Please choose a photo (JPG, PNG or WebP).")
  const bitmap = await createImageBitmap(file).catch(() => { throw new Error("This photo format can’t be read. Try a JPG or PNG.") })
  const scale = Math.min(1, maxSide / Math.max(bitmap.width, bitmap.height))
  const canvas = document.createElement("canvas")
  canvas.width = Math.round(bitmap.width * scale)
  canvas.height = Math.round(bitmap.height * scale)
  canvas.getContext("2d")!.drawImage(bitmap, 0, 0, canvas.width, canvas.height)
  return new Promise((resolve, reject) => canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("Could not prepare the photo."))), "image/jpeg", 0.85))
}

export function PhotoField({ name, label, value, folder }: { name: string; label: string; value?: string; folder: string }) {
  const [url, setUrl] = useState(value || "")
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState("")
  const input = useRef<HTMLInputElement>(null)

  async function pick(file?: File) {
    if (!file) return
    setError(""); setBusy(true)
    try {
      const blob = await shrink(file)
      const res = await fetch(`/api/upload?folder=${folder}`, { method: "POST", headers: { "Content-Type": "image/jpeg" }, body: blob })
      const data = await res.json().catch(() => ({}))
      if (!res.ok || !data.url) throw new Error(data.error || "Upload failed. Please try again.")
      setUrl(data.url)
    } catch (e) {
      setError((e as Error).message)
    } finally {
      setBusy(false)
      if (input.current) input.current.value = ""
    }
  }

  return (
    <div className="field photo-field">
      <span className="label">{label}</span>
      <input type="hidden" name={name} value={url} />
      <div className="photo-prev">{url ? <img src={url} alt="" /> : busy ? "Uploading…" : "No photo yet"}</div>
      <div className="row">
        <button type="button" className="btn ghost sm" disabled={busy} onClick={() => input.current?.click()}>{busy ? "Uploading…" : url ? "Change photo" : "Upload photo"}</button>
        {url && <button type="button" className="danger" onClick={() => setUrl("")}>Remove</button>}
      </div>
      <input ref={input} type="file" accept="image/*" hidden onChange={(e) => pick(e.target.files?.[0])} />
      {error && <p className="alert" style={{ margin: 0 }}>{error}</p>}
    </div>
  )
}

export function ConfirmButton({ children, message }: { children: React.ReactNode; message: string }) {
  return <button className="danger" onClick={(e) => { if (!confirm(message)) e.preventDefault() }}>{children}</button>
}

/** A select that saves as soon as it changes. */
export function AutoSelect({ name, value, options, label }: { name: string; value: string; options: [string, string][]; label: string }) {
  return (
    <select name={name} defaultValue={value} aria-label={label} onChange={(e) => e.currentTarget.form?.requestSubmit()}>
      {options.map(([v, t]) => <option key={v} value={v}>{t}</option>)}
    </select>
  )
}

export function PrintButton() {
  return <button type="button" className="btn ghost sm no-print" onClick={() => window.print()}>Print</button>
}
