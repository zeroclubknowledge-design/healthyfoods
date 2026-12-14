-- Healthy Foods: run this once in Supabase > SQL Editor > New query > paste > Run.
-- Step 1 removes the tables of the old (heavy) app. Step 2 creates the new, small set.
-- WARNING: step 1 deletes the old app's data (it only had test data).

-- STEP 1: remove the old app's tables
DO $$
DECLARE t record;
BEGIN
  FOR t IN SELECT tablename FROM pg_tables WHERE schemaname = 'public'
    AND tablename NOT IN ('admins','settings','meals','weeks','week_meals','bookings','booking_items','episodes','posts','customers','notifications','schema_migrations') LOOP
    EXECUTE format('DROP TABLE IF EXISTS public.%I CASCADE', t.tablename);
  END LOOP;
  FOR t IN SELECT typname FROM pg_type ty JOIN pg_namespace n ON n.oid = ty.typnamespace WHERE n.nspname = 'public' AND ty.typtype = 'e' LOOP
    EXECUTE format('DROP TYPE IF EXISTS public.%I CASCADE', t.typname);
  END LOOP;
END $$;

-- STEP 2: the new tables
-- Healthy Foods: the whole database. Applied automatically by scripts/migrate.mjs on every build
-- (only once), or paste it into Supabase > SQL Editor yourself.

CREATE TABLE IF NOT EXISTS admins (
  id            bigserial PRIMARY KEY,
  name          text NOT NULL,
  email         text NOT NULL UNIQUE,
  password_hash text NOT NULL,
  created_at    timestamptz NOT NULL DEFAULT now()
);

-- One row (id = 1): shop details, payment instructions, delivery.
CREATE TABLE IF NOT EXISTS settings (
  id                   int PRIMARY KEY DEFAULT 1 CHECK (id = 1),
  shop_name            text NOT NULL DEFAULT 'Healthy Foods',
  tagline              text NOT NULL DEFAULT 'Fresh meals, cooked every Saturday.',
  phone                text NOT NULL DEFAULT '',
  whatsapp             text NOT NULL DEFAULT '',
  email                text NOT NULL DEFAULT '',
  address              text NOT NULL DEFAULT '',
  instagram            text NOT NULL DEFAULT '',
  tiktok               text NOT NULL DEFAULT '',
  facebook             text NOT NULL DEFAULT '',
  youtube_channel      text NOT NULL DEFAULT '',
  founder_name         text NOT NULL DEFAULT 'Chef Beauty',
  founder_title        text NOT NULL DEFAULT 'Founder of Healthy Foods',
  founder_bio          text NOT NULL DEFAULT 'Every Saturday I cook fresh, wholesome meals for families across the city. Follow along as I cook live, share my recipes and show you exactly what goes into your food.',
  founder_photo_url    text NOT NULL DEFAULT '',
  timezone             text NOT NULL DEFAULT 'Africa/Lagos',
  currency             text NOT NULL DEFAULT 'NGN',
  locale               text NOT NULL DEFAULT 'en-NG',
  delivery_enabled     boolean NOT NULL DEFAULT true,
  delivery_fee         integer NOT NULL DEFAULT 0,          -- minor units (kobo)
  delivery_areas       text NOT NULL DEFAULT '',
  pickup_enabled       boolean NOT NULL DEFAULT true,
  pickup_note          text NOT NULL DEFAULT '',
  bank_name            text NOT NULL DEFAULT '',
  account_name         text NOT NULL DEFAULT '',
  account_number       text NOT NULL DEFAULT '',
  payment_note         text NOT NULL DEFAULT 'Pay by bank transfer and send your receipt on WhatsApp, or pay on delivery.',
  updated_at           timestamptz NOT NULL DEFAULT now()
);
INSERT INTO settings (id) VALUES (1) ON CONFLICT (id) DO NOTHING;

CREATE TABLE IF NOT EXISTS meals (
  id           bigserial PRIMARY KEY,
  name         text NOT NULL,
  description  text NOT NULL DEFAULT '',
  category     text NOT NULL DEFAULT 'Meals',
  price        integer NOT NULL CHECK (price >= 0),         -- minor units (kobo)
  photo_url    text NOT NULL DEFAULT '',
  available    boolean NOT NULL DEFAULT true,
  sort_order   integer NOT NULL DEFAULT 0,
  created_at   timestamptz NOT NULL DEFAULT now(),
  updated_at   timestamptz NOT NULL DEFAULT now()
);

-- A Saturday cook day and the meals on it. Customers book Monday 00:00 until Saturday 00:00 (shop time).
CREATE TABLE IF NOT EXISTS weeks (
  id          bigserial PRIMARY KEY,
  cook_date   date NOT NULL UNIQUE,
  note        text NOT NULL DEFAULT '',
  published   boolean NOT NULL DEFAULT false,
  created_at  timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS week_meals (
  week_id  bigint NOT NULL REFERENCES weeks(id) ON DELETE CASCADE,
  meal_id  bigint NOT NULL REFERENCES meals(id) ON DELETE CASCADE,
  PRIMARY KEY (week_id, meal_id)
);

CREATE TABLE IF NOT EXISTS bookings (
  id              bigserial PRIMARY KEY,
  ref             text NOT NULL UNIQUE,
  week_id         bigint NOT NULL REFERENCES weeks(id) ON DELETE RESTRICT,
  customer_name   text NOT NULL,
  phone           text NOT NULL,
  email           text NOT NULL DEFAULT '',
  fulfilment      text NOT NULL CHECK (fulfilment IN ('delivery', 'pickup')),
  address         text NOT NULL DEFAULT '',
  notes           text NOT NULL DEFAULT '',
  subtotal        integer NOT NULL,
  delivery_fee    integer NOT NULL DEFAULT 0,
  total           integer NOT NULL,
  payment_status  text NOT NULL DEFAULT 'unpaid' CHECK (payment_status IN ('unpaid', 'paid')),
  status          text NOT NULL DEFAULT 'new' CHECK (status IN ('new', 'confirmed', 'ready', 'delivered', 'cancelled')),
  created_at      timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS bookings_week_idx ON bookings (week_id, created_at);
CREATE TABLE IF NOT EXISTS booking_items (
  id          bigserial PRIMARY KEY,
  booking_id  bigint NOT NULL REFERENCES bookings(id) ON DELETE CASCADE,
  meal_id     bigint REFERENCES meals(id) ON DELETE SET NULL,
  meal_name   text NOT NULL,
  unit_price  integer NOT NULL,
  quantity    integer NOT NULL CHECK (quantity BETWEEN 1 AND 50),
  note        text NOT NULL DEFAULT ''
);
CREATE INDEX IF NOT EXISTS booking_items_booking_idx ON booking_items (booking_id);

CREATE TABLE IF NOT EXISTS episodes (
  id            bigserial PRIMARY KEY,
  title         text NOT NULL,
  youtube_url   text NOT NULL,
  is_live       boolean NOT NULL DEFAULT false,              -- shows a LIVE badge on the home page
  summary       text NOT NULL DEFAULT '',
  ingredients   text NOT NULL DEFAULT '',
  steps         text NOT NULL DEFAULT '',
  meal_id       bigint REFERENCES meals(id) ON DELETE SET NULL,
  published     boolean NOT NULL DEFAULT false,
  published_at  timestamptz,
  created_at    timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS posts (
  id            bigserial PRIMARY KEY,
  slug          text NOT NULL UNIQUE,
  title         text NOT NULL,
  excerpt       text NOT NULL DEFAULT '',
  cover_url     text NOT NULL DEFAULT '',
  body          text NOT NULL DEFAULT '',                    -- Markdown
  published     boolean NOT NULL DEFAULT false,
  published_at  timestamptz,
  created_at    timestamptz NOT NULL DEFAULT now(),
  updated_at    timestamptz NOT NULL DEFAULT now()
);

-- Supabase exposes the public schema through its API keys. Lock every table: only this app,
-- which connects with the database password, can read or write.
DO $$
DECLARE t record;
BEGIN
  FOR t IN SELECT tablename FROM pg_tables WHERE schemaname = 'public' LOOP
    EXECUTE format('ALTER TABLE public.%I ENABLE ROW LEVEL SECURITY', t.tablename);
  END LOOP;
END $$;

CREATE TABLE IF NOT EXISTS schema_migrations (name text PRIMARY KEY, applied_at timestamptz NOT NULL DEFAULT now());
ALTER TABLE schema_migrations ENABLE ROW LEVEL SECURITY;

-- Customer accounts (sql/002_customers.sql)
-- Customer accounts: optional. Guests can still book without one.
CREATE TABLE IF NOT EXISTS customers (
  id            bigserial PRIMARY KEY,
  name          text NOT NULL,
  email         text NOT NULL UNIQUE,
  phone         text NOT NULL DEFAULT '',
  address       text NOT NULL DEFAULT '',
  password_hash text NOT NULL,
  created_at    timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE bookings ADD COLUMN IF NOT EXISTS customer_id bigint REFERENCES customers(id) ON DELETE SET NULL;
CREATE INDEX IF NOT EXISTS bookings_customer_idx ON bookings (customer_id, created_at DESC);
ALTER TABLE customers ENABLE ROW LEVEL SECURITY;

-- Profile photos and notifications (sql/003_notifications.sql)
-- Profile photos and notifications for customers.
ALTER TABLE customers ADD COLUMN IF NOT EXISTS photo_url text NOT NULL DEFAULT '';
ALTER TABLE customers ADD COLUMN IF NOT EXISTS notifications_seen_at timestamptz NOT NULL DEFAULT now();

-- customer_id NULL means a message from the admin to every customer.
CREATE TABLE IF NOT EXISTS notifications (
  id          bigserial PRIMARY KEY,
  customer_id bigint REFERENCES customers(id) ON DELETE CASCADE,
  booking_id  bigint REFERENCES bookings(id) ON DELETE CASCADE,
  kind        text NOT NULL DEFAULT 'message',
  title       text NOT NULL,
  body        text NOT NULL DEFAULT '',
  link        text NOT NULL DEFAULT '',
  created_at  timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS notifications_customer_idx ON notifications (customer_id, created_at DESC);
ALTER TABLE notifications ENABLE ROW LEVEL SECURITY;
-- Meal details and portions (sql/004_meal_details.sql)
-- Meal details for the meal page, and how many portions the chef cooks of each meal on a Saturday.
ALTER TABLE meals ADD COLUMN IF NOT EXISTS ingredients text NOT NULL DEFAULT '';
ALTER TABLE meals ADD COLUMN IF NOT EXISTS allergens text NOT NULL DEFAULT '';
ALTER TABLE meals ADD COLUMN IF NOT EXISTS serving text NOT NULL DEFAULT '';
ALTER TABLE meals ADD COLUMN IF NOT EXISTS spice smallint NOT NULL DEFAULT 0 CHECK (spice BETWEEN 0 AND 3);  -- 0 not shown, 1 mild, 2 medium, 3 hot

-- NULL means no limit.
ALTER TABLE week_meals ADD COLUMN IF NOT EXISTS portions integer CHECK (portions IS NULL OR portions >= 0);
CREATE INDEX IF NOT EXISTS booking_items_meal_idx ON booking_items (meal_id);

INSERT INTO schema_migrations (name) VALUES ('001_init.sql'), ('002_customers.sql'), ('003_notifications.sql'), ('004_meal_details.sql') ON CONFLICT DO NOTHING;
