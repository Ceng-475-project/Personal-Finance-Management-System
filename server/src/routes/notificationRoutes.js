/**
 * Notification routes (mounted at /api/notifications)
 *
 *  GET    /          – list the user's notifications (due-bill reminders are created at login and when a bill is added)
 *  PATCH  /read-all  – mark all notifications as read
 *  PATCH  /:id/read  – mark one notification as read
 *  DELETE /:id       – delete one notification
 */
import { Router } from 'express';
import db from '../db/database.js';
import { requireAuth } from '../middleware/authMiddleware.js';
import { httpError } from '../utils/inputValidators.js';
import { getSetting } from '../utils/routeHelpers.js';

const router = Router();
router.use(requireAuth);

/** Creates a reminder notification for any unpaid bill that is overdue or due soon (avoids duplicates). */
export function syncDueBillNotifications(userId) {
  const reminderDays = Number(getSetting('bill_reminder_days', '3'));
  const cutoff = new Date();
  cutoff.setDate(cutoff.getDate() + reminderDays);
  const cutoffIso = cutoff.toLocaleDateString('en-CA');
  const todayIso = new Date().toLocaleDateString('en-CA');

  const dueBills = db
    .prepare('SELECT title, due_date FROM bills WHERE user_id = ? AND is_paid = 0 AND due_date <= ?')
    .all(userId, cutoffIso);

  const checkExists = db.prepare('SELECT id FROM notifications WHERE user_id = ? AND message = ?');
  const insert = db.prepare("INSERT INTO notifications (user_id, type, message) VALUES (?, 'bill', ?)");

  for (const bill of dueBills) {
    const message =
      bill.due_date < todayIso
        ? `Your bill "${bill.title}" is overdue (was due ${bill.due_date}).`
        : `Reminder: "${bill.title}" is due on ${bill.due_date}.`;
    if (!checkExists.get(userId, message)) {
      insert.run(userId, message);
    }
  }
}

router.get('/', (req, res) => {
  const rows = db
    .prepare('SELECT id, type, message, is_read, created_at FROM notifications WHERE user_id = ? ORDER BY is_read ASC, id DESC LIMIT 50')
    .all(req.user.id);

  const notifications = rows.map((n) => ({ ...n, is_read: Boolean(n.is_read) }));
  const unreadCount = notifications.filter((n) => !n.is_read).length;

  res.json({ notifications, unreadCount });
});

router.patch('/read-all', (req, res) => {
  db.prepare('UPDATE notifications SET is_read = 1 WHERE user_id = ? AND is_read = 0').run(req.user.id);
  res.json({ message: 'All notifications marked as read' });
});

router.patch('/:id/read', (req, res) => {
  const result = db
    .prepare('UPDATE notifications SET is_read = 1 WHERE id = ? AND user_id = ?')
    .run(Number(req.params.id), req.user.id);
  if (result.changes === 0) throw httpError(404, 'Notification not found');
  res.json({ message: 'Notification marked as read' });
});

router.delete('/:id', (req, res) => {
  const result = db
    .prepare('DELETE FROM notifications WHERE id = ? AND user_id = ?')
    .run(Number(req.params.id), req.user.id);
  if (result.changes === 0) throw httpError(404, 'Notification not found');
  res.json({ message: 'Notification deleted' });
});

export default router;
