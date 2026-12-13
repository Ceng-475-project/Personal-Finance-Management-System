/**
 * Small helpers shared by route handlers.
 */
import db from '../db/database.js';

/** Writes an entry to the activity log (shown in the admin panel). */
export function logActivity(userId, action, details = '') {
  db.prepare('INSERT INTO activity_logs (user_id, action, details) VALUES (?, ?, ?)').run(
    userId ?? null,
    action,
    details
  );
}

/** Reads a single system setting, falling back to a default value. */
export function getSetting(key, fallback = null) {
  const row = db.prepare('SELECT value FROM settings WHERE key = ?').get(key);
  return row ? row.value : fallback;
}

/**
 * Wraps a route handler so thrown errors are passed to Express'
 * error handler (Express 4 does not catch them automatically).
 */
export const asyncHandler = (fn) => (req, res, next) => {
  try {
    const result = fn(req, res, next);
    if (result && typeof result.catch === 'function') result.catch(next);
  } catch (err) {
    next(err);
  }
};
