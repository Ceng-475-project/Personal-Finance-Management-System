/**
 * Dashboard routes (mounted at /api/dashboard)
 *
 *  GET /summary – returns financial overview for the signed-in user:
 *                 total balance, current month income/expense/savings,
 *                 recent transactions, upcoming unpaid bills and unread notifications.
 */
import { Router } from 'express';
import db from '../db/database.js';
import { requireAuth } from '../middleware/auth.js';
import { asyncHandler } from '../utils/helpers.js';

const router = Router();

/** Returns current year-month as 'YYYY-MM' in local time. */
function getCurrentMonthPrefix() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  return `${y}-${m}`;
}

router.get(
  '/summary',
  requireAuth,
  asyncHandler((req, res) => {
    const userId = req.user.id;
    const monthPrefix = getCurrentMonthPrefix();

    // All-time net balance across every transaction of this user.
    const balanceRow = db
      .prepare(
        `SELECT
           COALESCE(SUM(CASE WHEN type = 'income'  THEN amount ELSE 0 END), 0) AS totalIncome,
           COALESCE(SUM(CASE WHEN type = 'expense' THEN amount ELSE 0 END), 0) AS totalExpense
         FROM transactions
         WHERE user_id = ?`
      )
      .get(userId);

    // Current month income & expense totals.
    const monthRow = db
      .prepare(
        `SELECT
           COALESCE(SUM(CASE WHEN type = 'income'  THEN amount ELSE 0 END), 0) AS monthlyIncome,
           COALESCE(SUM(CASE WHEN type = 'expense' THEN amount ELSE 0 END), 0) AS monthlyExpense
         FROM transactions
         WHERE user_id = ? AND substr(date, 1, 7) = ?`
      )
      .get(userId, monthPrefix);

    const totalBalance = Math.round((balanceRow.totalIncome - balanceRow.totalExpense) * 100) / 100;
    const monthlyIncome = Math.round(monthRow.monthlyIncome * 100) / 100;
    const monthlyExpense = Math.round(monthRow.monthlyExpense * 100) / 100;
    const monthlyNet = Math.round((monthlyIncome - monthlyExpense) * 100) / 100;

    // Last 8 transactions joined with their category details.
    const recentTransactions = db
      .prepare(
        `SELECT t.id, t.type, t.amount, t.description, t.date,
                c.name AS category_name, c.icon AS category_icon, c.color AS category_color
         FROM transactions t
         JOIN categories c ON c.id = t.category_id
         WHERE t.user_id = ?
         ORDER BY t.date DESC, t.id DESC
         LIMIT 8`
      )
      .all(userId);

    // Next 4 unpaid bills (ordered by due date ascending so overdue appear first).
    const upcomingBills = db
      .prepare(
        `SELECT b.id, b.title, b.amount, b.due_date, b.recurrence,
                c.name AS category_name, c.icon AS category_icon
         FROM bills b
         LEFT JOIN categories c ON c.id = b.category_id
         WHERE b.user_id = ? AND b.is_paid = 0
         ORDER BY b.due_date ASC
         LIMIT 4`
      )
      .all(userId);

    // Unread notification count for the navbar bell badge.
    const notifRow = db
      .prepare('SELECT COUNT(*) AS count FROM notifications WHERE user_id = ? AND is_read = 0')
      .get(userId);

    res.json({
      month: monthPrefix,
      summary: {
        totalBalance,
        monthlyIncome,
        monthlyExpense,
        monthlyNet,
      },
      recentTransactions,
      upcomingBills,
      unreadNotifications: notifRow.count,
    });
  })
);

export default router;
