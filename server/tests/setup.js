/**
 * Shared test harness for API + SQLite integration tests.
 *
 * Each test file gets:
 *  - its own temporary SQLite database in os.tmpdir() (never touches dev data)
 *  - a freshly seeded schema
 *  - an Express server bound to port 0 (random free port)
 *  - helper methods: api(), loginAs(), cleanup()
 */
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import crypto from 'node:crypto';

export async function createTestEnv() {
  const tempDb = path.join(os.tmpdir(), `fintrack-test-${crypto.randomUUID()}.db`);
  process.env.NODE_ENV = 'test';
  process.env.DB_PATH = tempDb;
  process.env.JWT_SECRET = 'test-secret-key';

  // Dynamic imports so database.js reads process.env.DB_PATH first.
  const dbModule = await import('../src/db/database.js');
  const { seedDatabase, DEMO_PASSWORD } = await import('../src/db/seed.js');
  const { default: app } = await import('../src/app.js');

  const db = dbModule.default;
  dbModule.initSchema();
  seedDatabase();

  const server = await new Promise((resolve) => {
    const s = app.listen(0, () => resolve(s));
  });
  const { port } = server.address();
  const baseUrl = `http://127.0.0.1:${port}/api`;

  /** Sends an HTTP request to the test API and returns { status, body }. */
  async function api(method, endpoint, { body, token } = {}) {
    const headers = { 'Content-Type': 'application/json' };
    if (token) headers.Authorization = `Bearer ${token}`;

    const res = await fetch(`${baseUrl}${endpoint}`, {
      method,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
    const data = await res.json().catch(() => ({}));
    return { status: res.status, body: data };
  }

  /** Signs in with a demo account and returns { token, user }. */
  async function loginAs(email = 'user@fintrack.com', password = DEMO_PASSWORD) {
    const res = await api('POST', '/auth/login', { body: { email, password } });
    if (res.status !== 200) {
      throw new Error(`Expected login to succeed for ${email}, got ${res.status}`);
    }
    return res.body;
  }

  /** Shuts down the server, closes SQLite, and removes the temp DB files. */
  async function cleanup() {
    await new Promise((resolve) => server.close(resolve));
    db.close();
    for (const suffix of ['', '-wal', '-shm']) {
      fs.rmSync(`${tempDb}${suffix}`, { force: true });
    }
  }

  return { db, transaction: dbModule.transaction, api, loginAs, cleanup, DEMO_PASSWORD };
}
