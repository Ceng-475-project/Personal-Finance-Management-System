/**
 * Financial goal routes (mounted at /api/goals)
 *
 *  GET    /                  – list the user's goals with progress %
 *  POST   /                  – create a new saving goal
 *  PUT    /:id               – update goal details (recomputes status)
 *  DELETE /:id               – delete a goal and its contribution history
 *  POST   /:id/contributions – add a saving contribution and trigger milestone alerts
 */
import { Router } from 'express';
import db, { transaction } from '../db/database.js';
import { requireAuth } from '../middleware/authMiddleware.js';
import { httpError } from '../utils/inputValidators.js';
import { round2 } from '../utils/routeHelpers.js';

const router = Router();
router.use(requireAuth);

const DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/;
const MILESTONES = [25, 50, 75, 100];
const today = () => new Date().toLocaleDateString('en-CA');

/** Adds calculated progress percentage to a goal row. */
const withPercent = (goal) => ({
  ...goal,
  percent: Math.min(100, Math.round((goal.current_amount / goal.target_amount) * 100)),
});

/** Validates goal fields from the request body. */
function readGoal(body = {}) {
  const { title, deadline = null, icon = '🎯' } = body;
  const target = round2(Number(body.target_amount));

  if (typeof title !== 'string' || title.trim().length < 2 || title.trim().length > 60) {
    throw httpError(400, 'Goal title must be 2-60 characters long');
  }
  if (!(target > 0)) throw httpError(400, 'Target amount must be greater than 0');
  if (deadline && !DATE_REGEX.test(deadline)) throw httpError(400, 'Deadline must be in YYYY-MM-DD format');

  return {
    title: title.trim(),
    target_amount: target,
    deadline: deadline || null,
    icon: String(icon).trim().slice(0, 8) || '🎯',
  };
}

/** Loads a goal owned by the signed-in user or throws 404. */
function findOwnGoal(id, userId) {
  const goal = db.prepare('SELECT * FROM goals WHERE id = ? AND user_id = ?').get(id, userId);
  if (!goal) throw httpError(404, 'Goal not found');
  return goal;
}

router.get('/', (req, res) => {
  const rows = db
    .prepare(
      `SELECT * FROM goals WHERE user_id = ?
       ORDER BY (status = 'completed') ASC, COALESCE(deadline, '9999-12-31') ASC, id DESC`
    )
    .all(req.user.id);

  res.json({ goals: rows.map(withPercent) });
});

router.post('/', (req, res) => {
  const g = readGoal(req.body);
  const result = db
    .prepare('INSERT INTO goals (user_id, title, target_amount, deadline, icon) VALUES (?, ?, ?, ?, ?)')
    .run(req.user.id, g.title, g.target_amount, g.deadline, g.icon);

  const created = db.prepare('SELECT * FROM goals WHERE id = ?').get(Number(result.lastInsertRowid));
  res.status(201).json({ goal: withPercent(created) });
});

router.put('/:id', (req, res) => {
  const existing = findOwnGoal(Number(req.params.id), req.user.id);
  const g = readGoal({ ...existing, ...req.body });
  const status = existing.current_amount >= g.target_amount ? 'completed' : 'active';

  db.prepare('UPDATE goals SET title = ?, target_amount = ?, deadline = ?, icon = ?, status = ? WHERE id = ?')
    .run(g.title, g.target_amount, g.deadline, g.icon, status, existing.id);

  const updated = db.prepare('SELECT * FROM goals WHERE id = ?').get(existing.id);
  res.json({ goal: withPercent(updated) });
});

router.delete('/:id', (req, res) => {
  const existing = findOwnGoal(Number(req.params.id), req.user.id);
  db.prepare('DELETE FROM goals WHERE id = ?').run(existing.id);
  res.json({ message: 'Goal deleted' });
});

router.post('/:id/contributions', (req, res) => {
  const existing = findOwnGoal(Number(req.params.id), req.user.id);
  const amount = round2(Number(req.body?.amount));
  const note = String(req.body?.note || '').trim().slice(0, 120);
  const date = req.body?.date || today();

  if (!(amount > 0)) throw httpError(400, 'Contribution amount must be greater than 0');
  if (!DATE_REGEX.test(date)) throw httpError(400, 'Date must be in YYYY-MM-DD format');

  const result = transaction(() => {
    const beforePct = (existing.current_amount / existing.target_amount) * 100;
    const newCurrent = round2(existing.current_amount + amount);
    const afterPct = (newCurrent / existing.target_amount) * 100;
    const status = newCurrent >= existing.target_amount ? 'completed' : 'active';

    db.prepare('INSERT INTO goal_contributions (goal_id, amount, note, date) VALUES (?, ?, ?, ?)')
      .run(existing.id, amount, note, date);
    db.prepare('UPDATE goals SET current_amount = ?, status = ? WHERE id = ?')
      .run(newCurrent, status, existing.id);

    // Trigger a notification for the highest milestone crossed (25 / 50 / 75 / 100%).
    const crossed = MILESTONES.filter((m) => beforePct < m && afterPct >= m);
    let milestone = null;
    if (crossed.length > 0) {
      const top = crossed[crossed.length - 1];
      milestone =
        top === 100
          ? `Goal completed! You reached your "${existing.title}" target.`
          : `Milestone reached: you are ${top}% of the way to "${existing.title}"!`;
      db.prepare("INSERT INTO notifications (user_id, type, message) VALUES (?, 'goal', ?)").run(req.user.id, milestone);
    }

    const updated = db.prepare('SELECT * FROM goals WHERE id = ?').get(existing.id);
    return { goal: withPercent(updated), milestone };
  });

  res.status(201).json(result);
});

export default router;
