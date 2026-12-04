-- EditFree Production PostgreSQL Schema (D4 Data Model & ADR-0004 Exit Seam)
-- Constitutional invariant PP5: this database NEVER stores image pixels or base64 blobs —
-- only identity, quota, job metadata, project composition JSON references, and audit logs.

CREATE TABLE IF NOT EXISTS accounts (
  id             TEXT PRIMARY KEY,
  email          TEXT NOT NULL UNIQUE,
  password_hash  TEXT NOT NULL,
  created_at     TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS identities (
  id                       TEXT PRIMARY KEY,
  kind                     TEXT NOT NULL CHECK (kind IN ('anonymous', 'account')),
  account_id               TEXT REFERENCES accounts(id) ON DELETE CASCADE,
  referral_code            TEXT UNIQUE,
  referred_by_identity_id  TEXT REFERENCES identities(id) ON DELETE SET NULL,
  referral_reward_claimed  BOOLEAN NOT NULL DEFAULT FALSE,
  created_at               TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  last_seen_at             TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_identities_account ON identities(account_id);
CREATE INDEX IF NOT EXISTS idx_identities_referral_code ON identities(referral_code);

CREATE TABLE IF NOT EXISTS cap_config (
  singleton_id        SMALLINT PRIMARY KEY DEFAULT 1 CHECK (singleton_id = 1),
  anonymous_per_day   INTEGER NOT NULL CHECK (anonymous_per_day > 0),
  account_per_day     INTEGER NOT NULL CHECK (account_per_day > 0),
  updated_at          TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
INSERT INTO cap_config (singleton_id, anonymous_per_day, account_per_day)
VALUES (1, 5, 20)
ON CONFLICT (singleton_id) DO NOTHING;

CREATE TABLE IF NOT EXISTS usage_counters (
  identity_id   TEXT NOT NULL REFERENCES identities(id) ON DELETE CASCADE,
  day_key       TEXT NOT NULL, -- YYYY-MM-DD in Asia/Kolkata (IST)
  consumed      INTEGER NOT NULL DEFAULT 0 CHECK (consumed >= 0),
  bonus_edits   INTEGER NOT NULL DEFAULT 0 CHECK (bonus_edits >= 0),
  updated_at    TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY (identity_id, day_key)
);

CREATE TABLE IF NOT EXISTS jobs (
  job_id           TEXT PRIMARY KEY,
  identity_id      TEXT NOT NULL REFERENCES identities(id) ON DELETE CASCADE,
  operation        TEXT NOT NULL CHECK (operation IN ('removeBackground', 'eraseObject', 'enhance')),
  input_key        TEXT NOT NULL,
  params_json      JSONB NOT NULL DEFAULT '{}'::jsonb,
  idempotency_key  TEXT NOT NULL,
  request_hash     TEXT NOT NULL,
  state            TEXT NOT NULL,
  progress_hint    TEXT,
  result_key       TEXT,
  provider_tag     TEXT,
  segment_timings  JSONB,
  error_json       JSONB,
  refunded         BOOLEAN NOT NULL DEFAULT FALSE,
  created_at       TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  terminal_at      TIMESTAMPTZ
);
CREATE INDEX IF NOT EXISTS idx_jobs_identity_idem ON jobs(identity_id, idempotency_key, created_at DESC);

CREATE TABLE IF NOT EXISTS projects (
  project_id      TEXT PRIMARY KEY,
  account_id      TEXT NOT NULL REFERENCES accounts(id) ON DELETE CASCADE,
  name            TEXT NOT NULL,
  composition     JSONB NOT NULL,
  objects_json    JSONB NOT NULL DEFAULT '[]'::jsonb,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  last_touched_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  expires_at      TIMESTAMPTZ NOT NULL,
  CONSTRAINT chk_projects_no_data_urls CHECK (composition::text NOT LIKE '%data:image/%')
);
CREATE INDEX IF NOT EXISTS idx_projects_account_touched ON projects(account_id, last_touched_at DESC);
CREATE INDEX IF NOT EXISTS idx_projects_expires ON projects(expires_at);

CREATE TABLE IF NOT EXISTS referrals (
  id                    TEXT PRIMARY KEY,
  referrer_identity_id  TEXT NOT NULL REFERENCES identities(id) ON DELETE CASCADE,
  invitee_identity_id   TEXT NOT NULL UNIQUE REFERENCES identities(id) ON DELETE CASCADE,
  bonus_granted         INTEGER NOT NULL DEFAULT 0,
  created_at            TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_referrals_referrer ON referrals(referrer_identity_id);

CREATE TABLE IF NOT EXISTS lifecycle_audit (
  id             TEXT PRIMARY KEY,
  action         TEXT NOT NULL CHECK (action IN ('TTL_SWEEP', 'USER_DELETE_PROJECT', 'USER_DELETE_SESSION', 'USER_DELETE_ACCOUNT')),
  scope          TEXT NOT NULL,
  deleted_count  INTEGER NOT NULL DEFAULT 0,
  created_at     TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS cost_ledger (
  id                  TEXT PRIMARY KEY,
  job_id              TEXT NOT NULL,
  operation           TEXT NOT NULL,
  provider            TEXT NOT NULL,
  estimated_cost_usd  NUMERIC(10, 6) NOT NULL DEFAULT 0,
  duration_ms         INTEGER NOT NULL DEFAULT 0,
  outcome             TEXT NOT NULL CHECK (outcome IN ('SUCCEEDED', 'FAILED')),
  created_at          TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_cost_ledger_created ON cost_ledger(created_at DESC);

CREATE TABLE IF NOT EXISTS telemetry_events (
  id          TEXT PRIMARY KEY,
  name        TEXT NOT NULL,
  properties  JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
