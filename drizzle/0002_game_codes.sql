CREATE TABLE IF NOT EXISTS game_settings (
 key_name TEXT PRIMARY KEY, secret TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS game_attempts (
 bucket TEXT PRIMARY KEY, hits INTEGER NOT NULL, expires BIGINT NOT NULL
);
CREATE INDEX IF NOT EXISTS game_attempt_expiry ON game_attempts(expires);
