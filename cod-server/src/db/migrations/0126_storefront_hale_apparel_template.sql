-- Add storefront template and store sector columns
ALTER TABLE store_settings ADD COLUMN storefront_template TEXT NOT NULL DEFAULT 'cosmos_boutique';
ALTER TABLE store_settings ADD COLUMN store_sector TEXT NOT NULL DEFAULT 'apparel';
