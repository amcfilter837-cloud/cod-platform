-- Carrier Reconciliation & Net Profit Ledger (ADR 0025)
-- Tracks expected COD payouts vs. actual settled payouts per carrier batch,
-- matching delivered/returned shipments, detecting discrepancies and computing net margins.
--
-- Additive: new tables and indexes only; no existing table or value changes.

CREATE TABLE IF NOT EXISTS carrier_settlements (
  id TEXT PRIMARY KEY NOT NULL,
  company_id TEXT NOT NULL REFERENCES delivery_companies(id) ON DELETE CASCADE,
  reference TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'settled',
  total_expected_amount REAL NOT NULL DEFAULT 0,
  total_settled_amount REAL NOT NULL DEFAULT 0,
  total_shipping_fees REAL NOT NULL DEFAULT 0,
  total_return_fees REAL NOT NULL DEFAULT 0,
  total_carrier_fees REAL NOT NULL DEFAULT 0,
  net_payout REAL NOT NULL DEFAULT 0,
  total_cogs REAL NOT NULL DEFAULT 0,
  net_profit REAL NOT NULL DEFAULT 0,
  shipment_count INTEGER NOT NULL DEFAULT 0,
  discrepancy_count INTEGER NOT NULL DEFAULT 0,
  settled_at TEXT,
  note TEXT,
  created_by TEXT,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS carrier_settlements_company_id_idx ON carrier_settlements (company_id);
CREATE INDEX IF NOT EXISTS carrier_settlements_settled_at_idx ON carrier_settlements (settled_at);

CREATE TABLE IF NOT EXISTS carrier_settlement_items (
  id TEXT PRIMARY KEY NOT NULL,
  settlement_id TEXT NOT NULL REFERENCES carrier_settlements(id) ON DELETE CASCADE,
  shipment_id TEXT REFERENCES shipments(id) ON DELETE SET NULL,
  tracking_number TEXT NOT NULL,
  status TEXT NOT NULL,
  expected_cod_amount REAL NOT NULL DEFAULT 0,
  settled_cod_amount REAL NOT NULL DEFAULT 0,
  shipping_fee REAL NOT NULL DEFAULT 0,
  return_fee REAL NOT NULL DEFAULT 0,
  carrier_fee REAL NOT NULL DEFAULT 0,
  product_price REAL NOT NULL DEFAULT 0,
  cogs REAL NOT NULL DEFAULT 0,
  net_amount REAL NOT NULL DEFAULT 0,
  net_profit REAL NOT NULL DEFAULT 0,
  discrepancy REAL NOT NULL DEFAULT 0,
  discrepancy_type TEXT NOT NULL DEFAULT 'none',
  discrepancy_note TEXT,
  created_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS carrier_settlement_items_settlement_id_idx ON carrier_settlement_items (settlement_id);
CREATE INDEX IF NOT EXISTS carrier_settlement_items_shipment_id_idx ON carrier_settlement_items (shipment_id);
CREATE INDEX IF NOT EXISTS carrier_settlement_items_tracking_number_idx ON carrier_settlement_items (tracking_number);
