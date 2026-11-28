-- Add ephemeral demo sandbox tracking columns & media cleanup table

ALTER TABLE products
  ADD COLUMN is_demo_seed INTEGER NOT NULL DEFAULT 0;

ALTER TABLE landing_pages
  ADD COLUMN is_demo_seed INTEGER NOT NULL DEFAULT 0;

ALTER TABLE product_categories
  ADD COLUMN is_demo_seed INTEGER NOT NULL DEFAULT 0;

ALTER TABLE promo_codes
  ADD COLUMN is_demo_seed INTEGER NOT NULL DEFAULT 0;

ALTER TABLE orders
  ADD COLUMN is_demo_seed INTEGER NOT NULL DEFAULT 0;

ALTER TABLE abandoned_orders
  ADD COLUMN is_demo_seed INTEGER NOT NULL DEFAULT 0;

ALTER TABLE store_settings
  ADD COLUMN last_demo_cleanup_at TEXT;

CREATE TABLE IF NOT EXISTS demo_ephemeral_media (
  id TEXT PRIMARY KEY NOT NULL,
  r2_key TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);
