// Prints the SQL that creates (or resets) an admin login, to paste into Supabase > SQL Editor.
// Usage: node scripts/admin-sql.mjs "admin@email" "the password" ["Name"]
import { randomBytes, scryptSync } from "node:crypto"

const [email, password, name = "Admin"] = process.argv.slice(2)
if (!email || !password) {
  console.error('Usage: node scripts/admin-sql.mjs "admin@email" "password" ["Name"]')
  process.exit(1)
}
const salt = randomBytes(16)
const hash = scryptSync(password, salt, 32, { N: 16384, r: 8, p: 1 })
const stored = ["scrypt", 16384, 8, 1, salt.toString("base64"), hash.toString("base64")].join("$")
const q = (s) => "'" + String(s).replace(/'/g, "''") + "'"
console.log(
  `INSERT INTO admins (name, email, password_hash) VALUES (${q(name)}, ${q(email.trim().toLowerCase())}, ${q(stored)})\n` +
  "ON CONFLICT (email) DO UPDATE SET password_hash = EXCLUDED.password_hash, name = EXCLUDED.name;",
)
