import { mkdirSync } from 'node:fs'
import path from 'node:path'
import type { StatementSync } from 'node:sqlite'
import { config } from './config.ts'

/**
 * SQLite storage through the built-in node:sqlite module (no native dependency).
 * Some Node versions print an ExperimentalWarning when node:sqlite loads; it's expected, so it is
 * filtered out while the module is imported. Migrations run on startup, tracked in PRAGMA user_version.
 */

const emitWarning = process.emitWarning
process.emitWarning = function (this: NodeJS.Process, warning: string | Error, ...rest: unknown[]) {
  const text = typeof warning === 'string' ? warning : warning.message
  if (/sqlite/i.test(text)) return
  return (emitWarning as (...args: unknown[]) => void).call(this, warning, ...rest)
} as typeof process.emitWarning
const { DatabaseSync } = await import('node:sqlite')
process.emitWarning = emitWarning

export type Param = null | number | bigint | string

if (config.dbPath !== ':memory:') mkdirSync(path.dirname(config.dbPath), { recursive: true })

export const db = new DatabaseSync(config.dbPath, { enableForeignKeyConstraints: true, timeout: 5000 })
db.exec('PRAGMA journal_mode = WAL')
db.exec('PRAGMA synchronous = NORMAL')
db.exec('PRAGMA foreign_keys = ON')

const MIGRATIONS: string[] = [
  `
  CREATE TABLE workspaces (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    plan TEXT NOT NULL DEFAULT 'Free',
    persona TEXT NOT NULL DEFAULT 'business',
    created_by TEXT,
    created_at TEXT NOT NULL
  );

  CREATE TABLE users (
    id TEXT PRIMARY KEY,
    email TEXT NOT NULL UNIQUE COLLATE NOCASE,
    username TEXT NOT NULL UNIQUE COLLATE NOCASE,
    name TEXT NOT NULL,
    persona TEXT NOT NULL CHECK (persona IN ('student', 'business', 'personal')),
    phone TEXT,
    timezone TEXT NOT NULL DEFAULT 'UTC',
    password_salt TEXT NOT NULL,
    password_hash TEXT NOT NULL,
    workspace_id TEXT NOT NULL REFERENCES workspaces(id),
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL
  );

  CREATE TABLE memberships (
    workspace_id TEXT NOT NULL REFERENCES workspaces(id) ON DELETE CASCADE,
    user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    role TEXT NOT NULL CHECK (role IN ('Owner', 'Admin', 'Member', 'Guest')),
    created_at TEXT NOT NULL,
    PRIMARY KEY (workspace_id, user_id)
  );
  CREATE INDEX memberships_user ON memberships(user_id);

  CREATE TABLE invites (
    id TEXT PRIMARY KEY,
    workspace_id TEXT NOT NULL REFERENCES workspaces(id) ON DELETE CASCADE,
    email TEXT NOT NULL COLLATE NOCASE,
    role TEXT NOT NULL CHECK (role IN ('Admin', 'Member', 'Guest')),
    token_hash TEXT NOT NULL UNIQUE,
    created_by TEXT REFERENCES users(id) ON DELETE SET NULL,
    created_at TEXT NOT NULL,
    expires_at TEXT NOT NULL,
    accepted_at TEXT,
    accepted_by TEXT REFERENCES users(id) ON DELETE SET NULL,
    revoked_at TEXT
  );
  CREATE INDEX invites_workspace ON invites(workspace_id);

  CREATE TABLE sessions (
    id TEXT PRIMARY KEY,
    token_hash TEXT NOT NULL UNIQUE,
    user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    created_at TEXT NOT NULL,
    expires_at TEXT NOT NULL,
    last_seen_at TEXT NOT NULL,
    ip TEXT,
    user_agent TEXT
  );
  CREATE INDEX sessions_user ON sessions(user_id);

  CREATE TABLE state_docs (
    scope TEXT NOT NULL CHECK (scope IN ('workspace', 'user')),
    owner_id TEXT NOT NULL,
    key TEXT NOT NULL,
    value TEXT NOT NULL,
    version INTEGER NOT NULL DEFAULT 1,
    updated_at TEXT NOT NULL,
    updated_by TEXT,
    PRIMARY KEY (scope, owner_id, key)
  );

  CREATE TABLE audit_events (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    workspace_id TEXT,
    actor_id TEXT,
    actor_name TEXT,
    action TEXT NOT NULL,
    target TEXT,
    detail TEXT,
    ip TEXT,
    created_at TEXT NOT NULL
  );
  CREATE INDEX audit_workspace ON audit_events(workspace_id, id);
  `,
]

function migrate() {
  const row = db.prepare('PRAGMA user_version').get() as { user_version: number }
  for (let version = row.user_version; version < MIGRATIONS.length; version++) {
    db.exec('BEGIN IMMEDIATE')
    try {
      db.exec(MIGRATIONS[version]!)
      db.exec(`PRAGMA user_version = ${version + 1}`)
      db.exec('COMMIT')
    } catch (err) {
      db.exec('ROLLBACK')
      throw err
    }
  }
}

migrate()

const statements = new Map<string, StatementSync>()

function prepared(sql: string) {
  let stmt = statements.get(sql)
  if (!stmt) {
    stmt = db.prepare(sql)
    statements.set(sql, stmt)
  }
  return stmt
}

export function get<T>(sql: string, ...params: Param[]): T | undefined {
  return prepared(sql).get(...params) as T | undefined
}

export function all<T>(sql: string, ...params: Param[]): T[] {
  return prepared(sql).all(...params) as T[]
}

export function run(sql: string, ...params: Param[]) {
  return prepared(sql).run(...params)
}

/** Run `fn` in a write transaction. Don't await inside it. */
export function tx<T>(fn: () => T): T {
  db.exec('BEGIN IMMEDIATE')
  try {
    const result = fn()
    db.exec('COMMIT')
    return result
  } catch (err) {
    db.exec('ROLLBACK')
    throw err
  }
}

export function isUniqueViolation(err: unknown) {
  return err instanceof Error && /UNIQUE constraint failed/i.test(err.message)
}

export function now() {
  return new Date().toISOString()
}

/** Remove expired sessions and old audit events. Runs at startup and hourly. */
export function cleanup() {
  const t = now()
  run('DELETE FROM sessions WHERE expires_at <= ?', t)
  run('DELETE FROM audit_events WHERE created_at < ?', new Date(Date.now() - 180 * 86_400_000).toISOString())
}

export function closeDb() {
  try {
    db.close()
  } catch {
    // already closed
  }
}
