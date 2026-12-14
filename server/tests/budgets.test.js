/**
 * Budget API tests: CRUD, spent calculation, validation, ownership and the
 * warning that is created when an expense reaches 80% / 100% of a budget.
 */
import { describe, it, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { createTestEnv } from './testSetup.js';

describe('Budgets API', () => {
  let env;
  let token; // a fresh user, so the numbers are easy to predict
  let otherToken;
  let groceries;
  let salary;
  const today = new Date().toLocaleDateString('en-CA');

  before(async () => {
    env = await createTestEnv();
    token = (await env.api('POST', '/auth/register', { body: { name: 'Budget User', email: 'budget@example.com', password: 'Password123' } })).body.token;
    otherToken = (await env.loginAs('elif@fintrack.com')).token;
    const categories = (await env.api('GET', '/categories', { token })).body.categories;
    groceries = categories.find((c) => c.name === 'Groceries');
    salary = categories.find((c) => c.name === 'Salary');
  });

  after(async () => {
    await env.cleanup();
  });

  const addExpense = (amount) =>
    env.api('POST', '/transactions', { token, body: { type: 'expense', category_id: groceries.id, amount, date: today } });

  it('requires a signed-in user', async () => {
    assert.equal((await env.api('GET', '/budgets')).status, 401);
  });

  it('validates input: expense category only, positive amount, no duplicates', async () => {
    const income = await env.api('POST', '/budgets', { token, body: { category_id: salary.id, period: 'monthly', amount: 500 } });
    assert.equal(income.status, 400);

    const negative = await env.api('POST', '/budgets', { token, body: { category_id: groceries.id, period: 'monthly', amount: -5 } });
    assert.equal(negative.status, 400);

    const ok = await env.api('POST', '/budgets', { token, body: { category_id: groceries.id, period: 'monthly', amount: 1000 } });
    assert.equal(ok.status, 201);
    assert.equal(ok.body.budget.spent, 0);

    const duplicate = await env.api('POST', '/budgets', { token, body: { category_id: groceries.id, period: 'monthly', amount: 2000 } });
    assert.equal(duplicate.status, 409);
  });

  it('calculates spent/percent and creates warnings at 80% and 100%', async () => {
    const first = await addExpense(500);
    assert.deepEqual(first.body.alerts, []); // 50% – no warning yet

    const second = await addExpense(350); // 85%
    assert.equal(second.body.alerts.length, 1);
    assert.match(second.body.alerts[0], /used 85%/);

    const third = await addExpense(200); // 105%
    assert.equal(third.body.alerts.length, 1);
    assert.match(third.body.alerts[0], /exceeded/i);

    const list = await env.api('GET', '/budgets', { token });
    assert.equal(list.body.budgets[0].spent, 1050);
    assert.equal(list.body.budgets[0].percent, 105);

    // both warnings were also stored as notifications
    const stored = env.db.prepare("SELECT COUNT(*) AS c FROM notifications WHERE type = 'budget' AND message LIKE '%Groceries%' AND user_id = (SELECT id FROM users WHERE email = 'budget@example.com')").get().c;
    assert.equal(stored, 2);
  });

  it('updates and deletes only the owner\'s budget', async () => {
    const id = (await env.api('GET', '/budgets', { token })).body.budgets[0].id;

    assert.equal((await env.api('PUT', `/budgets/${id}`, { token: otherToken, body: { amount: 1 } })).status, 404);
    assert.equal((await env.api('DELETE', `/budgets/${id}`, { token: otherToken })).status, 404);

    const updated = await env.api('PUT', `/budgets/${id}`, { token, body: { amount: 2100 } });
    assert.equal(updated.status, 200);
    assert.equal(updated.body.budget.percent, 50);

    assert.equal((await env.api('DELETE', `/budgets/${id}`, { token })).status, 200);
    assert.equal((await env.api('GET', '/budgets', { token })).body.budgets.length, 0);
  });
});
