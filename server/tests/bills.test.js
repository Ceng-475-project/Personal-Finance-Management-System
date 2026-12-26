/**
 * Bills API tests: CRUD, validation, ownership isolation, and paying a bill
 * (creates an expense transaction, schedules the next recurring bill, blocks double-pay).
 */
import { describe, it, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { createTestEnv } from './testSetup.js';

describe('Bills API', () => {
  let env;
  let token;
  let otherToken;
  let utilitiesCat;

  before(async () => {
    env = await createTestEnv();
    token = (
      await env.api('POST', '/auth/register', {
        body: { name: 'Bill User', email: 'bills@example.com', password: 'Password123' },
      })
    ).body.token;
    otherToken = (await env.loginAs('elif@fintrack.com')).token;
    const cats = (await env.api('GET', '/categories', { token })).body.categories;
    utilitiesCat = cats.find((c) => c.name === 'Bills & Utilities');
  });

  after(async () => {
    await env.cleanup();
  });

  it('requires authentication', async () => {
    assert.equal((await env.api('GET', '/bills')).status, 401);
  });

  it('supports CRUD, validation and ownership isolation', async () => {
    const bad = await env.api('POST', '/bills', { token, body: { title: 'X', amount: -5, due_date: '2026-12-20' } });
    assert.equal(bad.status, 400);

    const created = await env.api('POST', '/bills', {
      token,
      body: { title: 'Fiber Internet', amount: 500, due_date: '2026-12-20', recurrence: 'none', category_id: utilitiesCat.id },
    });
    assert.equal(created.status, 201);
    const id = created.body.bill.id;
    assert.equal(created.body.bill.is_paid, false);

    // Another user cannot edit, pay or delete this bill
    assert.equal((await env.api('PUT', `/bills/${id}`, { token: otherToken, body: { title: 'Nope' } })).status, 404);
    assert.equal((await env.api('PATCH', `/bills/${id}/pay`, { token: otherToken })).status, 404);
    assert.equal((await env.api('DELETE', `/bills/${id}`, { token: otherToken })).status, 404);

    // Owner updates and deletes
    const updated = await env.api('PUT', `/bills/${id}`, { token, body: { amount: 550 } });
    assert.equal(updated.status, 200);
    assert.equal(updated.body.bill.amount, 550);

    assert.equal((await env.api('DELETE', `/bills/${id}`, { token })).status, 200);
  });

  it('marks a recurring bill paid, records an expense transaction, and creates the next due date', async () => {
    const { bill } = (
      await env.api('POST', '/bills', {
        token,
        body: { title: 'Electricity', amount: 900, due_date: '2026-12-15', recurrence: 'monthly', category_id: utilitiesCat.id },
      })
    ).body;

    // Paying is blocked while the balance is not enough
    const noMoney = await env.api('PATCH', `/bills/${bill.id}/pay`, { token });
    assert.equal(noMoney.status, 400);

    const salaryCat = (await env.api('GET', '/categories', { token })).body.categories.find((c) => c.name === 'Salary');
    await env.api('POST', '/transactions', {
      token,
      body: { type: 'income', amount: 1000, category_id: salaryCat.id, date: '2026-12-01', description: 'Pay' },
    });

    const paid = await env.api('PATCH', `/bills/${bill.id}/pay`, { token });
    assert.equal(paid.status, 200);
    assert.equal(paid.body.bill.is_paid, true);
    assert.ok(paid.body.nextBill);
    assert.equal(paid.body.nextBill.due_date, '2027-01-15');
    assert.equal(paid.body.nextBill.is_paid, false);

    // Paying the same bill twice is blocked with 409
    const doublePay = await env.api('PATCH', `/bills/${bill.id}/pay`, { token });
    assert.equal(doublePay.status, 409);

    // Verify an expense transaction was recorded
    const txs = await env.api('GET', '/transactions?search=Electricity', { token });
    assert.equal(txs.body.transactions.length, 1);
    assert.equal(txs.body.transactions[0].amount, 900);

    // Undo: the bill is unpaid again, the expense and the next bill are removed
    const undone = await env.api('PATCH', `/bills/${bill.id}/unpay`, { token });
    assert.equal(undone.status, 200);
    assert.equal(undone.body.bill.is_paid, false);
    const after = await env.api('GET', '/transactions?search=Electricity', { token });
    assert.equal(after.body.transactions.length, 0);
    const bills = (await env.api('GET', '/bills', { token })).body.bills;
    assert.equal(bills.filter((b) => b.title === 'Electricity').length, 1);
  });
});
