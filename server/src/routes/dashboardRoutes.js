/**
 * Dashboard route (mounted at /api/dashboard)
 *
 *  GET /summary – overall balance, this month's income / expense, the latest
 *                 transactions, upcoming unpaid bills and unread notifications.
 */
import { Router } from 'express';
import db from '../db/database.js';
import { requireAuth } from '../middleware/authMiddleware.js';
import { round2 } from '../utils/routeHelpers.js';

const router = Router();

router.get('/summary', requireAuth, (req, res) => {
  const userId = req.user.id;
  const now = new Date();
  const month = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`; // 'YYYY-MM'

  // Income and expense totals; the second query only counts the current month.
  const totalsSql = `SELECT COALESCE(SUM(CASE WHEN type = 'income'  THEN amount END), 0) AS income,
                            COALESCE(SUM(CASE WHEN type = 'expense' THEN amount END), 0) AS expense
                     FROM transactions WHERE user_id = ?`;
  const all = db.prepare(totalsSql).get(userId);
  const monthly = db.prepare(`${totalsSql} AND substr(date, 1, 7) = ?`).get(userId, month);

  const recentTransactions = db
    .prepare(
      `SELECT t.id, t.type, t.amount, t.description, t.date,
              c.name AS category_name, c.icon AS category_icon, c.color AS category_color
       FROM transactions t JOIN categories c ON c.id = t.category_id
       WHERE t.user_id = ? ORDER BY t.date DESC, t.id DESC LIMIT 8`
    )
    .all(userId);

  // Oldest due date first, so overdue bills appear at the top
  const upcomingBills = db
    .prepare(
      `SELECT b.id, b.title, b.amount, b.due_date, b.recurrence, c.icon AS category_icon
       FROM bills b LEFT JOIN categories c ON c.id = b.category_id
       WHERE b.user_id = ? AND b.is_paid = 0 ORDER BY b.due_date LIMIT 4`
    )
    .all(userId);

  const { count } = db.prepare('SELECT COUNT(*) AS count FROM notifications WHERE user_id = ? AND is_read = 0').get(userId);

  res.json({
    month,
    summary: {
      totalBalance: round2(all.income - all.expense),
      monthlyIncome: round2(monthly.income),
      monthlyExpense: round2(monthly.expense),
      monthlyNet: round2(monthly.income - monthly.expense),
    },
    recentTransactions,
    upcomingBills,
    unreadNotifications: count,
  });
});

export default router;
