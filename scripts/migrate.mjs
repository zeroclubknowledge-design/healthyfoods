// Applies database migrations. Hosted Postgres such as Supabase gives two connection strings:
// a pooled one for the running app (DATABASE_URL) and a direct/session one that migrations need
// (DIRECT_URL). When DIRECT_URL is set, migrations use it; otherwise they use DATABASE_URL.
import { spawnSync } from "node:child_process"

const url = process.env.DIRECT_URL?.trim() || process.env.DATABASE_URL
const result = spawnSync("npx", ["prisma", "migrate", "deploy"], {
  stdio: "inherit",
  shell: process.platform === "win32",
  env: url ? { ...process.env, DATABASE_URL: url } : process.env,
})
process.exit(result.status ?? 1)
