"use client"
import { useState } from "react"
import { youtubeEmbed, youtubeId } from "@/lib/youtube"

export function YoutubeField({ value }: { value?: string }) {
  const [link, setLink] = useState(value || "")
  const id = youtubeId(link)
  return (
    <div className="field">
      <label htmlFor="youtube_url">YouTube link</label>
      <input id="youtube_url" name="youtube_url" required value={link} onChange={(e) => setLink(e.target.value)} placeholder="https://youtu.be/…" inputMode="url" autoCapitalize="none" />
      <span className="hint">On YouTube press Share, then Copy, and paste it here. Live stream links work too.</span>
      {link && !id && <p className="alert" style={{ margin: 0 }}>That doesn’t look like a YouTube video link.</p>}
      {id && <div className="player" style={{ maxWidth: 520, marginTop: ".4rem" }}><iframe src={youtubeEmbed(id)} title="Preview" allowFullScreen /></div>}
    </div>
  )
}
