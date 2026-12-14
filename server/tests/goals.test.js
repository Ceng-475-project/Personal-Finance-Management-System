/**
 * Financial goals API tests: CRUD, validation, ownership isolation,
 * contributions, milestone notifications (25/50/75/100%) and completion.
 */
import { describe, it, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { createTestEnv } from './testSetup.js';

describe('Goals API', () => {
  let env;
  let token;
  let otherToken;

  before(async () => {
    env = await createTestEnv();
    token = (
      await env.api('POST', '/auth/register', {
        body: { name: 'Goal User', email: 'goals@example.com', password: 'Password123' },
      })
    ).body.token;
    otherToken = (await env.loginAs('elif@fintrack.com')).token;
  });

  after(async () => {
    await env.cleanup();
  });

  it('requires authentication', async () => {
    assert.equal((await env.api('GET', '/goals')).status, 401);
  });

  it('validates input and supports CRUD + ownership isolation', async () => {
    const bad = await env.api('POST', '/goals', { token, body: { title: 'A', target_amount: -10 } });
    assert.equal(bad.status, 400);

    const created = await env.api('POST', '/goals', {
      token,
      body: { title: 'Emergency Fund', target_amount: 1000, deadline: '2027-06-01', icon: '🛟' },
    });
    assert.equal(created.status, 201);
    const id = created.body.goal.id;
    assert.equal(created.body.goal.percent, 0);
    assert.equal(created.body.goal.status, 'active');

    // Another user cannot update, contribute to, or delete this goal
    assert.equal((await env.api('PUT', `/goals/${id}`, { token: otherToken, body: { title: 'No' } })).status, 404);
    assert.equal((await env.api('POST', `/goals/${id}/contributions`, { token: otherToken, body: { amount: 50 } })).status, 404);
    assert.equal((await env.api('DELETE', `/goals/${id}`, { token: otherToken })).status, 404);

    // Owner updates goal
    const updated = await env.api('PUT', `/goals/${id}`, { token, body: { title: 'Rainy Day Fund', target_amount: 1000 } });
    assert.equal(updated.status, 200);
    assert.equal(updated.body.goal.title, 'Rainy Day Fund');

    // Delete works
    assert.equal((await env.api('DELETE', `/goals/${id}`, { token })).status, 200);
  });

  it('tracks contributions, triggers 50% and 100% milestone notifications, and marks completed', async () => {
    const { goal } = (
      await env.api('POST', '/goals', { token, body: { title: 'New Bike', target_amount: 1000, deadline: '2027-06-01' } })
    ).body;

    // Invalid contribution rejected
    const invalid = await env.api('POST', `/goals/${goal.id}/contributions`, { token, body: { amount: 0 } });
    assert.equal(invalid.status, 400);

    // 10% -> no milestone
    const c1 = await env.api('POST', `/goals/${goal.id}/contributions`, { token, body: { amount: 100, note: 'Start' } });
    assert.equal(c1.status, 201);
    assert.equal(c1.body.goal.percent, 10);
    assert.equal(c1.body.milestone, null);

    // Jump to 55% -> crosses 25% and 50%, reports highest (50%)
    const c2 = await env.api('POST', `/goals/${goal.id}/contributions`, { token, body: { amount: 450 } });
    assert.equal(c2.body.goal.percent, 55);
    assert.match(c2.body.milestone, /50%/);

    // Reach 100% -> marks completed and triggers completion notification
    const c3 = await env.api('POST', `/goals/${goal.id}/contributions`, { token, body: { amount: 450 } });
    assert.equal(c3.body.goal.status, 'completed');
    assert.equal(c3.body.goal.percent, 100);
    assert.match(c3.body.milestone, /completed/i);

    const notifCount = env.db
      .prepare("SELECT COUNT(*) AS c FROM notifications WHERE type = 'goal' AND user_id = (SELECT id FROM users WHERE email = 'goals@example.com')")
      .get().c;
    assert.equal(notifCount, 2);
  });
});
