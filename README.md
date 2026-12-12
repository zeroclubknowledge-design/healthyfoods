# Healthy Foods

Customers book meals Monday–Friday, pay by bank transfer (or on delivery), and Chef Beauty cooks and delivers on Saturday.
Also: a blog and YouTube videos (including live streams) that play inside the app.

- Shop: `/` · `/menu` · `/checkout` · `/order/HF-…` · `/track` · `/watch` · `/blog`
- Admin: `/admin` — bookings (paid / not paid, what to cook, deliveries), Saturday menus, meals with photos, blog, videos, settings.

Stack: Next.js + a small Postgres layer (`postgres`). Five runtime packages in total.

## Set up

1. Supabase > SQL Editor: run `supabase/setup.sql`, then the admin login SQL
   (create it with `node scripts/admin-sql.mjs "email" "password" "Name"`).
2. Vercel > Settings > Environment Variables: `DATABASE_URL`, `SESSION_SECRET`,
   and for photo uploads `SUPABASE_URL` + `SUPABASE_SERVICE_ROLE_KEY` (see `.env.example`).
3. Deploy. `npm run build` applies any new `sql/*.sql` files automatically.

Local: copy `.env.example` to `.env.local`, fill it in, `npm install`, `npm run dev`.
To try booking on a day it's closed, start with `HF_TEST_NOW=2026-12-16T10:00:00Z npm run dev` (development only).
