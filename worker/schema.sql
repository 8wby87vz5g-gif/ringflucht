CREATE TABLE IF NOT EXISTS scores (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  day TEXT NOT NULL,
  name TEXT NOT NULL,
  time REAL NOT NULL,
  ts INTEGER NOT NULL,
  ip_hash TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_scores_day_time ON scores(day, time ASC);
CREATE INDEX IF NOT EXISTS idx_scores_ip ON scores(ip_hash, ts DESC);
