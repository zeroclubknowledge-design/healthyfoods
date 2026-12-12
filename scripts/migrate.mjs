// Applies sql/*.sql in name order, each once, recording them in schema_migrations.
// Uses DIRECT_URL if set (Supabase session pooler), otherwise DATABASE_URL.
import { readdirSync, readFileSync, existsSync } from "node:fs"
import postgres from "postgres"

for (const file of [".env.local", ".env"]) {
  if (existsSync(file)) try { process.loadEnvFile(file) } catch {}
}
const url = process.env.DIRECT_URL?.trim() || process.env.DATABASE_URL?.trim()
if (!url) {
  if (process.env.VERCEL) {
    console.error("DATABASE_URL is not set. Add it in Vercel > Settings > Environment Variables.")
    process.exit(1)
  }
  console.log("migrate: no DATABASE_URL, skipping")
  process.exit(0)
}

const sql = postgres(url, { prepare: false, max: 1, onnotice: () => {}, connect_timeout: 20 })
try {
  await sql`CREATE TABLE IF NOT EXISTS schema_migrations (name text PRIMARY KEY, applied_at timestamptz NOT NULL DEFAULT now())`
  await sql`ALTER TABLE schema_migrations ENABLE ROW LEVEL SECURITY`
  const done = new Set((await sql`SELECT name FROM schema_migrations`).map((r) => r.name))
  const files = readdirSync("sql").filter((f) => f.endsWith(".sql")).sort()
  for (const file of files) {
    if (done.has(file)) continue
    const text = readFileSync(`sql/${file}`, "utf8")
    await sql.begin(async (tx) => {
      await tx.unsafe(text)
      await tx`INSERT INTO schema_migrations (name) VALUES (${file})`
    })
    console.log(`migrate: applied ${file}`)
  }
  console.log("migrate: database is up to date")
} catch (error) {
  console.error("migrate failed:", error?.message || error)
  process.exitCode = 1
} finally {
  await sql.end({ timeout: 5 })
}
