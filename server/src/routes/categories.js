/**
 * Category routes (mounted at /api/categories)
 *
 *  GET    /     – list default categories + signed-in user's custom categories
 *  POST   /     – create a custom category for the signed-in user
 *  PUT    /:id  – update a custom category (default categories are protected)
 *  DELETE /:id  – delete a custom category (blocked if used by any transaction)
 */
import { Router } from 'express';
import db from '../db/database.js';
import { requireAuth } from '../middleware/auth.js';
import { httpError } from '../utils/validators.js';
import { asyncHandler, logActivity } from '../utils/helpers.js';

const router = Router();
router.use(requireAuth);

const VALID_TYPES = ['income', 'expense'];
const HEX_COLOR_REGEX = /^#[0-9a-fA-F]{6}$/;

function validateCategoryPayload(body) {
  const { name, type, color = '#6366f1', icon = '💰' } = body || {};
  if (!name || typeof name !== 'string' || name.trim().length < 2) {
    throw httpError(400, 'Category name must be at least 2 characters long');
  }
  if (name.trim().length > 40) {
    throw httpError(400, 'Category name cannot be longer than 40 characters');
  }
  if (!VALID_TYPES.includes(type)) {
    throw httpError(400, 'Category type must be either "income" or "expense"');
  }
  if (typeof color !== 'string' || !HEX_COLOR_REGEX.test(color.trim())) {
    throw httpError(400, 'Color must be a valid hex code (e.g. #4f46e5)');
  }
  const cleanIcon = typeof icon === 'string' && icon.trim() ? icon.trim().slice(0, 8) : '💰';
  return { name: name.trim(), type, color: color.trim(), icon: cleanIcon };
}

router.get(
  '/',
  asyncHandler((req, res) => {
    const { type } = req.query;
    const params = [req.user.id, req.user.id];
    let typeFilter = '';

    if (type && VALID_TYPES.includes(type)) {
      typeFilter = 'AND c.type = ?';
      params.push(type);
    }

    // Include usage count for this user so the UI can warn before deletion.
    const rows = db
      .prepare(
        `SELECT c.id, c.user_id, c.name, c.type, c.color, c.icon, c.created_at,
                (SELECT COUNT(*) FROM transactions t
                 WHERE t.category_id = c.id AND t.user_id = ?) AS transaction_count
         FROM categories c
         WHERE (c.user_id IS NULL OR c.user_id = ?) ${typeFilter}
         ORDER BY c.type ASC, (c.user_id IS NOT NULL) ASC, c.name ASC`
      )
      .all(...params);

    const categories = rows.map((row) => ({
      ...row,
      is_default: row.user_id === null,
    }));

    res.json({ categories });
  })
);

router.post(
  '/',
  asyncHandler((req, res) => {
    const { name, type, color, icon } = validateCategoryPayload(req.body);

    // Prevent duplicates with default categories or the user's own categories.
    const existing = db
      .prepare(
        `SELECT id FROM categories
         WHERE (user_id IS NULL OR user_id = ?)
           AND LOWER(name) = LOWER(?) AND type = ?`
      )
      .get(req.user.id, name, type);
    if (existing) {
      throw httpError(409, 'A category with this name and type already exists');
    }

    const result = db
      .prepare('INSERT INTO categories (user_id, name, type, color, icon) VALUES (?, ?, ?, ?, ?)')
      .run(req.user.id, name, type, color, icon);

    const created = db.prepare('SELECT * FROM categories WHERE id = ?').get(Number(result.lastInsertRowid));
    logActivity(req.user.id, 'CATEGORY_CREATE', `${type}: ${name}`);

    res.status(201).json({
      category: { ...created, is_default: false, transaction_count: 0 },
    });
  })
);

router.put(
  '/:id',
  asyncHandler((req, res) => {
    const id = Number(req.params.id);
    if (!Number.isInteger(id)) throw httpError(400, 'Invalid category id');

    const category = db.prepare('SELECT * FROM categories WHERE id = ?').get(id);
    if (!category) throw httpError(404, 'Category not found');

    if (category.user_id === null) {
      throw httpError(403, 'Default system categories cannot be modified');
    }
    if (category.user_id !== req.user.id) {
      throw httpError(404, 'Category not found');
    }

    const { name, type, color, icon } = validateCategoryPayload({
      ...category,
      ...req.body,
    });

    // If the category is already used by transactions, block changing its type.
    if (type !== category.type) {
      const used = db.prepare('SELECT COUNT(*) AS c FROM transactions WHERE category_id = ?').get(id).c;
      if (used > 0) {
        throw httpError(
          409,
          `Cannot change category type because it is used by ${used} transaction(s)`
        );
      }
    }

    const duplicate = db
      .prepare(
        `SELECT id FROM categories
         WHERE id != ? AND (user_id IS NULL OR user_id = ?)
           AND LOWER(name) = LOWER(?) AND type = ?`
      )
      .get(id, req.user.id, name, type);
    if (duplicate) {
      throw httpError(409, 'Another category with this name and type already exists');
    }

    db.prepare('UPDATE categories SET name = ?, type = ?, color = ?, icon = ? WHERE id = ?').run(
      name,
      type,
      color,
      icon,
      id
    );

    const updated = db.prepare('SELECT * FROM categories WHERE id = ?').get(id);
    const usage = db
      .prepare('SELECT COUNT(*) AS c FROM transactions WHERE category_id = ? AND user_id = ?')
      .get(id, req.user.id).c;

    res.json({
      category: { ...updated, is_default: false, transaction_count: usage },
    });
  })
);

router.delete(
  '/:id',
  asyncHandler((req, res) => {
    const id = Number(req.params.id);
    if (!Number.isInteger(id)) throw httpError(400, 'Invalid category id');

    const category = db.prepare('SELECT * FROM categories WHERE id = ?').get(id);
    if (!category) throw httpError(404, 'Category not found');

    if (category.user_id === null) {
      throw httpError(403, 'Default system categories cannot be deleted');
    }
    if (category.user_id !== req.user.id) {
      throw httpError(404, 'Category not found');
    }

    // Explicit check gives a clear, user-friendly explanation before FK RESTRICT fires.
    const used = db.prepare('SELECT COUNT(*) AS c FROM transactions WHERE category_id = ?').get(id).c;
    if (used > 0) {
      throw httpError(
        409,
        `This category cannot be deleted because it is used by ${used} transaction(s). Reassign or delete those transactions first.`
      );
    }

    db.prepare('DELETE FROM categories WHERE id = ?').run(id);
    logActivity(req.user.id, 'CATEGORY_DELETE', category.name);
    res.json({ message: 'Category deleted', id });
  })
);

export default router;
