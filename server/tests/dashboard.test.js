/**
 * Dashboard summary API tests.
 */
import { describe, it, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { createTestEnv } from './testSetup.js';

describe('Dashboard API', () => {
  let env;

  before(async () => {
    env = await createTestEnv();
  });

  after(async () => {
    await env.cleanup();
  });

  it('GET /api/dashboard/summary rejects unauthenticated requests with 401', async () => {
    const res = await env.api('GET', '/dashboard/summary');
    assert.equal(res.status, 401);
  });

  it('GET /api/dashboard/summary returns accurate financial totals and lists for demo user', async () => {
    const { token } = await env.loginAs('user@fintrack.com');
    const res = await env.api('GET', '/dashboard/summary', { token });

    assert.equal(res.status, 200);
    assert.match(res.body.month, /^\d{4}-\d{2}$/);

    const { totalBalance, monthlyIncome, monthlyExpense, monthlyNet } = res.body.summary;
    assert.equal(typeof totalBalance, 'number');
    assert.ok(monthlyIncome > 0);
    assert.ok(monthlyExpense > 0);
    assert.equal(monthlyNet, Math.round((monthlyIncome - monthlyExpense) * 100) / 100);

    assert.equal(res.body.recentTransactions.length, 8);
    assert.ok(res.body.recentTransactions[0].category_name);
    assert.equal(res.body.upcomingBills.length, 4);
    assert.equal(res.body.unreadNotifications, 2);
  });

  it('GET /api/dashboard/summary isolates data per user (new user sees zeros)', async () => {
    const reg = await env.api('POST', '/auth/register', {
      body: { name: 'Fresh User', email: 'fresh@example.com', password: 'Password123' },
    });
    const res = await env.api('GET', '/dashboard/summary', { token: reg.body.token });

    assert.equal(res.status, 200);
    assert.deepEqual(res.body.summary, {
      totalBalance: 0,
      monthlyIncome: 0,
      monthlyExpense: 0,
      monthlyNet: 0,
    });
    assert.deepEqual(res.body.recentTransactions, []);
    assert.deepEqual(res.body.upcomingBills, []);
    assert.equal(res.body.unreadNotifications, 1); // welcome notification
  });
});
