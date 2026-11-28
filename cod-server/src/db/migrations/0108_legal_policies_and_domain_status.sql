CREATE TABLE IF NOT EXISTS store_settings (
  store_id TEXT PRIMARY KEY NOT NULL REFERENCES stores(id) ON DELETE CASCADE,
  privacy_policy TEXT NOT NULL DEFAULT '',
  return_exchange_policy TEXT NOT NULL DEFAULT '',
  terms_of_service TEXT NOT NULL DEFAULT '',
  about_us TEXT NOT NULL DEFAULT '',
  contact_phone TEXT NOT NULL DEFAULT '',
  contact_email TEXT NOT NULL DEFAULT '',
  business_address TEXT NOT NULL DEFAULT '',
  return_window_days INTEGER NOT NULL DEFAULT 7,
  custom_domain TEXT,
  domain_status TEXT NOT NULL DEFAULT 'pending_dns',
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);
