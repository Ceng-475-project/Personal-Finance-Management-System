/**
 * Database connection module.
 *
 * Uses Node's built-in SQLite driver (node:sqlite), so no native package
 * has to be compiled. A single synchronous connection is shared by the
 * whole application.
 *
 * Usage:
 *   import db, { transaction } from './db/database.js';
 *   const user = db.prepare('SELECT * FROM users WHERE id = ?').get(id);
 */
import { DatabaseSync } from 'node:sqlite';
import fs from 'node:fs';
import path from 'node:path';

const DATA_DIR = path.resolve(import.meta.dirname, '../../data');
export const DB_PATH = process.env.DB_PATH
  ? path.resolve(process.env.DB_PATH)
  : path.join(DATA_DIR, 'finance.db');
const SCHEMA_PATH = path.join(import.meta.dirname, 'schema.sql');

// Make sure the database folder exists before SQLite tries to create the file.
fs.mkdirSync(path.dirname(DB_PATH), { recursive: true });

const db = new DatabaseSync(DB_PATH);

// SQLite does not enforce foreign keys unless this pragma is enabled.
db.exec('PRAGMA foreign_keys = ON;');
// WAL mode gives better performance for concurrent reads.
db.exec('PRAGMA journal_mode = WAL;');

/** Creates all tables (if they do not exist yet). */
export function initSchema() {
  const schema = fs.readFileSync(SCHEMA_PATH, 'utf8');
  db.exec(schema);
}

/**
 * Runs the given function inside a database transaction.
 * If the function throws, every change is rolled back, which keeps
 * related tables consistent (e.g. paying a bill + creating a transaction).
 *
 * @param {Function} fn - work to execute
 * @returns whatever fn returns
 */
export function transaction(fn) {
  db.exec('BEGIN');
  try {
    const result = fn();
    db.exec('COMMIT');
    return result;
  } catch (err) {
    db.exec('ROLLBACK');
    throw err;
  }
}

/** Returns true when no user exists yet (fresh database). */
export function isDatabaseEmpty() {
  const row = db.prepare('SELECT COUNT(*) AS count FROM users').get();
  return row.count === 0;
}

export default db;
