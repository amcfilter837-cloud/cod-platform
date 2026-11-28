-- 0102_brand_showcase_and_marquee_settings.sql
-- Modern Brand Storefront Showcase: homepage landing page visibility, marquee items, and quick-order card mode.

ALTER TABLE landing_pages ADD COLUMN show_on_store_home INTEGER NOT NULL DEFAULT 1;
ALTER TABLE landing_pages ADD COLUMN home_display_order INTEGER NOT NULL DEFAULT 0;

CREATE INDEX IF NOT EXISTS idx_landing_pages_home_showcase
  ON landing_pages(status, show_on_store_home, home_display_order);

CREATE TABLE IF NOT EXISTS store_brand_showcase_settings (
  store_id TEXT PRIMARY KEY REFERENCES stores(id) ON DELETE CASCADE,
  marquee_items_json TEXT NOT NULL DEFAULT '[]',
  card_quick_order_mode TEXT NOT NULL DEFAULT 'instant_modal' CHECK(card_quick_order_mode IN ('instant_modal', 'open_landing_page')),
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);
