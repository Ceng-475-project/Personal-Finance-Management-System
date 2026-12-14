/**
 * Category routes (mounted at /api/categories)
 *
 *  GET    /     – default categories + the signed-in user's own categories
 *  POST   /     – create a custom category
 *  PUT    /:id  – update a custom category (default categories are protected)
 *  DELETE /:id  – delete a custom category (blocked while transactions use it)
 */
import { Router } from 'express';
import db from '../db/database.js';
import { requireAuth } from '../middleware/authMiddleware.js';
import { httpError } from '../utils/inputValidators.js';

const router = Router();
router.use(requireAuth);

/** Validates the request body and returns clean category fields. */
function readCategory(body = {}) {
  const { name, type, color = '#6366f1', icon = '🏷️' } = body;
  if (typeof name !== 'string' || name.trim().length < 2 || name.trim().length > 40) {
    throw httpError(400, 'Category name must be 2-40 characters long');
  }
  if (!['income', 'expense'].includes(type)) throw httpError(400, 'Type must be "income" or "expense"');
  if (!/^#[0-9a-fA-F]{6}$/.test(color)) throw httpError(400, 'Color must be a hex code like #4f46e5');
  return { name: name.trim(), type, color, icon: String(icon).trim().slice(0, 8) || '🏷️' };
}

/** Loads a category the user is allowed to change (own custom category). */
function findOwnCategory(id, userId) {
  const category = db.prepare('SELECT * FROM categories WHERE id = ?').get(id);
  if (!category) throw httpError(404, 'Category not found');
  if (category.user_id === null) throw httpError(403, 'Default categories cannot be changed');
  if (category.user_id !== userId) throw httpError(404, 'Category not found');
  return category;
}

/** True when the user already sees a category with this name and type. */
function nameTaken(userId, name, type, exceptId = 0) {
  return Boolean(
    db
      .prepare(
        `SELECT id FROM categories
         WHERE id != ? AND (user_id IS NULL OR user_id = ?) AND LOWER(name) = LOWER(?) AND type = ?`
      )
      .get(exceptId, userId, name, type)
  );
}

const usageCount = (id) => db.prepare('SELECT COUNT(*) AS c FROM transactions WHERE category_id = ?').get(id).c;

router.get('/', (req, res) => {
  const rows = db
    .prepare(
      `SELECT id, user_id, name, type, color, icon FROM categories
       WHERE user_id IS NULL OR user_id = ?
       ORDER BY type, (user_id IS NOT NULL), name`
    )
    .all(req.user.id);
  res.json({ categories: rows.map((c) => ({ ...c, is_default: c.user_id === null })) });
});

router.post('/', (req, res) => {
  const { name, type, color, icon } = readCategory(req.body);
  if (nameTaken(req.user.id, name, type)) throw httpError(409, 'A category with this name and type already exists');

  const result = db
    .prepare('INSERT INTO categories (user_id, name, type, color, icon) VALUES (?, ?, ?, ?, ?)')
    .run(req.user.id, name, type, color, icon);
  const category = db.prepare('SELECT * FROM categories WHERE id = ?').get(Number(result.lastInsertRowid));
  res.status(201).json({ category: { ...category, is_default: false } });
});

router.put('/:id', (req, res) => {
  const existing = findOwnCategory(Number(req.params.id), req.user.id);
  const { name, type, color, icon } = readCategory({ ...existing, ...req.body });

  // Changing the type of a used category would break its transactions.
  if (type !== existing.type && usageCount(existing.id) > 0) {
    throw httpError(409, 'The type cannot be changed because transactions already use this category');
  }
  if (nameTaken(req.user.id, name, type, existing.id)) throw httpError(409, 'Another category with this name already exists');

  db.prepare('UPDATE categories SET name = ?, type = ?, color = ?, icon = ? WHERE id = ?').run(name, type, color, icon, existing.id);
  res.json({ category: { ...existing, name, type, color, icon, is_default: false } });
});

router.delete('/:id', (req, res) => {
  const existing = findOwnCategory(Number(req.params.id), req.user.id);
  const used = usageCount(existing.id);
  if (used > 0) {
    throw httpError(409, `This category cannot be deleted because it is used by ${used} transaction(s)`);
  }
  db.prepare('DELETE FROM categories WHERE id = ?').run(existing.id);
  res.json({ message: 'Category deleted', id: existing.id });
});

export default router;
