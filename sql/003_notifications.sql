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
