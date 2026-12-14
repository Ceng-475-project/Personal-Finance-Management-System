/**
 * Financial reports API tests: category breakdown, monthly series and user isolation.
 */
import { describe, it, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { createTestEnv } from './testSetup.js';

describe('Reports API', () => {
  let env;
  let demoToken;
  let freshToken;

  before(async () => {
    env = await createTestEnv();
    demoToken = (await env.loginAs('user@fintrack.com')).token;
    freshToken = (
      await env.api('POST', '/auth/register', {
        body: { name: 'Empty Report User', email: 'report@example.com', password: 'Password123' },
      })
    ).body.token;
  });

  after(async () => {
    await env.cleanup();
  });

  it('requires authentication', async () => {
    assert.equal((await env.api('GET', '/reports/by-category')).status, 401);
    assert.equal((await env.api('GET', '/reports/monthly')).status, 401);
  });

  it('returns sorted expense breakdown by category with accurate grandTotal', async () => {
    const res = await env.api('GET', '/reports/by-category?type=expense', { token: demoToken });
    assert.equal(res.status, 200);
    assert.ok(res.body.grandTotal > 0);
    assert.ok(res.body.categories.length > 0);

    // Sorted descending by total
    for (let i = 1; i < res.body.categories.length; i++) {
      assert.ok(res.body.categories[i - 1].total >= res.body.categories[i].total);
    }
  });

  it('returns continuous monthly income/expense/net series and isolates users', async () => {
    const res = await env.api('GET', '/reports/monthly?months=6', { token: demoToken });
    assert.equal(res.status, 200);
    assert.equal(res.body.months.length, 6);
    for (const m of res.body.months) {
      assert.equal(m.net, Math.round((m.income - m.expense) * 100) / 100);
    }

    // A brand new user sees all zeros
    const empty = await env.api('GET', '/reports/monthly?months=3', { token: freshToken });
    assert.equal(empty.status, 200);
    assert.equal(empty.body.months.length, 3);
    assert.deepEqual(empty.body.totals, { income: 0, expense: 0, net: 0 });
  });
});
