-- Google Sheets Consumer (ADR 0017 / Event Deliveries): automated order & status sync to Google Sheets.
-- Subscribed to order.created, order.updated, and order status changes.
--
-- Additive: a new configuration table and one new built-in event consumer row; no existing row or value changes.

CREATE TABLE IF NOT EXISTS store_google_sheets_config (
  consumer_id TEXT PRIMARY KEY NOT NULL REFERENCES event_consumers(id) ON DELETE CASCADE,
  webhook_url TEXT,
  sheet_id TEXT,
  tab_name TEXT NOT NULL DEFAULT 'Orders',
  enabled INTEGER NOT NULL DEFAULT 1,
  sync_on_status_change INTEGER NOT NULL DEFAULT 1,
  last_synced_at TEXT,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

INSERT OR IGNORE INTO event_consumers (id, kind, name, enabled, subscription, catalogue_version, settings, created_at, updated_at)
VALUES (
  'google-sheets',
  'google_sheets',
  'Google Sheets',
  1,
  '["order.created","order.updated","order.confirmed","order.unreachable","order.preparing","order.ready","order.cancelled"]',
  1,
  '{}',
  strftime('%Y-%m-%dT%H:%M:%fZ', 'now'),
  strftime('%Y-%m-%dT%H:%M:%fZ', 'now')
);
