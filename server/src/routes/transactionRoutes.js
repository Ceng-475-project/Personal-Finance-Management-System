/**
 * Transaction routes (mounted at /api/transactions)
 *
 *  GET    /     – list with filters, search, sorting, pagination and filtered totals
 *  POST   /     – add an income or expense
 *  PUT    /:id  – update a transaction of the signed-in user
 *  DELETE /:id  – delete a transaction of the signed-in user
 */
import { Router } from 'express';
import db from '../db/database.js';
import { requireAuth } from '../middleware/authMiddleware.js';
import { httpError, isValidDate } from '../utils/inputValidators.js';
import { round2 } from '../utils/routeHelpers.js';
import { checkBudgetAlerts } from '../utils/budgetUtils.js';

const router = Router();
router.use(requireAuth);

const DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/;
const SORTS = {
  date_desc: 't.date DESC, t.id DESC',
  date_asc: 't.date ASC, t.id ASC',
  amount_desc: 't.amount DESC',
  amount_asc: 't.amount ASC',
};

// Transaction columns plus the category details shown in the UI
const SELECT_TX = `SELECT t.id, t.category_id, t.type, t.amount, t.description, t.date,
                          c.name AS category_name, c.icon AS category_icon, c.color AS category_color
                   FROM transactions t JOIN categories c ON c.id = t.category_id`;

/** Validates the request body (including category ownership and type) and returns clean fields. */
function readTransaction(body = {}, userId) {
  const { type, category_id, description = '', date } = body;
  const amount = round2(Number(body.amount));

  if (!['income', 'expense'].includes(type)) throw httpError(400, 'Type must be "income" or "expense"');
  if (!(amount > 0)) throw httpError(400, 'Amount must be greater than 0');
  if (!isValidDate(date)) throw httpError(400, 'Date must be in YYYY-MM-DD format');

  const category = db
    .prepare('SELECT type FROM categories WHERE id = ? AND (user_id IS NULL OR user_id = ?)')
    .get(Number(category_id), userId);
  if (!category) throw httpError(400, 'Please select a valid category');
  if (category.type !== type) throw httpError(400, `This category is for ${category.type} transactions`);

  return { type, category_id: Number(category_id), amount, description: String(description).trim().slice(0, 200), date };
}

const findOne = (id, userId) => db.prepare(`${SELECT_TX} WHERE t.id = ? AND t.user_id = ?`).get(id, userId);

router.get('/', (req, res) => {
  const { type, categoryId, startDate, endDate, search, sort } = req.query;
  const page = Math.max(1, parseInt(req.query.page, 10) || 1);
  const limit = Math.min(100, Math.max(1, parseInt(req.query.limit, 10) || 15));

  // Build the WHERE clause from the filters that were sent
  const where = ['t.user_id = ?'];
  const params = [req.user.id];
  if (['income', 'expense'].includes(type)) { where.push('t.type = ?'); params.push(type); }
  if (Number.isInteger(Number(categoryId)) && categoryId) { where.push('t.category_id = ?'); params.push(Number(categoryId)); }
  if (DATE_REGEX.test(startDate)) { where.push('t.date >= ?'); params.push(startDate); }
  if (DATE_REGEX.test(endDate)) { where.push('t.date <= ?'); params.push(endDate); }
  if (search?.trim()) {
    where.push('(LOWER(t.description) LIKE ? OR LOWER(c.name) LIKE ?)');
    params.push(`%${search.trim().toLowerCase()}%`, `%${search.trim().toLowerCase()}%`);
  }
  const whereSql = where.join(' AND ');

  // Totals cover ALL matching rows, not only the current page
  const sums = db
    .prepare(
      `SELECT COUNT(*) AS total,
              COALESCE(SUM(CASE WHEN t.type = 'income'  THEN t.amount END), 0) AS income,
              COALESCE(SUM(CASE WHEN t.type = 'expense' THEN t.amount END), 0) AS expense
       FROM transactions t JOIN categories c ON c.id = t.category_id WHERE ${whereSql}`
    )
    .get(...params);

  const transactions = db
    .prepare(`${SELECT_TX} WHERE ${whereSql} ORDER BY ${SORTS[sort] || SORTS.date_desc} LIMIT ? OFFSET ?`)
    .all(...params, limit, (page - 1) * limit);

  res.json({
    transactions,
    totals: { income: round2(sums.income), expense: round2(sums.expense), net: round2(sums.income - sums.expense) },
    pagination: { page, limit, total: sums.total, totalPages: Math.max(1, Math.ceil(sums.total / limit)) },
  });
});

router.post('/', (req, res) => {
  const t = readTransaction(req.body, req.user.id);
  const result = db
    .prepare('INSERT INTO transactions (user_id, category_id, type, amount, description, date) VALUES (?, ?, ?, ?, ?, ?)')
    .run(req.user.id, t.category_id, t.type, t.amount, t.description, t.date);
  // an expense can push a budget over its warning limit
  const alerts = t.type === 'expense' ? checkBudgetAlerts(req.user.id, t.category_id, t.date, t.amount) : [];
  res.status(201).json({ transaction: findOne(Number(result.lastInsertRowid), req.user.id), alerts });
});

router.put('/:id', (req, res) => {
  const id = Number(req.params.id);
  const before = findOne(id, req.user.id);
  if (!before) throw httpError(404, 'Transaction not found');

  const t = readTransaction(req.body, req.user.id);
  db.prepare('UPDATE transactions SET category_id = ?, type = ?, amount = ?, description = ?, date = ? WHERE id = ? AND user_id = ?')
    .run(t.category_id, t.type, t.amount, t.description, t.date, id, req.user.id);
  // only the extra spending counts for the budget warning
  const added = before.type === 'expense' && before.category_id === t.category_id ? t.amount - before.amount : t.amount;
  const alerts = t.type === 'expense' && added > 0 ? checkBudgetAlerts(req.user.id, t.category_id, t.date, added) : [];
  res.json({ transaction: findOne(id, req.user.id), alerts });
});

router.delete('/:id', (req, res) => {
  const result = db.prepare('DELETE FROM transactions WHERE id = ? AND user_id = ?').run(Number(req.params.id), req.user.id);
  if (result.changes === 0) throw httpError(404, 'Transaction not found');
  res.json({ message: 'Transaction deleted' });
});

export default router;
