-- Self-Service Exchange & Return (RMA) Portal
--
-- Additive: rma_requests and rma_items tables for storefront self-service
-- exchanges/returns and automated carrier exchange parcel creation.

CREATE TABLE IF NOT EXISTS rma_requests (
  id TEXT PRIMARY KEY NOT NULL,
  order_id TEXT NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  customer_phone TEXT NOT NULL,
  type TEXT NOT NULL CHECK (type IN ('exchange', 'return')),
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'carrier_dispatched', 'completed', 'rejected')),
  reason TEXT NOT NULL,
  customer_notes TEXT,
  photo_urls TEXT NOT NULL DEFAULT '[]',
  price_difference_dzd INTEGER NOT NULL DEFAULT 0,
  exchange_shipping_fee_dzd INTEGER NOT NULL DEFAULT 0,
  new_tracking_id TEXT,
  carrier_company_id TEXT REFERENCES delivery_companies(id) ON DELETE SET NULL,
  admin_notes TEXT,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_rma_requests_order_id ON rma_requests (order_id);
CREATE INDEX IF NOT EXISTS idx_rma_requests_status ON rma_requests (status, created_at DESC);

CREATE TABLE IF NOT EXISTS rma_items (
  id TEXT PRIMARY KEY NOT NULL,
  rma_id TEXT NOT NULL REFERENCES rma_requests(id) ON DELETE CASCADE,
  order_item_id TEXT NOT NULL REFERENCES order_products(id) ON DELETE CASCADE,
  product_id TEXT REFERENCES products(id) ON DELETE SET NULL,
  old_variant_id TEXT,
  new_variant_id TEXT,
  quantity INTEGER NOT NULL DEFAULT 1
);

CREATE INDEX IF NOT EXISTS idx_rma_items_rma_id ON rma_items (rma_id);
