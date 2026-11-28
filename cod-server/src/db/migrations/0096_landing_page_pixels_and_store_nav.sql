-- Per-Landing-Page Ad Pixel Overrides & Full-Store Navigation Mode
ALTER TABLE landing_pages ADD COLUMN meta_pixel_id TEXT;
ALTER TABLE landing_pages ADD COLUMN meta_capi_token TEXT;
ALTER TABLE landing_pages ADD COLUMN tiktok_pixel_id TEXT;
ALTER TABLE landing_pages ADD COLUMN tiktok_access_token TEXT;
ALTER TABLE landing_pages ADD COLUMN navigation_mode TEXT NOT NULL DEFAULT 'full_store';
