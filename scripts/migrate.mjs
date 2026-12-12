// Applies sql/*.sql in name order, each once, recording them in schema_migrations.
// Uses DIRECT_URL if set, otherwise DATABASE_URL.
//
// If the database can't be reached (for example Supabase's "max clients reached" while an older
// deployment still holds connections), it retries a few times and then lets the build carry on:
// the tables can always be created by running supabase/setup.sql in the Supabase SQL editor.
import { readdirSync, readFileSync, existsSync } from "node:fs"
import postgres from "postgres"

for (const file of [".env.local", ".env"]) {
  if (existsSync(file)) try { process.loadEnvFile(file) } catch {}
}
let url = process.env.DIRECT_URL?.trim() || process.env.DATABASE_URL?.trim()
// On Vercel use Supabase's transaction pooler (6543): the session pooler (5432) caps clients at ~15.
try {
  const u = new URL(url)
  if (process.env.VERCEL && u.hostname.endsWith(".pooler.supabase.com") && (u.port === "5432" || u.port === "")) { u.port = "6543"; url = u.toString() }
} catch {}
if (!url) {
  if (process.env.VERCEL) {
    console.error("DATABASE_URL is not set. Add it in Vercel > Settings > Environment Variables.")
    process.exit(1)
  }
  console.log("migrate: no DATABASE_URL, skipping")
  process.exit(0)
}

const CONNECTION_TROUBLE = /EMAXCONN|max clients|too many|ECONNREFUSED|ETIMEDOUT|ENOTFOUND|CONNECT_TIMEOUT|connection|terminat/i

async function migrate() {
  const sql = postgres(url, { prepare: false, max: 1, idle_timeout: 1, onnotice: () => {}, connect_timeout: 20 })
  try {
    await sql`CREATE TABLE IF NOT EXISTS schema_migrations (name text PRIMARY KEY, applied_at timestamptz NOT NULL DEFAULT now())`
    await sql`ALTER TABLE schema_migrations ENABLE ROW LEVEL SECURITY`
    const done = new Set((await sql`SELECT name FROM schema_migrations`).map((r) => r.name))
    for (const file of readdirSync("sql").filter((f) => f.endsWith(".sql")).sort()) {
      if (done.has(file)) continue
      const text = readFileSync(`sql/${file}`, "utf8")
      await sql.begin(async (tx) => {
        await tx.unsafe(text)
        await tx`INSERT INTO schema_migrations (name) VALUES (${file})`
      })
      console.log(`migrate: applied ${file}`)
    }
    console.log("migrate: database is up to date")
  } finally {
    await sql.end({ timeout: 5 })
  }
}

for (let attempt = 1; ; attempt++) {
  try {
    await migrate()
    break
  } catch (error) {
    const message = String(error?.code || "") + " " + String(error?.message || error)
    if (!CONNECTION_TROUBLE.test(message)) {
      console.error("migrate failed:", message.trim())
      process.exit(1)
    }
    if (attempt >= 4) {
      console.warn(`migrate: could not reach the database (${message.trim()}).`)
      console.warn("migrate: continuing the build. If this is a new database, run supabase/setup.sql in the Supabase SQL editor.")
      break
    }
    console.warn(`migrate: database busy (${message.trim()}), retrying in ${attempt * 5}s…`)
    await new Promise((r) => setTimeout(r, attempt * 5000))
  }
}
