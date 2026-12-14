/**
 * Admin & Moderator API tests: role-based access control (user vs moderator vs admin),
 * user management safeguards, system settings and activity logs.
 */
import { describe, it, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { createTestEnv } from './testSetup.js';

describe('Admin & Moderator API', () => {
  let env;
  let admin;
  let moderator;
  let regularUser;

  before(async () => {
    env = await createTestEnv();
    admin = await env.loginAs('admin@fintrack.com');
    moderator = await env.loginAs('moderator@fintrack.com');
    regularUser = await env.loginAs('user@fintrack.com');
  });

  after(async () => {
    await env.cleanup();
  });

  it('blocks regular users from all admin endpoints with 403', async () => {
    for (const path of ['/admin/analytics', '/admin/users', '/admin/settings', '/admin/logs']) {
      assert.equal((await env.api('GET', path, { token: regularUser.token })).status, 403);
    }
  });

  it('allows moderators to view analytics/users/logs and manage regular users, but blocks admin-only actions', async () => {
    const analytics = await env.api('GET', '/admin/analytics', { token: moderator.token });
    assert.equal(analytics.status, 200);
    assert.ok(analytics.body.stats.totalUsers >= 5);

    const users = await env.api('GET', '/admin/users', { token: moderator.token });
    assert.equal(users.status, 200);
    assert.equal(users.body.users[0].password_hash, undefined);

    const logs = await env.api('GET', '/admin/logs', { token: moderator.token });
    assert.equal(logs.status, 200);

    // Moderator can reactivate a regular user (john@fintrack.com)
    const john = users.body.users.find((u) => u.email === 'john@fintrack.com');
    const toggle = await env.api('PATCH', `/admin/users/${john.id}/status`, {
      token: moderator.token,
      body: { is_active: true },
    });
    assert.equal(toggle.status, 200);
    assert.equal(toggle.body.is_active, true);

    // Moderator CANNOT deactivate admin, change roles, delete users, or access settings
    assert.equal(
      (await env.api('PATCH', `/admin/users/${admin.user.id}/status`, { token: moderator.token, body: { is_active: false } })).status,
      403
    );
    assert.equal(
      (await env.api('PATCH', `/admin/users/${john.id}/role`, { token: moderator.token, body: { role: 'admin' } })).status,
      403
    );
    assert.equal((await env.api('DELETE', `/admin/users/${john.id}`, { token: moderator.token })).status, 403);
    assert.equal((await env.api('GET', '/admin/settings', { token: moderator.token })).status, 403);
  });

  it('allows admins to change roles, update settings, delete users, and prevents self-lockout', async () => {
    // Admin cannot deactivate, demote or delete themselves
    assert.equal(
      (await env.api('PATCH', `/admin/users/${admin.user.id}/status`, { token: admin.token, body: { is_active: false } })).status,
      400
    );
    assert.equal(
      (await env.api('PATCH', `/admin/users/${admin.user.id}/role`, { token: admin.token, body: { role: 'user' } })).status,
      400
    );
    assert.equal((await env.api('DELETE', `/admin/users/${admin.user.id}`, { token: admin.token })).status, 400);

    // Admin updates settings (and validation rejects out-of-range threshold)
    const badSetting = await env.api('PUT', '/admin/settings', {
      token: admin.token,
      body: { budget_warning_threshold: 5 },
    });
    assert.equal(badSetting.status, 400);

    const saved = await env.api('PUT', '/admin/settings', {
      token: admin.token,
      body: { default_currency: 'USD', budget_warning_threshold: 75, registration_open: true },
    });
    assert.equal(saved.status, 200);
    assert.equal(saved.body.settings.default_currency, 'USD');
    assert.equal(saved.body.settings.budget_warning_threshold, '75');

    // Admin promotes and then deletes john@fintrack.com
    const users = (await env.api('GET', '/admin/users', { token: admin.token })).body.users;
    const john = users.find((u) => u.email === 'john@fintrack.com');

    const promoted = await env.api('PATCH', `/admin/users/${john.id}/role`, {
      token: admin.token,
      body: { role: 'moderator' },
    });
    assert.equal(promoted.status, 200);
    assert.equal(promoted.body.role, 'moderator');

    assert.equal((await env.api('DELETE', `/admin/users/${john.id}`, { token: admin.token })).status, 200);
  });
});
