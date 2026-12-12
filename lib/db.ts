import postgres from "postgres"
import { runtimeDatabaseUrl } from "./db-url"

declare global {
  // One pool per server process, across hot reloads.
  var __hfSql: postgres.Sql | undefined
}

function create() {
  const url = process.env.DATABASE_URL?.trim()
  if (!url) throw new Error("DATABASE_URL is not set")
  const serverless = Boolean(process.env.VERCEL)
  // IDs are bigint columns; read them as plain numbers (they stay far below 2^53).
  const int8 = { to: 20, from: [20], parse: (x: string) => Number(x), serialize: (x: number) => String(x) }
  // prepare: false is required by the transaction pooler.
  return postgres(runtimeDatabaseUrl(url, serverless), {
    types: { int8 }, prepare: false,
    // Enough connections that a page's parallel queries never queue on one connection: Supabase's
    // transaction pooler does not answer queries that are pipelined on a single connection.
    // (These are pooler clients; the pooler shares a few real database connections between them.)
    max: 12, idle_timeout: serverless ? 5 : 20, connect_timeout: 15, onnotice: () => {},
  })
}

export const sql: postgres.Sql = globalThis.__hfSql ?? (globalThis.__hfSql = create())
