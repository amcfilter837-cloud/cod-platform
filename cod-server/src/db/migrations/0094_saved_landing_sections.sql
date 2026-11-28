-- Saved Reusable Sections Library for the Visual Landing Page Builder
CREATE TABLE IF NOT EXISTS saved_landing_sections (
  id TEXT PRIMARY KEY NOT NULL,
  name TEXT NOT NULL,
  category TEXT NOT NULL DEFAULT 'custom',
  block_type TEXT NOT NULL,
  content_json TEXT NOT NULL,
  style_json TEXT,
  created_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_saved_landing_sections_category_created
  ON saved_landing_sections (category, created_at DESC);
