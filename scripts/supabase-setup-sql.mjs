// Builds supabase/setup.sql: every migration in order, each recorded in Prisma's migration table
// (so later builds see them as already applied), then row-level security switched on for every
// table so Supabase's public API keys cannot read or change any data. The app itself connects as
// the database owner and is unaffected. Run: node scripts/supabase-setup-sql.mjs
import { createHash, randomUUID } from "node:crypto"
import { mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs"

const dirs = readdirSync("migrations", { withFileTypes: true }).filter((d) => d.isDirectory()).map((d) => d.name).sort()
const out = [
  "-- Healthy Foods: database setup for a NEW, empty Supabase project.",
  "-- Paste all of this into Supabase > SQL Editor and press Run. Run it once only.",
  "-- Generated from the migrations folder by scripts/supabase-setup-sql.mjs.",
  "",
  `CREATE TABLE IF NOT EXISTS "_prisma_migrations" (
    "id"                    VARCHAR(36) PRIMARY KEY NOT NULL,
    "checksum"              VARCHAR(64) NOT NULL,
    "finished_at"           TIMESTAMPTZ,
    "migration_name"        VARCHAR(255) NOT NULL,
    "logs"                  TEXT,
    "rolled_back_at"        TIMESTAMPTZ,
    "started_at"            TIMESTAMPTZ NOT NULL DEFAULT now(),
    "applied_steps_count"   INTEGER NOT NULL DEFAULT 0
);`,
]
for (const name of dirs) {
  const sql = readFileSync(`migrations/${name}/migration.sql`)
  const checksum = createHash("sha256").update(sql).digest("hex")
  out.push("", `-- ===== ${name} =====`, sql.toString("utf8").trim(),
    `INSERT INTO "_prisma_migrations" ("id", "checksum", "finished_at", "migration_name", "applied_steps_count") VALUES ('${randomUUID()}', '${checksum}', now(), '${name}', 1);`)
}
out.push("", "-- ===== Lock tables away from Supabase's public API (the app connects directly) =====",
`DO $$
DECLARE t record;
BEGIN
  FOR t IN SELECT tablename FROM pg_tables WHERE schemaname = 'public' LOOP
    EXECUTE format('ALTER TABLE public.%I ENABLE ROW LEVEL SECURITY', t.tablename);
  END LOOP;
END $$;`, "")
mkdirSync("supabase", { recursive: true })
writeFileSync("supabase/setup.sql", out.join("\n"))
console.log(`supabase/setup.sql: ${dirs.length} migrations`)
