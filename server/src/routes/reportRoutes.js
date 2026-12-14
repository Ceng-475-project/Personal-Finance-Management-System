/**
 * Financial report routes (mounted at /api/reports)
 *
 *  GET /by-category – totals grouped by category (for pie/donut chart)
 *  GET /monthly     – monthly income, expense and net series (for bar & line charts)
 */
import { Router } from 'express';
import db from '../db/database.js';
import { requireAuth } from '../middleware/authMiddleware.js';
import { round2 } from '../utils/routeHelpers.js';

const router = Router();
router.use(requireAuth);

const DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/;

/** Returns an array of the last `count` year-month strings ('YYYY-MM') in order. */
function lastMonths(count) {
  const now = new Date();
  const list = [];
  for (let i = count - 1; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    list.push(`${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`);
  }
  return list;
}

router.get('/by-category', (req, res) => {
  const type = req.query.type === 'income' ? 'income' : 'expense';
  const { startDate, endDate } = req.query;

  const where = ['t.user_id = ?', 't.type = ?'];
  const params = [req.user.id, type];
  if (DATE_REGEX.test(startDate)) { where.push('t.date >= ?'); params.push(startDate); }
  if (DATE_REGEX.test(endDate)) { where.push('t.date <= ?'); params.push(endDate); }

  const rows = db
    .prepare(
      `SELECT c.id, c.name, c.icon, c.color, SUM(t.amount) AS total
       FROM transactions t JOIN categories c ON c.id = t.category_id
       WHERE ${where.join(' AND ')}
       GROUP BY c.id
       ORDER BY total DESC`
    )
    .all(...params);

  const grandTotal = round2(rows.reduce((sum, r) => sum + r.total, 0));
  const categories = rows.map((r) => ({
    ...r,
    total: round2(r.total),
    percent: grandTotal > 0 ? Math.round((r.total / grandTotal) * 100) : 0,
  }));

  res.json({ type, grandTotal, categories });
});

router.get('/monthly', (req, res) => {
  const count = Math.min(24, Math.max(1, parseInt(req.query.months, 10) || 6));
  const keys = lastMonths(count);
  const firstDate = `${keys[0]}-01`;

  const rows = db
    .prepare(
      `SELECT substr(date, 1, 7) AS month,
              COALESCE(SUM(CASE WHEN type = 'income'  THEN amount END), 0) AS income,
              COALESCE(SUM(CASE WHEN type = 'expense' THEN amount END), 0) AS expense
       FROM transactions
       WHERE user_id = ? AND date >= ?
       GROUP BY month`
    )
    .all(req.user.id, firstDate);

  // Fill every month in the range (even months with 0 transactions) so charts stay continuous.
  const byMonth = Object.fromEntries(rows.map((r) => [r.month, r]));
  const months = keys.map((month) => {
    const income = round2(byMonth[month]?.income || 0);
    const expense = round2(byMonth[month]?.expense || 0);
    return { month, income, expense, net: round2(income - expense) };
  });

  const income = round2(months.reduce((s, m) => s + m.income, 0));
  const expense = round2(months.reduce((s, m) => s + m.expense, 0));

  res.json({
    months,
    totals: { income, expense, net: round2(income - expense) },
  });
});

export default router;
