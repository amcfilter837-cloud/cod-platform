-- Features 4, 5 & 6: Wilaya Retour Shield + Optional BaridiMob / CCP Prepayment
CREATE TABLE IF NOT EXISTS wilaya_rules (
  wilaya_id INTEGER PRIMARY KEY NOT NULL,
  disable_stop_desk INTEGER NOT NULL DEFAULT 0,
  custom_shipping_dzd INTEGER,
  require_manual_confirmation INTEGER NOT NULL DEFAULT 0,
  block_wilaya INTEGER NOT NULL DEFAULT 0,
  updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS store_prepayment_settings (
  store_id TEXT PRIMARY KEY NOT NULL,
  prepayment_enabled INTEGER NOT NULL DEFAULT 0,
  baridimob_rip TEXT,
  ccp_account TEXT,
  ccp_key TEXT,
  prepayment_incentive_type TEXT NOT NULL DEFAULT 'free_shipping',
  prepayment_discount_dzd INTEGER NOT NULL DEFAULT 0,
  updated_at TEXT NOT NULL
);

ALTER TABLE orders ADD COLUMN prepayment_status TEXT NOT NULL DEFAULT 'none';
ALTER TABLE orders ADD COLUMN prepayment_receipt_url TEXT;
ALTER TABLE orders ADD COLUMN prepaid_at TEXT;
