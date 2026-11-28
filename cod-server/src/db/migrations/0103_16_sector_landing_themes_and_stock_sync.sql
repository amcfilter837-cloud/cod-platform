-- 0103_16_sector_landing_themes_and_stock_sync.sql
-- 16 Specialized Algerian Commercial Sector Themes + Unified Stock Synchronization Policies.

ALTER TABLE landing_pages ADD COLUMN sector_key TEXT NOT NULL DEFAULT 'apparel_kids_workwear';
ALTER TABLE landing_pages ADD COLUMN stock_sync_policy TEXT NOT NULL DEFAULT 'realtime_variant';

CREATE INDEX IF NOT EXISTS idx_landing_pages_sector_key ON landing_pages(sector_key);

CREATE TABLE IF NOT EXISTS product_sector_policies (
  product_id TEXT PRIMARY KEY REFERENCES products(id) ON DELETE CASCADE,
  sector_key TEXT NOT NULL DEFAULT 'apparel_kids_workwear',
  stock_sync_policy TEXT NOT NULL DEFAULT 'realtime_variant' CHECK(stock_sync_policy IN ('realtime_variant', 'bulk_moq', 'rfq_on_approve', 'service_no_stock')),
  selling_mode TEXT NOT NULL DEFAULT 'direct_cod' CHECK(selling_mode IN ('direct_cod', 'wholesale_tiered', 'quote_rfq', 'service_booking')),
  min_order_qty INTEGER NOT NULL DEFAULT 1,
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);
