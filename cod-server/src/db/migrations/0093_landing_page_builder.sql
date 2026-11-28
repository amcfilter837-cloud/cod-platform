-- Visual Landing Page Builder (PageDesign + Modular Blocks JSON)
-- Additive: nullable builder_json column on landing_pages.

ALTER TABLE landing_pages ADD COLUMN builder_json TEXT;
