/**
 * Helpers shared by route handlers.
 */
import db from '../db/database.js';

/** Writes an entry to the activity log (shown in the admin panel). */
export function logActivity(userId, action, details = '') {
  db.prepare('INSERT INTO activity_logs (user_id, action, details) VALUES (?, ?, ?)').run(userId ?? null, action, details);
}

/** Reads one system setting, falling back to a default value. */
export function getSetting(key, fallback = null) {
  const row = db.prepare('SELECT value FROM settings WHERE key = ?').get(key);
  return row ? row.value : fallback;
}

/** Rounds money values to 2 decimals. */
export const round2 = (n) => Math.round(n * 100) / 100;

/** Lets async route handlers pass errors to Express (Express 4 does not do it itself). */
export const asyncHandler = (fn) => (req, res, next) => Promise.resolve().then(() => fn(req, res, next)).catch(next);
