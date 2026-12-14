/**
 * Budget routes (mounted at /api/budgets)
 *
 *  GET    /     – the user's budgets with spent amount and percent used
 *  POST   /     – create a budget for an expense category (monthly or yearly)
 *  PUT    /:id  – change the amount or period of a budget
 *  DELETE /:id  – delete a budget
 */
import { Router } from 'express';
import db from '../db/database.js';
import { requireAuth } from '../middleware/authMiddleware.js';
import { httpError } from '../utils/inputValidators.js';
import { getSetting, round2 } from '../utils/routeHelpers.js';
import { getBudgets } from '../utils/budgetUtils.js';

const router = Router();
router.use(requireAuth);

const today = () => new Date().toLocaleDateString('en-CA'); // 'YYYY-MM-DD' in local time

/** Validates period and amount from the request body. */
function readBudget(body = {}) {
  const amount = round2(Number(body.amount));
  if (!['monthly', 'yearly'].includes(body.period)) throw httpError(400, 'Period must be "monthly" or "yearly"');
  if (!(amount > 0)) throw httpError(400, 'Budget amount must be greater than 0');
  return { period: body.period, amount };
}

/** Loads a budget of the signed-in user or answers 404. */
function findOwnBudget(id, userId) {
  const budget = db.prepare('SELECT * FROM budgets WHERE id = ? AND user_id = ?').get(id, userId);
  if (!budget) throw httpError(404, 'Budget not found');
  return budget;
}

/** A user can have only one budget per category and period. */
function isDuplicate(userId, categoryId, period, exceptId = 0) {
  return Boolean(
    db.prepare('SELECT id FROM budgets WHERE id != ? AND user_id = ? AND category_id = ? AND period = ?').get(exceptId, userId, categoryId, period)
  );
}

const findWithSpent = (userId, budget) => getBudgets(userId, today(), budget.category_id).find((b) => b.id === budget.id);

router.get('/', (req, res) => {
  res.json({
    budgets: getBudgets(req.user.id, today()),
    warningThreshold: Number(getSetting('budget_warning_threshold', '80')),
  });
});

router.post('/', (req, res) => {
  const { period, amount } = readBudget(req.body);
  const categoryId = Number(req.body.category_id);

  const category = db
    .prepare('SELECT type FROM categories WHERE id = ? AND (user_id IS NULL OR user_id = ?)')
    .get(categoryId, req.user.id);
  if (!category) throw httpError(400, 'Please select a valid category');
  if (category.type !== 'expense') throw httpError(400, 'Budgets can only be set for expense categories');
  if (isDuplicate(req.user.id, categoryId, period)) throw httpError(409, `You already have a ${period} budget for this category`);

  const result = db
    .prepare('INSERT INTO budgets (user_id, category_id, period, amount) VALUES (?, ?, ?, ?)')
    .run(req.user.id, categoryId, period, amount);
  res.status(201).json({ budget: findWithSpent(req.user.id, { id: Number(result.lastInsertRowid), category_id: categoryId }) });
});

router.put('/:id', (req, res) => {
  const existing = findOwnBudget(Number(req.params.id), req.user.id);
  const { period, amount } = readBudget({ ...existing, ...req.body });
  if (isDuplicate(req.user.id, existing.category_id, period, existing.id)) {
    throw httpError(409, `You already have a ${period} budget for this category`);
  }

  db.prepare('UPDATE budgets SET period = ?, amount = ? WHERE id = ?').run(period, amount, existing.id);
  res.json({ budget: findWithSpent(req.user.id, existing) });
});

router.delete('/:id', (req, res) => {
  const existing = findOwnBudget(Number(req.params.id), req.user.id);
  db.prepare('DELETE FROM budgets WHERE id = ?').run(existing.id);
  res.json({ message: 'Budget deleted' });
});

export default router;
