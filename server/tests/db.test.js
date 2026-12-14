/**
 * Database schema, seed and integrity tests.
 */
import { describe, it, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { createTestEnv } from './testSetup.js';

describe('Database & Integrity', () => {
  let env;

  before(async () => {
    env = await createTestEnv();
  });

  after(async () => {
    await env.cleanup();
  });

  it('seeds all demo tables with expected initial data', () => {
    const count = (table) => env.db.prepare(`SELECT COUNT(*) AS c FROM ${table}`).get().c;
    assert.equal(count('users'), 5);
    assert.equal(count('categories'), 17);
    assert.ok(count('transactions') > 100, 'should seed 6 months of transactions');
    assert.equal(count('budgets'), 5);
    assert.equal(count('goals'), 3);
    assert.equal(count('bills'), 6);
    assert.equal(count('notifications'), 3);
  });

  it('prevents deleting a category that is still used by transactions (FK RESTRICT)', () => {
    const used = env.db.prepare('SELECT category_id FROM transactions LIMIT 1').get();
    assert.throws(
      () => env.db.prepare('DELETE FROM categories WHERE id = ?').run(used.category_id),
      /FOREIGN KEY constraint failed/
    );
  });

  it('rejects non-positive transaction amounts (CHECK constraint)', () => {
    assert.throws(
      () =>
        env.db
          .prepare(
            "INSERT INTO transactions (user_id, category_id, type, amount, date) VALUES (3, 6, 'expense', -10, '2026-12-01')"
          )
          .run(),
      /CHECK constraint failed/
    );
  });

  it('rejects invalid user roles and duplicate emails (case-insensitive)', () => {
    assert.throws(
      () =>
        env.db
          .prepare("INSERT INTO users (name, email, password_hash, role) VALUES ('X', 'x@x.com', 'h', 'superadmin')")
          .run(),
      /CHECK constraint failed/
    );

    assert.throws(
      () =>
        env.db
          .prepare("INSERT INTO users (name, email, password_hash, role) VALUES ('Dup', 'USER@FINTRACK.COM', 'h', 'user')")
          .run(),
      /UNIQUE constraint failed/
    );
  });

  it('rolls back all changes when transaction() throws an error', () => {
    const beforeCount = env.db.prepare('SELECT COUNT(*) AS c FROM notifications').get().c;
    assert.throws(() => {
      env.transaction(() => {
        env.db
          .prepare("INSERT INTO notifications (user_id, type, message) VALUES (3, 'system', 'temp')")
          .run();
        throw new Error('simulated failure');
      });
    }, /simulated failure/);
    const afterCount = env.db.prepare('SELECT COUNT(*) AS c FROM notifications').get().c;
    assert.equal(afterCount, beforeCount);
  });
});
