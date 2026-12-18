-- Migration for the existing ringflucht-scores database.
-- Run: npx wrangler d1 execute ringflucht-scores --remote --file migrations/002_sessions.sql
ALTER TABLE scores ADD COLUMN mode TEXT NOT NULL DEFAULT 'daily';

CREATE INDEX IF NOT EXISTS idx_scores_mode_day_time ON scores(mode, day, time ASC);

CREATE TABLE IF NOT EXISTS sessions (
  id TEXT PRIMARY KEY,
  mode TEXT NOT NULL,
  day TEXT NOT NULL,
  start_ts INTEGER NOT NULL,
  used INTEGER NOT NULL DEFAULT 0,
  ip_hash TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_sessions_ip ON sessions(ip_hash, start_ts DESC);

CREATE TABLE IF NOT EXISTS abuse (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  ts INTEGER NOT NULL,
  ip_hash TEXT NOT NULL,
  reason TEXT NOT NULL
);
