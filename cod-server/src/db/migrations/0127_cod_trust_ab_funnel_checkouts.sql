CREATE TABLE IF NOT EXISTS abandoned_checkouts (
  id TEXT PRIMARY KEY NOT NULL,
  store_id TEXT NOT NULL,
  product_id TEXT,
  landing_page_slug TEXT,
  template_variant TEXT,
  customer_name TEXT,
  customer_phone TEXT NOT NULL,
  wilaya_code TEXT,
  delivery_mode TEXT,
  total_dzd REAL,
  recovered_at TEXT,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);

CREATE INDEX IF NOT EXISTS idx_abandoned_checkouts_store_created
  ON abandoned_checkouts (store_id, created_at);
CREATE INDEX IF NOT EXISTS idx_abandoned_checkouts_phone
  ON abandoned_checkouts (customer_phone);

CREATE TABLE IF NOT EXISTS template_ab_tests (
  id TEXT PRIMARY KEY NOT NULL,
  store_id TEXT NOT NULL,
  target_type TEXT NOT NULL CHECK (target_type IN ('storefront', 'landing_page')),
  target_id TEXT,
  variant_a_template TEXT NOT NULL,
  variant_b_template TEXT NOT NULL,
  traffic_split INTEGER NOT NULL DEFAULT 50,
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'completed')),
  winner_template TEXT,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);

CREATE INDEX IF NOT EXISTS idx_template_ab_tests_store_status
  ON template_ab_tests (store_id, status);

CREATE TABLE IF NOT EXISTS template_funnel_events (
  id TEXT PRIMARY KEY NOT NULL,
  store_id TEXT NOT NULL,
  ab_test_id TEXT REFERENCES template_ab_tests(id) ON DELETE SET NULL,
  template_variant TEXT NOT NULL,
  event_type TEXT NOT NULL CHECK (event_type IN ('view', 'motion_interact', 'phone_start', 'purchase')),
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);

CREATE INDEX IF NOT EXISTS idx_template_funnel_events_test_variant
  ON template_funnel_events (ab_test_id, template_variant, event_type);
CREATE INDEX IF NOT EXISTS idx_template_funnel_events_store_created
  ON template_funnel_events (store_id, created_at);

ALTER TABLE orders ADD COLUMN capi_event_id TEXT;
