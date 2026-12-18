-- Fresh install schema (existing databases: run migrations/002_sessions.sql instead).
CREATE TABLE IF NOT EXISTS scores (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  day TEXT NOT NULL,
  name TEXT NOT NULL,
  time REAL NOT NULL,
  ts INTEGER NOT NULL,
  ip_hash TEXT NOT NULL,
  mode TEXT NOT NULL DEFAULT 'daily'
);

CREATE INDEX IF NOT EXISTS idx_scores_day_time ON scores(mode, day, time ASC);
CREATE INDEX IF NOT EXISTS idx_scores_ip ON scores(ip_hash, ts DESC);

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
