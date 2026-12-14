/**
 * Notifications API tests: listing, automatic due-bill reminders (no duplicates),
 * mark read, mark all read, delete and ownership isolation.
 */
import { describe, it, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { createTestEnv } from './testSetup.js';

describe('Notifications API', () => {
  let env;
  let token;
  let otherToken;

  before(async () => {
    env = await createTestEnv();
    token = (
      await env.api('POST', '/auth/register', {
        body: { name: 'Notif User', email: 'notif@example.com', password: 'Password123' },
      })
    ).body.token;
    otherToken = (await env.loginAs('elif@fintrack.com')).token;
  });

  after(async () => {
    await env.cleanup();
  });

  it('requires authentication', async () => {
    assert.equal((await env.api('GET', '/notifications')).status, 401);
  });

  it('generates due-bill reminders without duplicates and supports read/delete + isolation', async () => {
    // Add an unpaid bill due today
    const today = new Date().toLocaleDateString('en-CA');
    await env.api('POST', '/bills', { token, body: { title: 'Gas Bill', amount: 400, due_date: today, recurrence: 'none' } });

    const first = await env.api('GET', '/notifications', { token });
    assert.equal(first.status, 200);
    // 1 welcome notification + 1 bill reminder
    assert.equal(first.body.notifications.length, 2);
    assert.equal(first.body.unreadCount, 2);

    // Calling GET again does NOT duplicate the reminder
    const second = await env.api('GET', '/notifications', { token });
    assert.equal(second.body.notifications.length, 2);

    const billNotif = first.body.notifications.find((n) => n.type === 'bill');
    assert.ok(billNotif);

    // Another user cannot mark read or delete this notification
    assert.equal((await env.api('PATCH', `/notifications/${billNotif.id}/read`, { token: otherToken })).status, 404);
    assert.equal((await env.api('DELETE', `/notifications/${billNotif.id}`, { token: otherToken })).status, 404);

    // Mark one read
    assert.equal((await env.api('PATCH', `/notifications/${billNotif.id}/read`, { token })).status, 200);
    const afterOne = await env.api('GET', '/notifications', { token });
    assert.equal(afterOne.body.unreadCount, 1);

    // Mark all read
    assert.equal((await env.api('PATCH', '/notifications/read-all', { token })).status, 200);
    const afterAll = await env.api('GET', '/notifications', { token });
    assert.equal(afterAll.body.unreadCount, 0);

    // Delete one
    assert.equal((await env.api('DELETE', `/notifications/${billNotif.id}`, { token })).status, 200);
    const afterDel = await env.api('GET', '/notifications', { token });
    assert.equal(afterDel.body.notifications.length, 1);
  });
});
