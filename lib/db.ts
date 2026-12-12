import postgres from "postgres"

declare global {
  // One pool per server process, across hot reloads.
  var __hfSql: postgres.Sql | undefined
}

function create() {
  const url = process.env.DATABASE_URL?.trim()
  if (!url) throw new Error("DATABASE_URL is not set")
  // prepare: false keeps it working through Supabase's transaction pooler (port 6543).
  // IDs are bigint columns; read them as plain numbers (they stay far below 2^53).
  const int8 = { to: 20, from: [20], parse: (x: string) => Number(x), serialize: (x: number) => String(x) }
  return postgres(url, { types: { int8 }, prepare: false, max: process.env.VERCEL ? 3 : 8, idle_timeout: 20, connect_timeout: 15, onnotice: () => {} })
}

export const sql: postgres.Sql = globalThis.__hfSql ?? (globalThis.__hfSql = create())
