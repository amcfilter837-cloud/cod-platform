-- PWA Web Push Subscriptions & Event Consumer (Cloudflare Workers Web Crypto VAPID)

CREATE TABLE IF NOT EXISTS push_subscriptions (
  id TEXT PRIMARY KEY NOT NULL,
  user_id TEXT NOT NULL,
  endpoint TEXT NOT NULL UNIQUE,
  p256dh TEXT NOT NULL,
  auth TEXT NOT NULL,
  device_name TEXT,
  notify_new_order INTEGER NOT NULL DEFAULT 1,
  notify_delivered INTEGER NOT NULL DEFAULT 1,
  created_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_push_subscriptions_user_id ON push_subscriptions (user_id);

INSERT OR IGNORE INTO event_consumers (id, kind, name, enabled, subscription, catalogue_version, settings, created_at, updated_at)
VALUES (
  'web-push',
  'web_push',
  'Web Push Notifications',
  1,
  '["order.created","shipment.delivered"]',
  1,
  '{}',
  strftime('%Y-%m-%dT%H:%M:%fZ', 'now'),
  strftime('%Y-%m-%dT%H:%M:%fZ', 'now')
);
