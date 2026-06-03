import { getDb } from './database'

export function initSchema(): void {
  const db = getDb()

  db.exec(`
    CREATE TABLE IF NOT EXISTS items (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      type TEXT NOT NULL CHECK(type IN ('word', 'sentence', 'grammar')),
      front TEXT NOT NULL,
      back TEXT NOT NULL,
      example_front TEXT,
      example_back TEXT,
      tags TEXT DEFAULT '[]',
      is_reverse INTEGER NOT NULL DEFAULT 0,
      created_at INTEGER DEFAULT (unixepoch())
    );

    CREATE TABLE IF NOT EXISTS reviews (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      item_id INTEGER NOT NULL REFERENCES items(id) ON DELETE CASCADE,
      reviewed_at INTEGER DEFAULT (unixepoch()),
      quality INTEGER NOT NULL CHECK(quality BETWEEN 0 AND 5),
      ease_factor REAL NOT NULL DEFAULT 2.5,
      interval INTEGER NOT NULL DEFAULT 1,
      repetitions INTEGER NOT NULL DEFAULT 0,
      next_review INTEGER NOT NULL
    );

    CREATE TABLE IF NOT EXISTS study_sessions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      started_at INTEGER DEFAULT (unixepoch()),
      ended_at INTEGER,
      cards_reviewed INTEGER DEFAULT 0,
      correct INTEGER DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS settings (
      key TEXT PRIMARY KEY,
      value TEXT NOT NULL
    );

    CREATE INDEX IF NOT EXISTS idx_reviews_item_id ON reviews(item_id);
    CREATE INDEX IF NOT EXISTS idx_reviews_next_review ON reviews(next_review);
  `)

  // Add is_reverse column to existing DBs that were created before this migration
  const cols = db.prepare(`PRAGMA table_info(items)`).all() as { name: string }[]
  if (!cols.some((c) => c.name === 'is_reverse')) {
    db.exec(`ALTER TABLE items ADD COLUMN is_reverse INTEGER NOT NULL DEFAULT 0`)
  }

  // Seed default settings
  const defaults: Record<string, string> = {
    session_size: '20',
    auto_reverse_on_import: 'false',
    reverse_ratio: '50',
  }
  const upsert = db.prepare(
    `INSERT INTO settings (key, value) VALUES (?, ?) ON CONFLICT(key) DO NOTHING`
  )
  for (const [key, value] of Object.entries(defaults)) {
    upsert.run(key, value)
  }
}
