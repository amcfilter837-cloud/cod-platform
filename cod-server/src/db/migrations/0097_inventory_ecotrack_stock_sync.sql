-- Idempotent Inventory & Ecotrack Stock Sync (Reserved, Dispatch Deduct, Retour Restock)
ALTER TABLE products ADD COLUMN reserved_quantity INTEGER NOT NULL DEFAULT 0;
ALTER TABLE product_variants ADD COLUMN reserved_quantity INTEGER NOT NULL DEFAULT 0;

ALTER TABLE stock_movements ADD COLUMN carrier TEXT;
ALTER TABLE stock_movements ADD COLUMN tracking_id TEXT;
ALTER TABLE stock_movements ADD COLUMN idempotency_key TEXT;

CREATE UNIQUE INDEX IF NOT EXISTS idx_stock_movements_idempotency
  ON stock_movements (idempotency_key)
  WHERE idempotency_key IS NOT NULL;
