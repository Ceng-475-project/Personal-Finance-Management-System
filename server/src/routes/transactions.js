/**
 * Transaction routes (mounted at /api/transactions)
 *
 *  GET    /     – list user's transactions with filters, search, sorting,
 *                 pagination and filtered totals (income / expense / net)
 *  POST   /     – add a new income or expense record
 *  PUT    /:id  – update an existing transaction owned by the signed-in user
 *  DELETE /:id  – delete a transaction owned by the signed-in user
 */
import { Router } from 'express';
import db from '../db/database.js';
import { requireAuth } from '../middleware/auth.js';
import { httpError } from '../utils/validators.js';
import { asyncHandler } from '../utils/helpers.js';

const router = Router();
router.use(requireAuth);

const VALID_TYPES = ['income', 'expense'];
const ISO_DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/;

const SORT_CLAUSES = {
  date_desc: 't.date DESC, t.id DESC',
  date_asc: 't.date ASC, t.id ASC',
  amount_desc: 't.amount DESC, t.date DESC',
  amount_asc: 't.amount ASC, t.date DESC',
};

/** Validates and normalizes a transaction payload, verifying category ownership & type. */
function validateTransactionPayload(body, userId) {
  const { type, category_id, amount, description = '', date } = body || {};

  if (!VALID_TYPES.includes(type)) {
    throw httpError(400, 'Transaction type must be either "income" or "expense"');
  }

  const parsedAmount = Number(amount);
  if (!Number.isFinite(parsedAmount) || parsedAmount <= 0) {
    throw httpError(400, 'Amount must be a positive number greater than 0');
  }
  const roundedAmount = Math.round(parsedAmount * 100) / 100;

  if (!date || typeof date !== 'string' || !ISO_DATE_REGEX.test(date)) {
    throw httpError(400, 'Date must be in YYYY-MM-DD format');
  }

  const catId = Number(category_id);
  if (!Number.isInteger(catId)) {
    throw httpError(400, 'Please select a valid category');
  }

  const category = db
    .prepare('SELECT id, type FROM categories WHERE id = ? AND (user_id IS NULL OR user_id = ?)')
    .get(catId, userId);
  if (!category) {
    throw httpError(400, 'Selected category does not exist');
  }
  if (category.type !== type) {
    throw httpError(400, `Selected category is for "${category.type}" transactions, not "${type}"`);
  }

  const cleanDesc = typeof description === 'string' ? description.trim().slice(0, 200) : '';
  return { type, category_id: catId, amount: roundedAmount, description: cleanDesc, date };
}

/** Fetches a single transaction joined with its category details. */
function getTransactionWithCategory(id, userId) {
  return db
    .prepare(
      `SELECT t.id, t.user_id, t.category_id, t.type, t.amount, t.description, t.date, t.created_at,
              c.name AS category_name, c.icon AS category_icon, c.color AS category_color
       FROM transactions t
       JOIN categories c ON c.id = t.category_id
       WHERE t.id = ? AND t.user_id = ?`
    )
    .get(id, userId);
}

router.get(
  '/',
  asyncHandler((req, res) => {
    const { type, categoryId, startDate, endDate, search, sort = 'date_desc' } = req.query;
    const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const limit = Math.min(100, Math.max(1, parseInt(req.query.limit, 10) || 15));
    const offset = (page - 1) * limit;

    const conditions = ['t.user_id = ?'];
    const params = [req.user.id];

    if (type && VALID_TYPES.includes(type)) {
      conditions.push('t.type = ?');
      params.push(type);
    }
    if (categoryId && Number.isInteger(Number(categoryId))) {
      conditions.push('t.category_id = ?');
      params.push(Number(categoryId));
    }
    if (startDate && ISO_DATE_REGEX.test(startDate)) {
      conditions.push('t.date >= ?');
      params.push(startDate);
    }
    if (endDate && ISO_DATE_REGEX.test(endDate)) {
      conditions.push('t.date <= ?');
      params.push(endDate);
    }
    if (search && typeof search === 'string' && search.trim()) {
      const pattern = `%${search.trim().toLowerCase()}%`;
      conditions.push('(LOWER(t.description) LIKE ? OR LOWER(c.name) LIKE ?)');
      params.push(pattern, pattern);
    }

    const whereClause = conditions.join(' AND ');
    const orderBy = SORT_CLAUSES[sort] || SORT_CLAUSES.date_desc;

    // Totals & count across ALL matching rows (not just the current page).
    const summaryRow = db
      .prepare(
        `SELECT COUNT(*) AS total,
                COALESCE(SUM(CASE WHEN t.type = 'income'  THEN t.amount ELSE 0 END), 0) AS income,
                COALESCE(SUM(CASE WHEN t.type = 'expense' THEN t.amount ELSE 0 END), 0) AS expense
         FROM transactions t
         JOIN categories c ON c.id = t.category_id
         WHERE ${whereClause}`
      )
      .get(...params);

    const transactions = db
      .prepare(
        `SELECT t.id, t.category_id, t.type, t.amount, t.description, t.date, t.created_at,
                c.name AS category_name, c.icon AS category_icon, c.color AS category_color
         FROM transactions t
         JOIN categories c ON c.id = t.category_id
         WHERE ${whereClause}
         ORDER BY ${orderBy}
         LIMIT ? OFFSET ?`
      )
      .all(...params, limit, offset);

    const income = Math.round(summaryRow.income * 100) / 100;
    const expense = Math.round(summaryRow.expense * 100) / 100;

    res.json({
      transactions,
      totals: {
        income,
        expense,
        net: Math.round((income - expense) * 100) / 100,
      },
      pagination: {
        page,
        limit,
        total: summaryRow.total,
        totalPages: Math.max(1, Math.ceil(summaryRow.total / limit)),
      },
    });
  })
);

router.post(
  '/',
  asyncHandler((req, res) => {
    const data = validateTransactionPayload(req.body, req.user.id);

    const result = db
      .prepare(
        `INSERT INTO transactions (user_id, category_id, type, amount, description, date)
         VALUES (?, ?, ?, ?, ?, ?)`
      )
      .run(req.user.id, data.category_id, data.type, data.amount, data.description, data.date);

    const created = getTransactionWithCategory(Number(result.lastInsertRowid), req.user.id);
    res.status(201).json({ transaction: created });
  })
);

router.put(
  '/:id',
  asyncHandler((req, res) => {
    const id = Number(req.params.id);
    if (!Number.isInteger(id)) throw httpError(400, 'Invalid transaction id');

    const existing = db
      .prepare('SELECT id FROM transactions WHERE id = ? AND user_id = ?')
      .get(id, req.user.id);
    if (!existing) throw httpError(404, 'Transaction not found');

    const data = validateTransactionPayload(req.body, req.user.id);

    db.prepare(
      `UPDATE transactions
       SET category_id = ?, type = ?, amount = ?, description = ?, date = ?
       WHERE id = ? AND user_id = ?`
    ).run(data.category_id, data.type, data.amount, data.description, data.date, id, req.user.id);

    const updated = getTransactionWithCategory(id, req.user.id);
    res.json({ transaction: updated });
  })
);

router.delete(
  '/:id',
  asyncHandler((req, res) => {
    const id = Number(req.params.id);
    if (!Number.isInteger(id)) throw httpError(400, 'Invalid transaction id');

    const result = db
      .prepare('DELETE FROM transactions WHERE id = ? AND user_id = ?')
      .run(id, req.user.id);
    if (result.changes === 0) throw httpError(404, 'Transaction not found');

    res.json({ message: 'Transaction deleted', id });
  })
);

export default router;
