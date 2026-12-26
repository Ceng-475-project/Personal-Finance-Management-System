/**
 * Authentication routes  (mounted at /api/auth)
 *
 *  POST /register  – create a new account (role is always "user")
 *  POST /login     – sign in, returns { token, user }
 *  GET  /me        – returns the currently signed-in user
 */
import { Router } from 'express';
import bcrypt from 'bcryptjs';
import db from '../db/database.js';
import { requireAuth, signToken, toPublicUser } from '../middleware/authMiddleware.js';
import { validateEmail, validateName, validatePassword, httpError } from '../utils/inputValidators.js';
import { asyncHandler, getSetting, logActivity } from '../utils/routeHelpers.js';
import { syncDueBillNotifications } from './notificationRoutes.js';

const router = Router();

router.post(
  '/register',
  asyncHandler(async (req, res) => {
    const { name, email, password } = req.body || {};

    // Admin can close registrations from the system settings.
    if (getSetting('registration_open', 'true') !== 'true') {
      throw httpError(403, 'New registrations are currently closed by the administrator');
    }

    const error = validateName(name) || validateEmail(email) || validatePassword(password);
    if (error) throw httpError(400, error);

    const normalizedEmail = email.trim().toLowerCase();
    const exists = db.prepare('SELECT id FROM users WHERE email = ?').get(normalizedEmail);
    if (exists) throw httpError(409, 'This email is already registered. Try signing in instead');

    // Never store plain passwords – only a salted bcrypt hash.
    const passwordHash = await bcrypt.hash(password, 10);
    const currency = getSetting('default_currency', 'TRY');

    // New accounts always get the "user" role; admins are created by seed/admin panel only.
    const result = db
      .prepare("INSERT INTO users (name, email, password_hash, role, currency) VALUES (?, ?, ?, 'user', ?)")
      .run(name.trim(), normalizedEmail, passwordHash, currency);

    const userId = Number(result.lastInsertRowid);
    db.prepare("INSERT INTO notifications (user_id, type, message) VALUES (?, 'system', ?)").run(
      userId,
      'Welcome to FinTrack! Start by adding your first transaction.'
    );
    logActivity(userId, 'USER_REGISTER', normalizedEmail);

    const user = db.prepare('SELECT * FROM users WHERE id = ?').get(userId);
    res.status(201).json({ token: signToken(user), user: toPublicUser(user) });
  })
);

router.post(
  '/login',
  asyncHandler(async (req, res) => {
    const { email, password } = req.body || {};
    if (!email || !password) throw httpError(400, 'Email and password are required');

    const user = db.prepare('SELECT * FROM users WHERE email = ?').get(String(email).trim().toLowerCase());

    // Same message for "no user" and "wrong password" so attackers
    // cannot find out which emails are registered.
    const valid = user && (await bcrypt.compare(String(password), user.password_hash));
    if (!valid) throw httpError(401, 'Incorrect email or password');

    if (!user.is_active) {
      throw httpError(403, 'Your account has been deactivated. Please contact an administrator');
    }

    if (getSetting('maintenance_mode', 'false') === 'true' && user.role !== 'admin') {
      throw httpError(503, 'The system is under maintenance. Please try again later');
    }

    db.prepare("UPDATE users SET last_login_at = datetime('now') WHERE id = ?").run(user.id);
    syncDueBillNotifications(user.id);
    logActivity(user.id, 'USER_LOGIN', user.email);

    res.json({ token: signToken(user), user: toPublicUser(user) });
  })
);

router.get('/me', requireAuth, (req, res) => {
  res.json({ user: req.user });
});

router.put('/profile', requireAuth, (req, res) => {
  const { name, currency } = req.body || {};
  const error = validateName(name);
  if (error) throw httpError(400, error);
  if (!['TRY', 'USD', 'EUR', 'GBP'].includes(currency)) throw httpError(400, 'Unsupported currency');

  db.prepare('UPDATE users SET name = ?, currency = ? WHERE id = ?').run(name.trim(), currency, req.user.id);
  logActivity(req.user.id, 'PROFILE_UPDATE', `${name.trim()} (${currency})`);

  const updated = db.prepare('SELECT * FROM users WHERE id = ?').get(req.user.id);
  res.json({ user: toPublicUser(updated) });
});

router.put(
  '/password',
  requireAuth,
  asyncHandler(async (req, res) => {
    const { currentPassword, newPassword } = req.body || {};
    if (!currentPassword) throw httpError(400, 'Current password is required');
    const error = validatePassword(newPassword);
    if (error) throw httpError(400, error);

    const user = db.prepare('SELECT * FROM users WHERE id = ?').get(req.user.id);
    const valid = await bcrypt.compare(currentPassword, user.password_hash);
    if (!valid) throw httpError(400, 'Current password is incorrect');

    const hash = await bcrypt.hash(newPassword, 10);
    db.prepare('UPDATE users SET password_hash = ? WHERE id = ?').run(hash, req.user.id);
    logActivity(req.user.id, 'PASSWORD_CHANGE', user.email);

    res.json({ message: 'Password updated successfully' });
  })
);

export default router;
