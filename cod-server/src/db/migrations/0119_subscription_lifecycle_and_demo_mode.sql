-- Add 1-year subscription lifecycle & demo sandbox columns to store_settings

ALTER TABLE store_settings
  ADD COLUMN client_slug TEXT NOT NULL DEFAULT 'demo';

ALTER TABLE store_settings
  ADD COLUMN subscription_plan TEXT NOT NULL DEFAULT 'annual_pro';

ALTER TABLE store_settings
  ADD COLUMN subscription_status TEXT NOT NULL DEFAULT 'active';

ALTER TABLE store_settings
  ADD COLUMN subscription_started_at TEXT;

ALTER TABLE store_settings
  ADD COLUMN subscription_expires_at TEXT;

ALTER TABLE store_settings
  ADD COLUMN agency_whatsapp TEXT NOT NULL DEFAULT '';
