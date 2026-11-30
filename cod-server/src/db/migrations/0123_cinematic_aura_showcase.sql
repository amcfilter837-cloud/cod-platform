ALTER TABLE products ADD COLUMN aura_color_hex TEXT;
ALTER TABLE products ADD COLUMN cutout_image_url TEXT;
ALTER TABLE store_settings ADD COLUMN product_showcase_style TEXT NOT NULL DEFAULT 'grid';
