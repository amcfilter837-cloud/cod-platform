-- Features 1, 2 & 3: Stop-Desk Auto-Pickup Reminder, 1-Click Post-Purchase Upsell, and Pixel Guard
CREATE TABLE IF NOT EXISTS product_upsells (
  product_id TEXT PRIMARY KEY NOT NULL,
  enabled INTEGER NOT NULL DEFAULT 0,
  upsell_product_id TEXT,
  upsell_variant_id TEXT,
  upsell_price_dzd INTEGER NOT NULL DEFAULT 0,
  upsell_headline TEXT,
  upsell_timer_seconds INTEGER NOT NULL DEFAULT 300,
  updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS pickup_reminders (
  id TEXT PRIMARY KEY NOT NULL,
  order_id TEXT NOT NULL,
  idempotency_key TEXT NOT NULL UNIQUE,
  tracking_number TEXT,
  desk_location TEXT,
  sent_at TEXT NOT NULL
);

ALTER TABLE orders ADD COLUMN is_duplicate_suspect INTEGER NOT NULL DEFAULT 0;
ALTER TABLE orders ADD COLUMN suppress_ad_pixel INTEGER NOT NULL DEFAULT 0;
