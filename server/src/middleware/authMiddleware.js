/**
 * Authentication & authorization middleware.
 *
 *  requireAuth          -> request must carry a valid JWT ("Authorization: Bearer <token>")
 *  requireRole(...roles)-> logged-in user must have one of the given roles
 *
 * Example:
 *   router.get('/admin/users', requireAuth, requireRole('admin', 'moderator'), handler);
 */
import jwt from 'jsonwebtoken';
import db from '../db/database.js';
import { getSetting } from '../utils/routeHelpers.js';

export const JWT_SECRET = process.env.JWT_SECRET || 'dev-only-secret-change-me';

/** Creates a signed token that identifies the user. */
export function signToken(user) {
  return jwt.sign({ id: user.id, role: user.role }, JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  });
}

/** Removes sensitive fields before sending a user to the client. */
export function toPublicUser(user) {
  // eslint-disable-next-line no-unused-vars
  const { password_hash, ...publicUser } = user;
  return { ...publicUser, is_active: Boolean(user.is_active) };
}

export function requireAuth(req, res, next) {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : null;
  if (!token) {
    return res.status(401).json({ message: 'Please sign in to continue' });
  }

  let payload;
  try {
    payload = jwt.verify(token, JWT_SECRET);
  } catch {
    return res.status(401).json({ message: 'Your session has expired. Please sign in again' });
  }

  // Always load the user from the DB, so role changes and
  // deactivations take effect immediately (not only after token expiry).
  const user = db.prepare('SELECT * FROM users WHERE id = ?').get(payload.id);
  if (!user) {
    return res.status(401).json({ message: 'Account not found' });
  }
  if (!user.is_active) {
    return res.status(403).json({ message: 'Your account has been deactivated. Please contact an administrator' });
  }

  // Maintenance mode also stops users who are already signed in (admins can still work)
  if (user.role !== 'admin' && getSetting('maintenance_mode', 'false') === 'true') {
    return res.status(503).json({ message: 'The system is under maintenance. Please try again later' });
  }

  req.user = toPublicUser(user);
  next();
}

export function requireRole(...roles) {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return res.status(403).json({ message: 'You do not have permission to perform this action' });
    }
    next();
  };
}
