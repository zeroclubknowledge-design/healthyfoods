-- Meal details for the meal page, and how many portions the chef cooks of each meal on a Saturday.
ALTER TABLE meals ADD COLUMN IF NOT EXISTS ingredients text NOT NULL DEFAULT '';
ALTER TABLE meals ADD COLUMN IF NOT EXISTS allergens text NOT NULL DEFAULT '';
ALTER TABLE meals ADD COLUMN IF NOT EXISTS serving text NOT NULL DEFAULT '';
ALTER TABLE meals ADD COLUMN IF NOT EXISTS spice smallint NOT NULL DEFAULT 0 CHECK (spice BETWEEN 0 AND 3);  -- 0 not shown, 1 mild, 2 medium, 3 hot

-- NULL means no limit.
ALTER TABLE week_meals ADD COLUMN IF NOT EXISTS portions integer CHECK (portions IS NULL OR portions >= 0);
CREATE INDEX IF NOT EXISTS booking_items_meal_idx ON booking_items (meal_id);
