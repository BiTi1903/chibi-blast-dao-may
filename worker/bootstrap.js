// Only initialise a fresh database. Never replay ALTER statements on existing saves.
// Batch is transactional. Another isolate may finish the same batch before ours.
const initialising = new WeakMap();
async function bootstrap(db, migrations) {
  const existing = () => db.prepare("SELECT 1 FROM sqlite_master WHERE type='table' AND name='rooms'").first();
  if (await existing()) return;
  const batch = [db.prepare(`CREATE TABLE IF NOT EXISTS d1_migrations (
    id INTEGER PRIMARY KEY AUTOINCREMENT, name TEXT UNIQUE,
    applied_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP NOT NULL)`)];
  for (const [name, sql] of migrations) {
    // These six versioned files contain simple DDL only.
    for (const statement of sql.split(';').map(s=>s.trim()).filter(Boolean)) {
      batch.push(db.prepare(statement));
    }
    batch.push(db.prepare('INSERT INTO d1_migrations(name) VALUES (?)').bind(name));
  }
  try {
    await db.batch(batch);
  } catch (error) {
    if (!await existing()) throw error;
  }
}
export function ready(db, migrations) {
  if (!initialising.has(db)) {
    const work = bootstrap(db, migrations).catch(error => {
      initialising.delete(db);
      throw error;
    });
    initialising.set(db, work);
  }
  return initialising.get(db);
}
