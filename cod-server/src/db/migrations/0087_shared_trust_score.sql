-- Shared COD Trust Score & Phone Reputation Ledger (ADR 0027)
--
-- Privacy-preserving hashed reputation table across stores:
-- Stores only salted SHA-256 phone hashes, never plaintext phone numbers or store identities.

CREATE TABLE IF NOT EXISTS phone_reputation_hashes (
  phone_sha256_hash TEXT PRIMARY KEY NOT NULL,
  total_delivered_count INTEGER NOT NULL DEFAULT 0,
  total_returned_count INTEGER NOT NULL DEFAULT 0,
  total_cancelled_count INTEGER NOT NULL DEFAULT 0,
  last_event_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS phone_reputation_last_event_idx ON phone_reputation_hashes (last_event_at);
