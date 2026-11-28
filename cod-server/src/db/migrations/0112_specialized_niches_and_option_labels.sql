ALTER TABLE products ADD COLUMN niche_type TEXT NOT NULL DEFAULT 'general';
ALTER TABLE products ADD COLUMN color_option_label TEXT NOT NULL DEFAULT 'اللون';
ALTER TABLE products ADD COLUMN size_option_label TEXT NOT NULL DEFAULT 'المقاس';
ALTER TABLE products ADD COLUMN specs_json TEXT;
