-- 0101_anti_fake_order_shield.sql
-- 6-layer Anti-Fake-Order Shield: order risk scoring, quarantine, OTP, device/IP hashes, blacklist, and store settings.

ALTER TABLE orders ADD COLUMN risk_score INTEGER NOT NULL DEFAULT 0;
ALTER TABLE orders ADD COLUMN risk_reasons_json TEXT;
ALTER TABLE orders ADD COLUMN is_quarantined INTEGER NOT NULL DEFAULT 0;
ALTER TABLE orders ADD COLUMN otp_verified INTEGER NOT NULL DEFAULT 0;
ALTER TABLE orders ADD COLUMN device_hash TEXT;
ALTER TABLE orders ADD COLUMN ip_hash TEXT;
ALTER TABLE orders ADD COLUMN pixel_dispatched INTEGER NOT NULL DEFAULT 0;

CREATE INDEX IF NOT EXISTS idx_orders_quarantined ON orders(is_quarantined, created_at);
CREATE INDEX IF NOT EXISTS idx_orders_device_hash ON orders(device_hash, created_at);
CREATE INDEX IF NOT EXISTS idx_orders_ip_hash ON orders(ip_hash, created_at);

CREATE TABLE IF NOT EXISTS order_blacklist (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  entry_type TEXT NOT NULL CHECK(entry_type IN ('phone_hash', 'device_hash', 'ip_hash')),
  value_hash TEXT NOT NULL UNIQUE,
  masked_label TEXT NOT NULL,
  reason TEXT NOT NULL,
  auto_added INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);

CREATE INDEX IF NOT EXISTS idx_order_blacklist_type_hash ON order_blacklist(entry_type, value_hash);

CREATE TABLE IF NOT EXISTS store_antifraud_settings (
  store_id TEXT PRIMARY KEY REFERENCES stores(id) ON DELETE CASCADE,
  antifraud_mode TEXT NOT NULL DEFAULT 'smart_risk' CHECK(antifraud_mode IN ('smart_risk', 'strict_otp', 'off')),
  quarantine_threshold INTEGER NOT NULL DEFAULT 45,
  otp_challenge_threshold INTEGER NOT NULL DEFAULT 70,
  max_orders_per_hour_per_device INTEGER NOT NULL DEFAULT 2,
  block_foreign_ips INTEGER NOT NULL DEFAULT 0,
  auto_blacklist_retour_count INTEGER NOT NULL DEFAULT 3,
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);
