import type { Metadata } from "next"
import { RichEditor } from "@/components/admin/rich-editor"
import { plainText } from "@/lib/rich"
import { ActionForm, ConfirmButton } from "@/components/admin/forms"
import { deleteNotice, sendNotice } from "@/lib/admin-actions"
import { sql } from "@/lib/db"
import { getSettings } from "@/lib/settings"

export const metadata: Metadata = { title: "Notifications" }

type Sent = { id: number; title: string; body: string; link: string; created_at: string }

export default async function Notifications({ searchParams }: { searchParams: Promise<{ sent?: string }> }) {
  const [s, sp, sent, [count]] = await Promise.all([
    getSettings(),
    searchParams,
    sql<Sent[]>`SELECT id, title, body, link, created_at FROM notifications WHERE customer_id IS NULL ORDER BY created_at DESC LIMIT 50`,
    sql<{ n: number }[]>`SELECT count(*)::int AS n FROM customers`,
  ])
  const when = (d: string) => new Intl.DateTimeFormat(s.locale, { day: "numeric", month: "short", hour: "numeric", minute: "2-digit", timeZone: s.timezone }).format(new Date(d))
  return (
    <>
      <div className="adm-head">
        <div>
          <h1>Notifications</h1>
          <p>Send a message to all {count.n} customer{count.n === 1 ? "" : "s"} with an account. It shows under the bell in the app. Customers also get a notification on their own when a booking is received, paid, confirmed, ready and delivered.</p>
        </div>
      </div>
      {sp.sent && <p className="ok">Sent to everyone.</p>}
      <div className="card pad">
        <ActionForm action={sendNotice} submit="Send to everyone">
          <div className="field"><label htmlFor="title">Title</label><input id="title" name="title" required maxLength={120} placeholder="This Saturday's menu is up!" /></div>
          <div className="field"><label>Message</label><RichEditor compact name="body" label="Message" initial="" placeholder="Jollof, ofada and a new green smoothie. Book before Friday night." /></div>
          <div className="field"><label htmlFor="link">Link <span className="hint">(optional, e.g. /menu or /watch)</span></label><input id="link" name="link" placeholder="/menu" /></div>
        </ActionForm>
      </div>
      <h2 style={{ margin: "2rem 0 .75rem", fontSize: "1.2rem" }}>Sent</h2>
      {sent.length === 0 ? <div className="empty">Nothing sent yet.</div> : (
        <div className="list">
          {sent.map((n) => (
            <div key={n.id} className="item" style={{ cursor: "default" }}>
              <span><b>{n.title}</b><span className="meta">{when(n.created_at)}{n.body ? ` · ${plainText(n.body)}` : ""}{n.link ? ` · ${n.link}` : ""}</span></span>
              <form action={deleteNotice}><input type="hidden" name="id" value={n.id} /><ConfirmButton message="Delete this notification for everyone?">Delete</ConfirmButton></form>
            </div>
          ))}
        </div>
      )}
    </>
  )
}
