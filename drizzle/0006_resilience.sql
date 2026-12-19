CREATE INDEX IF NOT EXISTS recent_saves ON player_saves(updated DESC);
ALTER TABLE player_saves ADD COLUMN receipt TEXT;
CREATE INDEX IF NOT EXISTS temporary_rooms ON rooms(touched) WHERE phase NOT IN ('kitchen','plaza');
CREATE INDEX IF NOT EXISTS expired_duels ON duels(touched);
