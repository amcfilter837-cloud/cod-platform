ALTER TABLE products ADD COLUMN seo_title TEXT;
ALTER TABLE products ADD COLUMN seo_description TEXT;
ALTER TABLE products ADD COLUMN seo_keywords TEXT;
ALTER TABLE products ADD COLUMN og_image_url TEXT;
ALTER TABLE products ADD COLUMN canonical_url TEXT;
ALTER TABLE products ADD COLUMN noindex INTEGER NOT NULL DEFAULT 0;
ALTER TABLE products ADD COLUMN faq_json TEXT;

ALTER TABLE product_categories ADD COLUMN seo_title TEXT;
ALTER TABLE product_categories ADD COLUMN seo_description TEXT;
ALTER TABLE product_categories ADD COLUMN seo_keywords TEXT;
ALTER TABLE product_categories ADD COLUMN og_image_url TEXT;
ALTER TABLE product_categories ADD COLUMN canonical_url TEXT;
ALTER TABLE product_categories ADD COLUMN noindex INTEGER NOT NULL DEFAULT 0;
ALTER TABLE product_categories ADD COLUMN faq_json TEXT;

ALTER TABLE landing_pages ADD COLUMN seo_title TEXT;
ALTER TABLE landing_pages ADD COLUMN seo_description TEXT;
ALTER TABLE landing_pages ADD COLUMN seo_keywords TEXT;
ALTER TABLE landing_pages ADD COLUMN og_image_url TEXT;
ALTER TABLE landing_pages ADD COLUMN canonical_url TEXT;
ALTER TABLE landing_pages ADD COLUMN noindex INTEGER NOT NULL DEFAULT 0;
ALTER TABLE landing_pages ADD COLUMN faq_json TEXT;

CREATE TABLE IF NOT EXISTS seo_slug_redirects (
  id TEXT PRIMARY KEY NOT NULL,
  old_path TEXT NOT NULL UNIQUE,
  new_path TEXT NOT NULL,
  entity_type TEXT NOT NULL CHECK (entity_type IN ('product', 'category', 'landing_page')),
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);

CREATE INDEX IF NOT EXISTS idx_seo_slug_redirects_old_path ON seo_slug_redirects(old_path);

ALTER TABLE store_settings ADD COLUMN site_meta_title TEXT;
ALTER TABLE store_settings ADD COLUMN site_meta_description TEXT;
ALTER TABLE store_settings ADD COLUMN google_site_verification TEXT;
ALTER TABLE store_settings ADD COLUMN default_og_image_url TEXT;
ALTER TABLE store_settings ADD COLUMN auto_faq_schema_enabled INTEGER NOT NULL DEFAULT 1;
ALTER TABLE store_settings ADD COLUMN indexnow_api_key TEXT;
