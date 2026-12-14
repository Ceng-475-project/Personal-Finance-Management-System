/**
 * Transactions & Categories CRUD, filtering, validation and ownership tests.
 */
import { describe, it, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { createTestEnv } from './testSetup.js';

describe('Categories & Transactions API', () => {
  let env;
  let userToken;
  let otherToken;

  before(async () => {
    env = await createTestEnv();
    userToken = (await env.loginAs('user@fintrack.com')).token;
    otherToken = (await env.loginAs('elif@fintrack.com')).token;
  });

  after(async () => {
    await env.cleanup();
  });

  it('lists default + user custom categories and prevents modifying/deleting defaults', async () => {
    const list = await env.api('GET', '/categories', { token: userToken });
    assert.equal(list.status, 200);
    assert.ok(list.body.categories.length >= 17);

    const defaultCat = list.body.categories.find((c) => c.is_default);
    const editDefault = await env.api('PUT', `/categories/${defaultCat.id}`, {
      token: userToken,
      body: { name: 'Hacked', type: defaultCat.type, color: '#000000', icon: 'X' },
    });
    assert.equal(editDefault.status, 403);

    const delDefault = await env.api('DELETE', `/categories/${defaultCat.id}`, { token: userToken });
    assert.equal(delDefault.status, 403);
  });

  it('supports custom category CRUD and blocks deleting a category that is in use', async () => {
    // Create custom category
    const created = await env.api('POST', '/categories', {
      token: userToken,
      body: { name: 'Coffee', type: 'expense', color: '#8b5cf6', icon: '☕' },
    });
    assert.equal(created.status, 201);
    const catId = created.body.category.id;

    // Duplicate name+type is rejected
    const dup = await env.api('POST', '/categories', {
      token: userToken,
      body: { name: 'coffee', type: 'expense', color: '#8b5cf6', icon: '☕' },
    });
    assert.equal(dup.status, 409);

    // Update custom category
    const updated = await env.api('PUT', `/categories/${catId}`, {
      token: userToken,
      body: { name: 'Specialty Coffee', type: 'expense', color: '#7c3aed', icon: '☕' },
    });
    assert.equal(updated.status, 200);
    assert.equal(updated.body.category.name, 'Specialty Coffee');

    // Attach a transaction to it -> deleting category must fail with 409
    const tx = await env.api('POST', '/transactions', {
      token: userToken,
      body: { type: 'expense', category_id: catId, amount: 120, description: 'Latte', date: '2026-12-10' },
    });
    assert.equal(tx.status, 201);

    const blockedDel = await env.api('DELETE', `/categories/${catId}`, { token: userToken });
    assert.equal(blockedDel.status, 409);
    assert.match(blockedDel.body.message, /cannot be deleted/i);

    // Delete the transaction first, then deleting the category succeeds
    const delTx = await env.api('DELETE', `/transactions/${tx.body.transaction.id}`, { token: userToken });
    assert.equal(delTx.status, 200);

    const delCat = await env.api('DELETE', `/categories/${catId}`, { token: userToken });
    assert.equal(delCat.status, 200);
  });

  it('supports transaction CRUD, validation, ownership isolation, and filtered totals', async () => {
    const cats = (await env.api('GET', '/categories', { token: userToken })).body.categories;
    const salaryCat = cats.find((c) => c.name === 'Salary');
    const groceriesCat = cats.find((c) => c.name === 'Groceries');

    // Reject negative amount
    const neg = await env.api('POST', '/transactions', {
      token: userToken,
      body: { type: 'expense', category_id: groceriesCat.id, amount: -50, date: '2026-12-12' },
    });
    assert.equal(neg.status, 400);

    // Reject mismatched category type (expense transaction with income category)
    const mismatch = await env.api('POST', '/transactions', {
      token: userToken,
      body: { type: 'expense', category_id: salaryCat.id, amount: 50, date: '2026-12-12' },
    });
    assert.equal(mismatch.status, 400);

    // Create valid transaction
    const created = await env.api('POST', '/transactions', {
      token: userToken,
      body: {
        type: 'income',
        category_id: salaryCat.id,
        amount: 2500.5,
        description: 'UniqueBonusTag123',
        date: '2026-12-12',
      },
    });
    assert.equal(created.status, 201);
    const txId = created.body.transaction.id;
    assert.equal(created.body.transaction.category_name, 'Salary');

    // Search + filter + totals
    const filtered = await env.api('GET', '/transactions?type=income&search=UniqueBonusTag123&page=1&limit=10', {
      token: userToken,
    });
    assert.equal(filtered.status, 200);
    assert.equal(filtered.body.transactions.length, 1);
    assert.equal(filtered.body.totals.income, 2500.5);
    assert.equal(filtered.body.totals.expense, 0);
    assert.equal(filtered.body.pagination.total, 1);

    // Another user cannot edit or delete this transaction
    const hijackEdit = await env.api('PUT', `/transactions/${txId}`, {
      token: otherToken,
      body: { type: 'income', category_id: salaryCat.id, amount: 1, description: 'nope', date: '2026-12-12' },
    });
    assert.equal(hijackEdit.status, 404);

    const hijackDel = await env.api('DELETE', `/transactions/${txId}`, { token: otherToken });
    assert.equal(hijackDel.status, 404);

    // Owner updates transaction
    const updated = await env.api('PUT', `/transactions/${txId}`, {
      token: userToken,
      body: { type: 'income', category_id: salaryCat.id, amount: 3000, description: 'UpdatedBonus', date: '2026-12-13' },
    });
    assert.equal(updated.status, 200);
    assert.equal(updated.body.transaction.amount, 3000);

    // Owner deletes transaction
    const deleted = await env.api('DELETE', `/transactions/${txId}`, { token: userToken });
    assert.equal(deleted.status, 200);
  });
});
