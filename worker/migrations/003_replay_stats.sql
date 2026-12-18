-- Migration 003: privacy-friendly metrics and event rate limit.
-- Run: npx wrangler d1 execute ringflucht-scores --remote --file migrations/003_replay_stats.sql
CREATE TABLE IF NOT EXISTS metrics (
  day TEXT NOT NULL,
  metric TEXT NOT NULL,
  value REAL NOT NULL DEFAULT 0,
  PRIMARY KEY (day, metric)
);

CREATE TABLE IF NOT EXISTS visitors (
  vhash TEXT PRIMARY KEY,
  first_day TEXT NOT NULL,
  last_day TEXT NOT NULL,
  days INTEGER NOT NULL DEFAULT 1,
  runs INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS event_rate (
  ip_hash TEXT NOT NULL,
  day TEXT NOT NULL,
  c INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (ip_hash, day)
);
