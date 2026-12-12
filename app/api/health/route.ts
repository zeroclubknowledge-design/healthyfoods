import postgres from "postgres"
import { runtimeDatabaseUrl } from "@/lib/db-url"

export const dynamic = "force-dynamic"

/** Database check: tries a fresh connection and the shared one, and reports timing or the error (never the password). */
export async function GET() {
  const raw = process.env.DATABASE_URL?.trim() || ""
  const url = runtimeDatabaseUrl(raw)
  let where = "not set"
  try { const u = new URL(url); where = `${u.hostname}:${u.port || "5432"}` } catch {}
  const report: Record<string, unknown> = { database: where, vercel: Boolean(process.env.VERCEL) }

  const timed = async (label: string, run: () => Promise<unknown>) => {
    const t = Date.now()
    try {
      await Promise.race([run(), new Promise((_, no) => setTimeout(() => no(new Error("no answer after 8s")), 8000))])
      report[label] = `ok in ${Date.now() - t}ms`
    } catch (e) {
      const err = e as { code?: string; message?: string }
      report[label] = `failed after ${Date.now() - t}ms: ${err.code ?? ""} ${String(err.message ?? e).replace(raw, "[url]").slice(0, 300)}`
    }
  }

  const fresh = postgres(url, { prepare: false, max: 1, connect_timeout: 8, idle_timeout: 1, onnotice: () => {} })
  await timed("fresh_connection", () => fresh`SELECT 1`)
  await timed("tables", () => fresh`SELECT count(*) FROM settings`)
  fresh.end({ timeout: 1 }).catch(() => {})
  const one = postgres(url, { prepare: false, max: 1, connect_timeout: 8, idle_timeout: 1, onnotice: () => {} })
  await timed("parallel_on_one_connection", () => Promise.all([1, 2, 3, 4].map(() => one`SELECT 1`)))
  one.end({ timeout: 1 }).catch(() => {})
  const many = postgres(url, { prepare: false, max: 6, connect_timeout: 8, idle_timeout: 1, onnotice: () => {} })
  await timed("parallel_on_many_connections", () => Promise.all([1, 2, 3, 4].map(() => many`SELECT 1`)))
  many.end({ timeout: 1 }).catch(() => {})
  await timed("shared_pool", async () => { const { sql } = await import("@/lib/db"); await sql`SELECT 1` })
  return Response.json(report, { headers: { "Cache-Control": "no-store" } })
}
