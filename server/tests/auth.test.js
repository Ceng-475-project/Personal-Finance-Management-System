/**
 * Authentication, validation and role middleware tests.
 */
import { describe, it, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { createTestEnv } from './setup.js';

describe('Auth API & Security', () => {
  let env;

  before(async () => {
    env = await createTestEnv();
  });

  after(async () => {
    await env.cleanup();
  });

  it('GET /api/health returns status ok', async () => {
    const res = await env.api('GET', '/health');
    assert.equal(res.status, 200);
    assert.equal(res.body.status, 'ok');
  });

  it('POST /api/auth/login succeeds for valid credentials and hides password_hash', async () => {
    const res = await env.api('POST', '/auth/login', {
      body: { email: 'user@fintrack.com', password: env.DEMO_PASSWORD },
    });
    assert.equal(res.status, 200);
    assert.ok(res.body.token);
    assert.equal(res.body.user.email, 'user@fintrack.com');
    assert.equal(res.body.user.role, 'user');
    assert.equal(res.body.user.password_hash, undefined);
  });

  it('POST /api/auth/login rejects wrong password and unknown email with 401', async () => {
    const wrongPass = await env.api('POST', '/auth/login', {
      body: { email: 'user@fintrack.com', password: 'WrongPassword1' },
    });
    const unknown = await env.api('POST', '/auth/login', {
      body: { email: 'nobody@fintrack.com', password: env.DEMO_PASSWORD },
    });
    assert.equal(wrongPass.status, 401);
    assert.equal(unknown.status, 401);
    assert.equal(wrongPass.body.message, unknown.body.message);
  });

  it('POST /api/auth/login blocks deactivated users with 403', async () => {
    const res = await env.api('POST', '/auth/login', {
      body: { email: 'john@fintrack.com', password: env.DEMO_PASSWORD },
    });
    assert.equal(res.status, 403);
    assert.match(res.body.message, /deactivated/i);
  });

  it('POST /api/auth/register validates input and rejects duplicate email', async () => {
    const weak = await env.api('POST', '/auth/register', {
      body: { name: 'Ali', email: 'ali@example.com', password: '123' },
    });
    assert.equal(weak.status, 400);

    const dup = await env.api('POST', '/auth/register', {
      body: { name: 'Dup User', email: 'USER@FINTRACK.COM', password: 'Password123' },
    });
    assert.equal(dup.status, 409);
  });

  it('POST /api/auth/register creates a normal user and ignores role escalation', async () => {
    const res = await env.api('POST', '/auth/register', {
      body: {
        name: 'Ayse Demir',
        email: 'ayse@example.com',
        password: 'Password123',
        role: 'admin', // should be ignored by server
        language: 'tr',
      },
    });
    assert.equal(res.status, 201);
    assert.equal(res.body.user.role, 'user');
    assert.equal(res.body.user.language, 'tr');

    const me = await env.api('GET', '/auth/me', { token: res.body.token });
    assert.equal(me.status, 200);
    assert.equal(me.body.user.email, 'ayse@example.com');
  });

  it('GET /api/auth/me rejects missing or invalid tokens with 401', async () => {
    const noToken = await env.api('GET', '/auth/me');
    const badToken = await env.api('GET', '/auth/me', { token: 'invalid.jwt.token' });
    assert.equal(noToken.status, 401);
    assert.equal(badToken.status, 401);
  });

  it('requireRole middleware allows matching roles and blocks others with 403', async () => {
    const { requireRole } = await import('../src/middleware/auth.js');
    const guard = requireRole('admin', 'moderator');

    let allowed = false;
    guard({ user: { role: 'moderator' } }, {}, () => {
      allowed = true;
    });
    assert.equal(allowed, true);

    let blockedStatus = null;
    const fakeRes = {
      status(code) {
        blockedStatus = code;
        return { json() {} };
      },
    };
    guard({ user: { role: 'user' } }, fakeRes, () => {
      assert.fail('next() should not be called for unauthorized role');
    });
    assert.equal(blockedStatus, 403);
  });
});
