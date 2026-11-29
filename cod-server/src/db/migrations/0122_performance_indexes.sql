-- Composite D1 indexes for high-frequency storefront, variant, and order queries

CREATE INDEX IF NOT EXISTS idx_landing_pages_slug_status
  ON landing_pages(slug, status);

CREATE INDEX IF NOT EXISTS idx_landing_pages_home_order
  ON landing_pages(show_on_store_home, home_display_order);

CREATE INDEX IF NOT EXISTS idx_products_handle_status
  ON products(handle, status);

CREATE INDEX IF NOT EXISTS idx_product_variants_lookup
  ON product_variants(product_id, active, is_default);

CREATE INDEX IF NOT EXISTS idx_orders_status_created
  ON orders(status, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_orders_phone
  ON orders(phone);

CREATE INDEX IF NOT EXISTS idx_abandoned_orders_status_created
  ON abandoned_orders(status, created_at DESC);
