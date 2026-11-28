-- Ready-Made Landing Page Template Uploads (JSON Builder & Custom HTML/ZIP)
CREATE TABLE IF NOT EXISTS landing_page_templates (
  id TEXT PRIMARY KEY NOT NULL,
  name TEXT NOT NULL,
  category TEXT NOT NULL DEFAULT 'custom',
  mode TEXT NOT NULL DEFAULT 'builder',
  thumbnail_url TEXT,
  template_payload_json TEXT NOT NULL,
  is_built_in INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_landing_page_templates_mode_created
  ON landing_page_templates (mode, created_at DESC);
