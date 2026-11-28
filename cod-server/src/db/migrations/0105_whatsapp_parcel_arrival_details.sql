-- 0105_whatsapp_parcel_arrival_details.sql
-- Rich WhatsApp Parcel Arrival Notification settings and idempotent notification logs.

CREATE TABLE IF NOT EXISTS store_whatsapp_arrival_settings (
  store_id TEXT PRIMARY KEY REFERENCES stores(id) ON DELETE CASCADE,
  whatsapp_arrival_enabled INTEGER NOT NULL DEFAULT 1,
  whatsapp_arrival_trigger TEXT NOT NULL DEFAULT 'arrived_commune_desk' CHECK(whatsapp_arrival_trigger IN ('arrived_commune_desk', 'out_for_delivery', 'both')),
  whatsapp_arrival_template TEXT NOT NULL,
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);

CREATE TABLE IF NOT EXISTS whatsapp_notification_logs (
  id TEXT PRIMARY KEY,
  order_id TEXT NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  phone TEXT NOT NULL,
  event_type TEXT NOT NULL DEFAULT 'parcel_arrived_commune',
  message_body TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'sent' CHECK(status IN ('sent', 'failed')),
  idempotency_key TEXT NOT NULL UNIQUE,
  sent_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_wa_notif_logs_order ON whatsapp_notification_logs(order_id, sent_at);
