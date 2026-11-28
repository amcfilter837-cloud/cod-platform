-- Call Center / Confirmation Agent Queue & Commission Tracker (ADR 0026)
--
-- Adds call-attempt tracking, callback scheduling, and agent locking to orders,
-- plus per-agent confirmation and delivery commission rates to users.
--
-- Additive: columns and indexes only; no existing table or value changes.

ALTER TABLE orders ADD COLUMN call_attempts_count INTEGER NOT NULL DEFAULT 0;
ALTER TABLE orders ADD COLUMN last_call_outcome TEXT;
ALTER TABLE orders ADD COLUMN last_call_at TEXT;
ALTER TABLE orders ADD COLUMN next_callback_at TEXT;
ALTER TABLE orders ADD COLUMN assigned_agent_id TEXT REFERENCES users(id) ON DELETE SET NULL;
ALTER TABLE orders ADD COLUMN locked_by_agent_id TEXT REFERENCES users(id) ON DELETE SET NULL;
ALTER TABLE orders ADD COLUMN locked_at TEXT;

ALTER TABLE users ADD COLUMN commission_per_confirmed REAL NOT NULL DEFAULT 0;
ALTER TABLE users ADD COLUMN commission_per_delivered REAL NOT NULL DEFAULT 0;

CREATE INDEX IF NOT EXISTS orders_confirm_queue_idx ON orders (status, next_callback_at, call_attempts_count);
CREATE INDEX IF NOT EXISTS orders_assigned_agent_idx ON orders (assigned_agent_id);
CREATE INDEX IF NOT EXISTS orders_locked_idx ON orders (locked_by_agent_id, locked_at);
