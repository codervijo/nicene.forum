-- v1.C — Join the Forum requests (Cloudflare D1, binding `DB`).
-- Apply: wrangler d1 migrations apply <db-name> --remote
-- Never publicly readable: only the Pages Functions read/write this table.
CREATE TABLE IF NOT EXISTS join_requests (
  id          TEXT PRIMARY KEY,
  created_at  TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  name        TEXT NOT NULL,
  email       TEXT NOT NULL,
  location    TEXT NOT NULL,
  tradition   TEXT NOT NULL DEFAULT '',
  area        TEXT NOT NULL,
  message     TEXT NOT NULL DEFAULT '',
  source      TEXT NOT NULL CHECK (source IN ('join', 'gathering')),
  status      TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'invited', 'declined')),
  invited_at  TEXT
);
CREATE INDEX IF NOT EXISTS join_requests_status_created ON join_requests (status, created_at);
