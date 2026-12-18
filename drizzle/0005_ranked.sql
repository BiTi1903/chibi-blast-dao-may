CREATE TABLE IF NOT EXISTS duels (
 code TEXT PRIMARY KEY, kind TEXT NOT NULL, a TEXT NOT NULL, b TEXT,
 state TEXT NOT NULL, touched INTEGER NOT NULL, open INTEGER NOT NULL DEFAULT 0
);
CREATE INDEX IF NOT EXISTS duel_waiting ON duels(kind,open,touched);
CREATE TABLE IF NOT EXISTS match_points (
 match_id TEXT NOT NULL, player TEXT NOT NULL, kind TEXT NOT NULL, points INTEGER NOT NULL,
 PRIMARY KEY(match_id,player)
);
CREATE INDEX IF NOT EXISTS points_kind ON match_points(kind,player);
