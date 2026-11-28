-- WhatsApp Automation (ADR 0017 / Event Deliveries): automated order confirmation,
-- shipment dispatch notifications, and abandoned cart recovery over WhatsApp.
--
-- Additive: one column on abandoned_orders, one new configuration table, and
-- one new built-in event consumer row; no existing row or value changes.

ALTER TABLE abandoned_orders ADD COLUMN recovery_sent_at TEXT;

CREATE TABLE IF NOT EXISTS store_whatsapp_automation_config (
  id TEXT PRIMARY KEY NOT NULL,
  provider TEXT NOT NULL DEFAULT 'meta',
  phone_number_id TEXT,
  access_token TEXT,
  api_endpoint TEXT,
  instance_id TEXT,
  order_created_enabled INTEGER NOT NULL DEFAULT 1,
  shipment_dispatched_enabled INTEGER NOT NULL DEFAULT 1,
  abandoned_recovery_enabled INTEGER NOT NULL DEFAULT 1,
  templates_json TEXT NOT NULL,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

INSERT OR IGNORE INTO event_consumers (id, kind, name, enabled, subscription, catalogue_version, settings, created_at, updated_at)
VALUES (
  'whatsapp',
  'whatsapp',
  'WhatsApp Notifications',
  1,
  '["order.created","shipment.handed_off","shipment.out_for_delivery"]',
  1,
  '{}',
  strftime('%Y-%m-%dT%H:%M:%fZ', 'now'),
  strftime('%Y-%m-%dT%H:%M:%fZ', 'now')
);
