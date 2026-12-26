/**
 * Bill routes (mounted at /api/bills)
 *
 *  GET    /        – list the user's bills (unpaid first by due date)
 *  POST   /        – create a new bill
 *  PUT    /:id     – update an existing bill
 *  DELETE /:id     – delete a bill
 *  PATCH  /:id/pay – mark a bill as paid, record an expense transaction,
 *                    and schedule the next bill if it is recurring
 *  PATCH  /:id/unpay – undo a payment made by mistake
 */
import { Router } from 'express';
import db, { transaction } from '../db/database.js';
import { requireAuth } from '../middleware/authMiddleware.js';
import { httpError, isValidDate } from '../utils/inputValidators.js';
import { getSetting, round2 } from '../utils/routeHelpers.js';
import { checkBudgetAlerts } from '../utils/budgetUtils.js';
import { syncDueBillNotifications } from './notificationRoutes.js';

const router = Router();
router.use(requireAuth);

const RECURRENCES = ['none', 'monthly', 'yearly'];
const today = () => new Date().toLocaleDateString('en-CA');

/** The user's current balance: all income minus all expenses. */
const getBalance = (userId) =>
  round2(
    db.prepare("SELECT COALESCE(SUM(CASE WHEN type = 'income' THEN amount ELSE -amount END), 0) AS total FROM transactions WHERE user_id = ?")
      .get(userId).total
  );

/** Total amount of the bills paid in the current month (from their expense records). */
const getPaidThisMonth = (userId) =>
  round2(
    db.prepare("SELECT COALESCE(SUM(amount), 0) AS total FROM transactions WHERE user_id = ? AND description LIKE 'Bill payment:%' AND substr(date, 1, 7) = ?")
      .get(userId, today().slice(0, 7)).total
  );

const SELECT_BILL = `SELECT b.id, b.category_id, b.title, b.amount, b.due_date, b.recurrence, b.is_paid,
                            c.name AS category_name, c.icon AS category_icon, c.color AS category_color
                     FROM bills b LEFT JOIN categories c ON c.id = b.category_id`;

/** Shifts an ISO date string ('YYYY-MM-DD') forward by 1 month or 1 year. */
function nextDueDate(isoDate, recurrence) {
  const [y, m, d] = isoDate.split('-').map(Number);
  const targetYear = recurrence === 'yearly' ? y + 1 : y;
  const targetMonth = recurrence === 'monthly' ? m : m - 1; // 0-indexed next month
  const lastDay = new Date(targetYear, targetMonth + 1, 0).getDate();
  const next = new Date(targetYear, targetMonth, Math.min(d, lastDay));
  return `${next.getFullYear()}-${String(next.getMonth() + 1).padStart(2, '0')}-${String(next.getDate()).padStart(2, '0')}`;
}

/** Validates bill payload from the request body. */
function readBill(body = {}, userId) {
  const { title, due_date, recurrence = 'none', category_id = null } = body;
  const amount = round2(Number(body.amount));

  if (typeof title !== 'string' || title.trim().length < 2 || title.trim().length > 60) {
    throw httpError(400, 'Bill title must be 2-60 characters long');
  }
  if (!(amount > 0)) throw httpError(400, 'Bill amount must be greater than 0');
  if (!isValidDate(due_date)) throw httpError(400, 'Due date must be in YYYY-MM-DD format');
  if (!RECURRENCES.includes(recurrence)) throw httpError(400, 'Recurrence must be "none", "monthly" or "yearly"');

  let catId = null;
  if (category_id !== null && category_id !== '') {
    catId = Number(category_id);
    const cat = db
      .prepare("SELECT id FROM categories WHERE id = ? AND type = 'expense' AND (user_id IS NULL OR user_id = ?)")
      .get(catId, userId);
    if (!cat) throw httpError(400, 'Please select a valid expense category');
  }

  return { title: title.trim(), amount, due_date, recurrence, category_id: catId };
}

const findOne = (id, userId) => db.prepare(`${SELECT_BILL} WHERE b.id = ? AND b.user_id = ?`).get(id, userId);

router.get('/', (req, res) => {
  const rows = db
    .prepare(`${SELECT_BILL} WHERE b.user_id = ? ORDER BY b.is_paid ASC, b.due_date ASC, b.id DESC`)
    .all(req.user.id);

  res.json({
    bills: rows.map((b) => ({ ...b, is_paid: Boolean(b.is_paid) })),
    paidThisMonth: getPaidThisMonth(req.user.id),
    reminderDays: Number(getSetting('bill_reminder_days', '3')),
  });
});

router.post('/', (req, res) => {
  const b = readBill(req.body, req.user.id);
  const result = db
    .prepare('INSERT INTO bills (user_id, category_id, title, amount, due_date, recurrence) VALUES (?, ?, ?, ?, ?, ?)')
    .run(req.user.id, b.category_id, b.title, b.amount, b.due_date, b.recurrence);

  syncDueBillNotifications(req.user.id);
  const created = findOne(Number(result.lastInsertRowid), req.user.id);
  res.status(201).json({ bill: { ...created, is_paid: Boolean(created.is_paid) } });
});

router.put('/:id', (req, res) => {
  const id = Number(req.params.id);
  const existing = findOne(id, req.user.id);
  if (!existing) throw httpError(404, 'Bill not found');

  const b = readBill({ ...existing, ...req.body }, req.user.id);
  db.prepare('UPDATE bills SET category_id = ?, title = ?, amount = ?, due_date = ?, recurrence = ? WHERE id = ? AND user_id = ?')
    .run(b.category_id, b.title, b.amount, b.due_date, b.recurrence, id, req.user.id);

  const updated = findOne(id, req.user.id);
  res.json({ bill: { ...updated, is_paid: Boolean(updated.is_paid) } });
});

router.delete('/:id', (req, res) => {
  const result = db.prepare('DELETE FROM bills WHERE id = ? AND user_id = ?').run(Number(req.params.id), req.user.id);
  if (result.changes === 0) throw httpError(404, 'Bill not found');
  res.json({ message: 'Bill deleted' });
});

router.patch('/:id/pay', (req, res) => {
  const id = Number(req.params.id);
  const bill = findOne(id, req.user.id);
  if (!bill) throw httpError(404, 'Bill not found');
  if (bill.is_paid) throw httpError(409, 'This bill is already marked as paid');

  // A bill cannot be paid if there is not enough money
  const balance = getBalance(req.user.id);
  if (bill.amount > balance) {
    throw httpError(400, `Not enough balance. Your balance is ${balance.toFixed(2)} and this bill is ${bill.amount.toFixed(2)}.`);
  }

  const paidDate = today();

  const result = transaction(() => {
    db.prepare('UPDATE bills SET is_paid = 1 WHERE id = ?').run(id);

    // Record the payment as an expense transaction (fallback to "Bills & Utilities" if no category was chosen).
    const fallbackCat =
      bill.category_id ||
      db.prepare("SELECT id FROM categories WHERE type = 'expense' AND user_id IS NULL ORDER BY (name = 'Bills & Utilities') DESC LIMIT 1").get()?.id;

    let alerts = [];
    if (fallbackCat) {
      db.prepare("INSERT INTO transactions (user_id, category_id, type, amount, description, date) VALUES (?, ?, 'expense', ?, ?, ?)")
        .run(req.user.id, fallbackCat, bill.amount, `Bill payment: ${bill.title}`, paidDate);
      alerts = checkBudgetAlerts(req.user.id, fallbackCat, paidDate, bill.amount);
    }

    // If the bill repeats, automatically create the next unpaid occurrence.
    let nextBill = null;
    if (bill.recurrence !== 'none') {
      const nextDate = nextDueDate(bill.due_date, bill.recurrence);
      const nextRes = db
        .prepare('INSERT INTO bills (user_id, category_id, title, amount, due_date, recurrence) VALUES (?, ?, ?, ?, ?, ?)')
        .run(req.user.id, bill.category_id, bill.title, bill.amount, nextDate, bill.recurrence);
      const row = findOne(Number(nextRes.lastInsertRowid), req.user.id);
      nextBill = { ...row, is_paid: Boolean(row.is_paid) };
    }

    const updated = findOne(id, req.user.id);
    return { bill: { ...updated, is_paid: Boolean(updated.is_paid) }, nextBill, alerts };
  });

  res.json(result);
});

// Undo a payment made by mistake: the bill becomes unpaid again,
// its expense record and the automatically created next bill are removed.
router.patch('/:id/unpay', (req, res) => {
  const id = Number(req.params.id);
  const bill = findOne(id, req.user.id);
  if (!bill) throw httpError(404, 'Bill not found');
  if (!bill.is_paid) throw httpError(409, 'This bill is not paid yet');

  const next =
    bill.recurrence === 'none'
      ? null
      : db
          .prepare('SELECT id, is_paid FROM bills WHERE user_id = ? AND title = ? AND recurrence = ? AND due_date = ?')
          .get(req.user.id, bill.title, bill.recurrence, nextDueDate(bill.due_date, bill.recurrence));
  if (next?.is_paid) throw httpError(409, 'The next bill is already paid. Undo that payment first.');

  transaction(() => {
    db.prepare('UPDATE bills SET is_paid = 0 WHERE id = ?').run(id);
    if (next) db.prepare('DELETE FROM bills WHERE id = ?').run(next.id);
    db.prepare(
      `DELETE FROM transactions WHERE id = (
         SELECT id FROM transactions WHERE user_id = ? AND type = 'expense' AND description = ? AND amount = ?
         ORDER BY id DESC LIMIT 1)`
    ).run(req.user.id, `Bill payment: ${bill.title}`, bill.amount);
  });

  const updated = findOne(id, req.user.id);
  res.json({ bill: { ...updated, is_paid: Boolean(updated.is_paid) } });
});

export default router;
