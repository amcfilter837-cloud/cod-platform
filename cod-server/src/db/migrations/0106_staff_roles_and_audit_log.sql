-- 0106_staff_roles_and_audit_log.sql
-- Granular staff roles (owner, confirmation_agent, warehouse_packer, media_buyer) and immutable activity audit_logs.

CREATE TABLE IF NOT EXISTS user_staff_roles (
  user_id TEXT PRIMARY KEY,
  staff_role TEXT NOT NULL DEFAULT 'owner' CHECK(staff_role IN ('owner', 'confirmation_agent', 'warehouse_packer', 'media_buyer')),
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);

CREATE TABLE IF NOT EXISTS audit_logs (
  id TEXT PRIMARY KEY,
  actor_user_id TEXT NOT NULL,
  actor_name TEXT NOT NULL,
  action TEXT NOT NULL,
  target_label TEXT NOT NULL,
  diff_summary TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);

CREATE INDEX IF NOT EXISTS idx_audit_logs_action_created ON audit_logs(action, created_at);
