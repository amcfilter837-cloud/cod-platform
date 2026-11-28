-- Add cart_add_behavior setting ('open_drawer' | 'toast_only') to store_brand_showcase_settings

ALTER TABLE store_brand_showcase_settings
  ADD COLUMN cart_add_behavior TEXT NOT NULL DEFAULT 'open_drawer';
