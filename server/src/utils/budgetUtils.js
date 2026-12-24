/**
 * Budget helpers shared by the budget routes and the transaction routes.
 *
 *  getBudgets()        – a user's budgets together with the amount already spent in the period
 *  checkBudgetAlerts() – called after an expense is saved: warns when a budget reaches the
 *                        warning threshold (default 80%) or is exceeded, and stores a notification
 */
import db from '../db/database.js';
import { getSetting, round2 } from './routeHelpers.js';

/**
 * @param {number} userId
 * @param {string} refDate - 'YYYY-MM-DD'. Monthly budgets use its month, yearly budgets its year.
 * @param {number|null} categoryId - only return the budget of this category (optional)
 */
export function getBudgets(userId, refDate, categoryId = null) {
  const rows = db
    .prepare(
      `SELECT b.id, b.category_id, b.period, b.amount,
              c.name AS category_name, c.icon AS category_icon, c.color AS category_color,
              (SELECT COALESCE(SUM(t.amount), 0) FROM transactions t
               WHERE t.user_id = b.user_id AND t.category_id = b.category_id AND t.type = 'expense'
                 AND substr(t.date, 1, CASE b.period WHEN 'monthly' THEN 7 ELSE 4 END)
                   = substr(?, 1, CASE b.period WHEN 'monthly' THEN 7 ELSE 4 END)) AS spent,
              (SELECT COALESCE(SUM(t.amount), 0) FROM transactions t
               WHERE t.user_id = b.user_id AND t.category_id = b.category_id AND t.type = 'expense'
                 AND substr(t.date, 1, 4) = substr(?, 1, 4)) AS year_spent
       FROM budgets b JOIN categories c ON c.id = b.category_id
       WHERE b.user_id = ? AND (? IS NULL OR b.category_id = ?)
       ORDER BY c.name`
    )
    .all(refDate, refDate, userId, categoryId, categoryId);

  return rows.map((b) => ({ ...b, spent: round2(b.spent), year_spent: round2(b.year_spent), percent: Math.round((b.spent / b.amount) * 100) }));
}

/**
 * @param {number} addedAmount - how much the saved expense increased the spending
 * @returns {string[]} warning messages (also saved as notifications)
 */
export function checkBudgetAlerts(userId, categoryId, date, addedAmount) {
  const threshold = Number(getSetting('budget_warning_threshold', '80'));
  const alerts = [];

  for (const b of getBudgets(userId, date, categoryId)) {
    const now = (b.spent / b.amount) * 100;
    const before = ((b.spent - addedAmount) / b.amount) * 100;

    // only warn when this expense crossed a limit (not on every later expense)
    let message = null;
    if (now >= 100 && before < 100) {
      message = `You exceeded your ${b.period} ${b.category_name} budget: ${b.spent.toFixed(2)} of ${b.amount.toFixed(2)} spent.`;
    } else if (now >= threshold && before < threshold) {
      message = `You have used ${b.percent}% of your ${b.period} ${b.category_name} budget.`;
    }

    if (message) {
      alerts.push(message);
      db.prepare("INSERT INTO notifications (user_id, type, message) VALUES (?, 'budget', ?)").run(userId, message);
    }
  }
  return alerts;
}
