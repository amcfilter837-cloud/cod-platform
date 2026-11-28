-- Profit & Margin Tracking (COGS, Packaging, Ad Costs & Real Net Profit Analytics)
--
-- Additive: columns on products, product_variants, and order_products, plus
-- the ad_spend_entries table for advertising expenses.

ALTER TABLE products ADD COLUMN purchase_price_dzd INTEGER NOT NULL DEFAULT 0;
ALTER TABLE products ADD COLUMN packaging_cost_dzd INTEGER NOT NULL DEFAULT 0;
ALTER TABLE products ADD COLUMN estimated_ad_cost_dzd INTEGER NOT NULL DEFAULT 0;

ALTER TABLE product_variants ADD COLUMN purchase_price_dzd INTEGER;

ALTER TABLE order_products ADD COLUMN unit_purchase_price_dzd INTEGER NOT NULL DEFAULT 0;
ALTER TABLE order_products ADD COLUMN unit_packaging_cost_dzd INTEGER NOT NULL DEFAULT 0;

CREATE TABLE IF NOT EXISTS ad_spend_entries (
  id TEXT PRIMARY KEY NOT NULL,
  date TEXT NOT NULL,
  platform TEXT NOT NULL,
  product_id TEXT REFERENCES products(id) ON DELETE SET NULL,
  amount_dzd INTEGER NOT NULL DEFAULT 0,
  notes TEXT,
  created_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_ad_spend_date ON ad_spend_entries (date);
CREATE INDEX IF NOT EXISTS idx_ad_spend_product ON ad_spend_entries (product_id);
