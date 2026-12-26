/**
 * Admin & Moderator routes (mounted at /api/admin)
 *
 *  Admin + Moderator:
 *    GET   /analytics        – platform counts, uptime and monthly usage trend
 *    GET   /users            – list all user accounts
 *    PATCH /users/:id/status – activate / deactivate a user (moderators: regular users only)
 *    GET   /logs             – recent system activity logs
 *
 *  Admin only:
 *    PATCH  /users/:id/role  – change a user's role
 *    DELETE /users/:id       – delete a user account
 *    GET    /settings        – read global system settings
 *    PUT    /settings        – update global system settings
 */
import { Router } from 'express';
import db from '../db/database.js';
import { requireAuth, requireRole } from '../middleware/authMiddleware.js';
import { httpError } from '../utils/inputValidators.js';
import { logActivity, round2 } from '../utils/routeHelpers.js';

const router = Router();
router.use(requireAuth, requireRole('admin', 'moderator'));

const VALID_ROLES = ['admin', 'moderator', 'user'];
const VALID_CURRENCIES = ['TRY', 'USD', 'EUR', 'GBP'];

router.get('/analytics', (req, res) => {
  const count = (table) => db.prepare(`SELECT COUNT(*) AS c FROM ${table}`).get().c;
  const activeUsers = db.prepare('SELECT COUNT(*) AS c FROM users WHERE is_active = 1').get().c;

  const monthlyTrend = db
    .prepare(
      `SELECT substr(date, 1, 7) AS month,
              COUNT(*) AS txCount,
              COALESCE(SUM(CASE WHEN type = 'income' THEN amount END), 0) AS totalIncome,
              COALESCE(SUM(CASE WHEN type = 'expense' THEN amount END), 0) AS totalExpense
       FROM transactions
       GROUP BY month
       ORDER BY month DESC
       LIMIT 6`
    )
    .all()
    .reverse();

  res.json({
    stats: {
      totalUsers: count('users'),
      activeUsers,
      totalTransactions: count('transactions'),
      totalBudgets: count('budgets'),
      totalGoals: count('goals'),
      totalBills: count('bills'),
      uptimeSeconds: Math.round(process.uptime()),
    },
    monthlyTrend: monthlyTrend.map((m) => ({ ...m, totalIncome: round2(m.totalIncome), totalExpense: round2(m.totalExpense) })),
  });
});

router.get('/users', (req, res) => {
  const rows = db
    .prepare(
      `SELECT u.id, u.name, u.email, u.role, u.is_active, u.currency, u.last_login_at, u.created_at,
              (SELECT COUNT(*) FROM transactions t WHERE t.user_id = u.id) AS transaction_count,
              (SELECT COALESCE(SUM(amount), 0) FROM transactions t WHERE t.user_id = u.id AND t.type = 'income') AS total_income,
              (SELECT COALESCE(SUM(amount), 0) FROM transactions t WHERE t.user_id = u.id AND t.type = 'expense') AS total_expense
       FROM users u
       ORDER BY u.id ASC`
    )
    .all();

  // Gelir ve gider toplamlarını sadece admin görür, moderatöre gönderilmez
  const users = rows.map(({ total_income, total_expense, ...u }) => ({
    ...u,
    is_active: Boolean(u.is_active),
    ...(req.user.role === 'admin' && { total_income: round2(total_income), total_expense: round2(total_expense) }),
  }));

  res.json({ users });
});

router.patch('/users/:id/status', (req, res) => {
  const targetId = Number(req.params.id);
  if (targetId === req.user.id) throw httpError(400, 'You cannot deactivate your own account');

  const target = db.prepare('SELECT id, email, role, is_active FROM users WHERE id = ?').get(targetId);
  if (!target) throw httpError(404, 'User not found');

  if (req.user.role === 'moderator' && target.role !== 'user') {
    throw httpError(403, 'Moderators can only manage regular user accounts');
  }

  const nextActive = req.body?.is_active ? 1 : 0;
  db.prepare('UPDATE users SET is_active = ? WHERE id = ?').run(nextActive, targetId);
  logActivity(req.user.id, 'USER_STATUS_CHANGE', `${target.email} -> ${nextActive ? 'active' : 'inactive'}`);

  res.json({ id: targetId, is_active: Boolean(nextActive) });
});

router.patch('/users/:id/role', requireRole('admin'), (req, res) => {
  const targetId = Number(req.params.id);
  const { role } = req.body || {};
  if (targetId === req.user.id) throw httpError(400, 'You cannot change your own role');
  if (!VALID_ROLES.includes(role)) throw httpError(400, 'Role must be admin, moderator or user');

  const target = db.prepare('SELECT id, email FROM users WHERE id = ?').get(targetId);
  if (!target) throw httpError(404, 'User not found');

  db.prepare('UPDATE users SET role = ? WHERE id = ?').run(role, targetId);
  logActivity(req.user.id, 'USER_ROLE_CHANGE', `${target.email} -> ${role}`);

  res.json({ id: targetId, role });
});

router.delete('/users/:id', requireRole('admin'), (req, res) => {
  const targetId = Number(req.params.id);
  if (targetId === req.user.id) throw httpError(400, 'You cannot delete your own account');

  const target = db.prepare('SELECT id, email FROM users WHERE id = ?').get(targetId);
  if (!target) throw httpError(404, 'User not found');

  db.prepare('DELETE FROM users WHERE id = ?').run(targetId);
  logActivity(req.user.id, 'USER_DELETE', target.email);

  res.json({ message: 'User deleted' });
});

router.get('/settings', requireRole('admin'), (req, res) => {
  const rows = db.prepare('SELECT key, value FROM settings').all();
  res.json({ settings: Object.fromEntries(rows.map((r) => [r.key, r.value])) });
});

router.put('/settings', requireRole('admin'), (req, res) => {
  const body = req.body || {};
  const updates = [];

  if (body.default_currency !== undefined) {
    if (!VALID_CURRENCIES.includes(body.default_currency)) throw httpError(400, 'Unsupported currency');
    updates.push(['default_currency', body.default_currency]);
  }
  if (body.registration_open !== undefined) {
    updates.push(['registration_open', String(Boolean(body.registration_open))]);
  }
  if (body.maintenance_mode !== undefined) {
    updates.push(['maintenance_mode', String(Boolean(body.maintenance_mode))]);
  }
  if (body.budget_warning_threshold !== undefined) {
    const t = Number(body.budget_warning_threshold);
    if (!Number.isFinite(t) || t < 10 || t > 100) throw httpError(400, 'Budget warning threshold must be 10-100');
    updates.push(['budget_warning_threshold', String(Math.round(t))]);
  }
  if (body.bill_reminder_days !== undefined) {
    const d = Number(body.bill_reminder_days);
    if (!Number.isFinite(d) || d < 1 || d > 30) throw httpError(400, 'Bill reminder days must be 1-30');
    updates.push(['bill_reminder_days', String(Math.round(d))]);
  }

  const upsert = db.prepare('INSERT OR REPLACE INTO settings (key, value) VALUES (?, ?)');
  updates.forEach(([k, v]) => upsert.run(k, v));
  logActivity(req.user.id, 'SETTINGS_UPDATE', updates.map(([k, v]) => `${k}=${v}`).join(', '));

  const rows = db.prepare('SELECT key, value FROM settings').all();
  res.json({ settings: Object.fromEntries(rows.map((r) => [r.key, r.value])) });
});

router.get('/logs', (req, res) => {
  const logs = db
    .prepare(
      `SELECT l.id, l.action, l.details, l.created_at, u.email AS user_email, u.name AS user_name
       FROM activity_logs l LEFT JOIN users u ON u.id = l.user_id
       ORDER BY l.id DESC
       LIMIT 50`
    )
    .all();

  res.json({ logs });
});

export default router;
