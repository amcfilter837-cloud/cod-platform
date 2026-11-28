-- Multi-Channel Server-Side Ad Tracking (TikTok Events API & Snapchat CAPI)
-- and Customer Retargeting Broadcast Engine.

ALTER TABLE orders ADD COLUMN ttclid TEXT;
ALTER TABLE orders ADD COLUMN sccid TEXT;

CREATE TABLE IF NOT EXISTS ad_channel_configs (
  id TEXT PRIMARY KEY NOT NULL,
  channel TEXT NOT NULL UNIQUE CHECK (channel IN ('tiktok', 'snapchat')),
  pixel_id TEXT NOT NULL DEFAULT '',
  access_token TEXT NOT NULL DEFAULT '',
  test_event_code TEXT,
  trigger_on TEXT NOT NULL DEFAULT 'order_created' CHECK (trigger_on IN ('order_created', 'order_confirmed', 'order_delivered')),
  enabled INTEGER NOT NULL DEFAULT 0,
  updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS marketing_broadcasts (
  id TEXT PRIMARY KEY NOT NULL,
  name TEXT NOT NULL,
  segment TEXT NOT NULL CHECK (segment IN ('delivered_buyers', 'repeat_vips', 'wilaya', 'abandoned_unrecovered')),
  wilaya_id INTEGER,
  channel TEXT NOT NULL CHECK (channel IN ('whatsapp', 'sms')),
  message_template TEXT NOT NULL,
  coupon_id TEXT,
  coupon_code TEXT,
  discount_percent INTEGER NOT NULL DEFAULT 0,
  total_recipients INTEGER NOT NULL DEFAULT 0,
  sent_count INTEGER NOT NULL DEFAULT 0,
  failed_count INTEGER NOT NULL DEFAULT 0,
  status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'sending', 'completed', 'failed')),
  created_at TEXT NOT NULL,
  completed_at TEXT
);

CREATE TABLE IF NOT EXISTS broadcast_recipients (
  id TEXT PRIMARY KEY NOT NULL,
  broadcast_id TEXT NOT NULL REFERENCES marketing_broadcasts(id) ON DELETE CASCADE,
  customer_name TEXT NOT NULL,
  phone TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'sent', 'failed')),
  error TEXT,
  sent_at TEXT
);

CREATE INDEX IF NOT EXISTS idx_broadcast_recipients_broadcast_id ON broadcast_recipients (broadcast_id, status);

INSERT OR IGNORE INTO event_consumers (id, kind, name, enabled, subscription, catalogue_version, settings, created_at, updated_at)
VALUES (
  'tiktok-capi',
  'tiktok_capi',
  'TikTok Events API',
  1,
  '["order.created","order.confirmed","shipment.delivered"]',
  1,
  '{}',
  strftime('%Y-%m-%dT%H:%M:%fZ', 'now'),
  strftime('%Y-%m-%dT%H:%M:%fZ', 'now')
);

INSERT OR IGNORE INTO event_consumers (id, kind, name, enabled, subscription, catalogue_version, settings, created_at, updated_at)
VALUES (
  'snapchat-capi',
  'snapchat_capi',
  'Snapchat CAPI',
  1,
  '["order.created","order.confirmed","shipment.delivered"]',
  1,
  '{}',
  strftime('%Y-%m-%dT%H:%M:%fZ', 'now'),
  strftime('%Y-%m-%dT%H:%M:%fZ', 'now')
);
