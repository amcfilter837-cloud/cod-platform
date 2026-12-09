ALTER TABLE products ADD COLUMN bundle_mode TEXT NOT NULL DEFAULT 'inherit';
ALTER TABLE products ADD COLUMN quantity_bundles_json TEXT;
