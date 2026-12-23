import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import Database from 'better-sqlite3'

const PROJECT_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')

export function resolveDatabasePath(filename = process.env.DATABASE_PATH) {
  if (filename === ':memory:') return filename
  const configuredPath = filename || path.join('data', 'solarsmart.sqlite')
  return path.resolve(PROJECT_ROOT, configuredPath)
}

export function openDatabase(
  filename = resolveDatabasePath(),
) {
  if (filename !== ':memory:') {
    fs.mkdirSync(path.dirname(path.resolve(filename)), { recursive: true })
  }

  const db = new Database(filename)
  db.pragma('journal_mode = WAL')
  db.pragma('foreign_keys = ON')
  db.pragma('busy_timeout = 5000')
  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      full_name TEXT NOT NULL CHECK(length(trim(full_name)) BETWEEN 1 AND 80),
      email TEXT NOT NULL COLLATE NOCASE UNIQUE,
      username TEXT NOT NULL COLLATE NOCASE UNIQUE,
      password_hash TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );
    CREATE TABLE IF NOT EXISTS sessions (
      sid TEXT PRIMARY KEY,
      sess TEXT NOT NULL,
      expires INTEGER NOT NULL,
      user_id INTEGER
    );
    CREATE INDEX IF NOT EXISTS sessions_expires_idx ON sessions(expires);
    CREATE INDEX IF NOT EXISTS sessions_user_idx ON sessions(user_id);
    CREATE TABLE IF NOT EXISTS user_calculations (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      calculation_type TEXT NOT NULL CHECK(calculation_type IN ('solar', 'electricity')),
      data TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );
    CREATE INDEX IF NOT EXISTS user_calculations_user_created_idx
      ON user_calculations(user_id, created_at DESC, id DESC);
  `)
  const calculationColumns = db.pragma('table_info(user_calculations)')
  if (!calculationColumns.some((column) => column.name === 'request_key')) {
    db.exec('ALTER TABLE user_calculations ADD COLUMN request_key TEXT')
  }
  db.exec(`
    CREATE UNIQUE INDEX IF NOT EXISTS user_calculations_user_request_idx
      ON user_calculations(user_id, request_key)
      WHERE request_key IS NOT NULL;
  `)
  return db
}
