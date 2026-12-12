/**
 * Supabase's session pooler (port 5432) allows only ~15 clients in total, and every serverless
 * instance holds its own. The transaction pooler on the same host (port 6543) shares connections
 * between clients, so on Vercel we always use that.
 */
export function runtimeDatabaseUrl(raw: string, serverless = Boolean(process.env.VERCEL)) {
  try {
    const u = new URL(raw)
    if (serverless && u.hostname.endsWith(".pooler.supabase.com") && (u.port === "5432" || u.port === "")) {
      u.port = "6543"
      return u.toString()
    }
  } catch {}
  return raw
}
