/**
 * Seed script – fills the database with demo data.
 *
 * Two ways to use it:
 *  1. `npm run seed`  -> drops every table, recreates the schema and inserts
 *                        fresh demo data (useful before a presentation).
 *  2. seedDatabase()  -> called automatically by the server on first start
 *                        when the database is still empty.
 *
 * Demo accounts (password for all: Password123)
 *   admin@fintrack.com      -> admin
 *   moderator@fintrack.com  -> moderator
 *   user@fintrack.com       -> user (has 6 months of sample data)
 */
import bcrypt from 'bcryptjs';
import db, { initSchema, transaction } from './database.js';

export const DEMO_PASSWORD = 'Password123';

/* ---------- small helpers ---------- */

/** Formats a Date as 'YYYY-MM-DD' using local time. */
function toISODate(date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

/** Returns a date `days` days away from today (negative = past). */
function daysFromToday(days) {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return toISODate(d);
}

/**
 * Deterministic pseudo random generator (mulberry32).
 * Using a fixed seed means every `npm run seed` produces the same data,
 * which makes demos and testing predictable.
 */
function createRandom(seed) {
  let a = seed;
  return function random() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/* ---------- static demo data ---------- */

const USERS = [
  { name: 'System Admin', email: 'admin@fintrack.com', role: 'admin', language: 'en' },
  { name: 'Moderator Mia', email: 'moderator@fintrack.com', role: 'moderator', language: 'en' },
  { name: 'Demo User', email: 'user@fintrack.com', role: 'user', language: 'tr' },
  { name: 'Elif Kaya', email: 'elif@fintrack.com', role: 'user', language: 'tr' },
  { name: 'John Smith', email: 'john@fintrack.com', role: 'user', language: 'en', is_active: 0 },
];

// Default categories (user_id = NULL) shared by all users.
const DEFAULT_CATEGORIES = [
  // income
  { name: 'Salary', type: 'income', color: '#16a34a', icon: '💼' },
  { name: 'Freelance', type: 'income', color: '#0ea5e9', icon: '🧑‍💻' },
  { name: 'Investment', type: 'income', color: '#8b5cf6', icon: '📈' },
  { name: 'Gift', type: 'income', color: '#ec4899', icon: '🎁' },
  { name: 'Other Income', type: 'income', color: '#64748b', icon: '➕' },
  // expense
  { name: 'Groceries', type: 'expense', color: '#22c55e', icon: '🛒' },
  { name: 'Rent', type: 'expense', color: '#ef4444', icon: '🏠' },
  { name: 'Bills & Utilities', type: 'expense', color: '#f59e0b', icon: '💡' },
  { name: 'Transportation', type: 'expense', color: '#3b82f6', icon: '🚌' },
  { name: 'Dining Out', type: 'expense', color: '#f97316', icon: '🍽️' },
  { name: 'Entertainment', type: 'expense', color: '#a855f7', icon: '🎬' },
  { name: 'Health', type: 'expense', color: '#14b8a6', icon: '💊' },
  { name: 'Shopping', type: 'expense', color: '#e11d48', icon: '🛍️' },
  { name: 'Education', type: 'expense', color: '#6366f1', icon: '📚' },
  { name: 'Travel', type: 'expense', color: '#06b6d4', icon: '✈️' },
  { name: 'Other Expense', type: 'expense', color: '#94a3b8', icon: '📦' },
];

const DEFAULT_SETTINGS = {
  app_name: 'FinTrack',
  default_currency: 'TRY',
  registration_open: 'true',
  budget_warning_threshold: '80', // percent – warn the user at this usage
  bill_reminder_days: '3', // remind the user this many days before due date
  maintenance_mode: 'false',
};

/* ---------- seeding ---------- */

/** Drops every table so the schema can be recreated from scratch. */
function dropAllTables() {
  db.exec('PRAGMA foreign_keys = OFF;');
  const tables = db
    .prepare("SELECT name FROM sqlite_master WHERE type = 'table' AND name NOT LIKE 'sqlite_%'")
    .all();
  for (const { name } of tables) {
    db.exec(`DROP TABLE IF EXISTS "${name}"`);
  }
  db.exec('PRAGMA foreign_keys = ON;');
}

/**
 * Generates ~6 months of realistic transactions for one user.
 * @param {number} userId
 * @param {Object<string, number>} cat - category name -> id map
 * @param {number} salary - monthly salary amount
 * @param {Function} random - pseudo random generator
 */
function generateTransactions(userId, cat, salary, random) {
  const insert = db.prepare(
    `INSERT INTO transactions (user_id, category_id, type, amount, description, date)
     VALUES (?, ?, ?, ?, ?, ?)`
  );
  const money = (min, max) => Math.round((min + random() * (max - min)) * 100) / 100;
  const today = new Date();

  for (let monthOffset = 5; monthOffset >= 0; monthOffset--) {
    const year = today.getFullYear();
    const month = today.getMonth() - monthOffset;
    // last day we may use: today for the current month, month end otherwise
    const lastDay = monthOffset === 0 ? today.getDate() : new Date(year, month + 1, 0).getDate();
    const day = (d) => toISODate(new Date(year, month, Math.min(d, lastDay)));

    // fixed monthly items
    insert.run(userId, cat['Salary'], 'income', salary, 'Monthly salary', day(1));
    insert.run(userId, cat['Rent'], 'expense', Math.round(salary * 0.33), 'House rent', day(2));
    insert.run(userId, cat['Bills & Utilities'], 'expense', money(900, 1600), 'Electricity & water', day(10));
    insert.run(userId, cat['Bills & Utilities'], 'expense', 450, 'Internet', day(12));

    // occasional extra income
    if (random() > 0.5) {
      insert.run(userId, cat['Freelance'], 'income', money(3000, 9000), 'Freelance project', day(15));
    }

    // variable spending spread across the month
    for (let i = 0; i < 6; i++) {
      insert.run(userId, cat['Groceries'], 'expense', money(350, 1200), 'Market shopping', day(3 + i * 4));
    }
    for (let i = 0; i < 4; i++) {
      insert.run(userId, cat['Transportation'], 'expense', money(150, 600), 'Fuel / public transport', day(5 + i * 6));
    }
    for (let i = 0; i < 3; i++) {
      insert.run(userId, cat['Dining Out'], 'expense', money(250, 900), 'Restaurant', day(7 + i * 7));
    }
    insert.run(userId, cat['Entertainment'], 'expense', money(200, 1200), 'Cinema / concert', day(20));
    if (random() > 0.4) {
      insert.run(userId, cat['Shopping'], 'expense', money(500, 3500), 'Clothes', day(18));
    }
    if (random() > 0.7) {
      insert.run(userId, cat['Health'], 'expense', money(200, 1500), 'Pharmacy', day(22));
    }
  }

  // one bigger trip in the past
  insert.run(userId, cat['Travel'], 'expense', 12500, 'Summer holiday', daysFromToday(-95));
}

/**
 * Inserts all demo data. Expects an existing (empty) schema.
 */
export function seedDatabase() {
  transaction(() => {
    const passwordHash = bcrypt.hashSync(DEMO_PASSWORD, 10);

    // --- users ---
    const insertUser = db.prepare(
      `INSERT INTO users (name, email, password_hash, role, language, is_active)
       VALUES (?, ?, ?, ?, ?, ?)`
    );
    const userIds = {};
    for (const u of USERS) {
      const result = insertUser.run(u.name, u.email, passwordHash, u.role, u.language, u.is_active ?? 1);
      userIds[u.email] = Number(result.lastInsertRowid);
    }
    const demoId = userIds['user@fintrack.com'];
    const elifId = userIds['elif@fintrack.com'];

    // --- categories ---
    const insertCategory = db.prepare(
      'INSERT INTO categories (user_id, name, type, color, icon) VALUES (?, ?, ?, ?, ?)'
    );
    const cat = {};
    for (const c of DEFAULT_CATEGORIES) {
      cat[c.name] = Number(insertCategory.run(null, c.name, c.type, c.color, c.icon).lastInsertRowid);
    }
    // a custom category that belongs only to the demo user
    cat['Pets'] = Number(insertCategory.run(demoId, 'Pets', 'expense', '#a16207', '🐶').lastInsertRowid);

    // --- transactions ---
    const random = createRandom(475);
    generateTransactions(demoId, cat, 45000, random);
    generateTransactions(elifId, cat, 60000, random);
    db.prepare(
      `INSERT INTO transactions (user_id, category_id, type, amount, description, date)
       VALUES (?, ?, 'expense', ?, ?, ?)`
    ).run(demoId, cat['Pets'], 850, 'Cat food', daysFromToday(-3));

    // --- budgets (demo user) ---
    const insertBudget = db.prepare(
      'INSERT INTO budgets (user_id, category_id, period, amount) VALUES (?, ?, ?, ?)'
    );
    insertBudget.run(demoId, cat['Groceries'], 'monthly', 5000);
    insertBudget.run(demoId, cat['Dining Out'], 'monthly', 1500); // likely exceeded -> warning demo
    insertBudget.run(demoId, cat['Transportation'], 'monthly', 2500);
    insertBudget.run(demoId, cat['Entertainment'], 'monthly', 1000);
    insertBudget.run(demoId, cat['Travel'], 'yearly', 30000);

    // --- goals + contributions (demo user) ---
    const insertGoal = db.prepare(
      `INSERT INTO goals (user_id, title, target_amount, current_amount, deadline, icon, status)
       VALUES (?, ?, ?, ?, ?, ?, ?)`
    );
    const insertContribution = db.prepare(
      'INSERT INTO goal_contributions (goal_id, amount, note, date) VALUES (?, ?, ?, ?)'
    );
    const goals = [
      { title: 'Summer Vacation', target: 40000, parts: [5000, 4000, 3000], deadline: daysFromToday(180), icon: '🏖️' },
      { title: 'Emergency Fund', target: 100000, parts: [20000, 10000, 5000], deadline: daysFromToday(365), icon: '🛟' },
      { title: 'New Laptop', target: 25000, parts: [10000, 10000, 5000], deadline: daysFromToday(-10), icon: '💻' },
    ];
    for (const g of goals) {
      const current = g.parts.reduce((sum, p) => sum + p, 0);
      const status = current >= g.target ? 'completed' : 'active';
      const goalId = insertGoal.run(demoId, g.title, g.target, current, g.deadline, g.icon, status).lastInsertRowid;
      g.parts.forEach((amount, i) => {
        insertContribution.run(goalId, amount, 'Monthly saving', daysFromToday(-30 * (g.parts.length - i)));
      });
    }

    // --- bills (demo user) ---
    const insertBill = db.prepare(
      `INSERT INTO bills (user_id, category_id, title, amount, due_date, recurrence, is_paid)
       VALUES (?, ?, ?, ?, ?, ?, ?)`
    );
    insertBill.run(demoId, cat['Bills & Utilities'], 'Water bill', 320, daysFromToday(-2), 'monthly', 0); // overdue
    insertBill.run(demoId, cat['Bills & Utilities'], 'Electricity bill', 1150, daysFromToday(2), 'monthly', 0); // due soon
    insertBill.run(demoId, cat['Bills & Utilities'], 'Internet', 450, daysFromToday(6), 'monthly', 0);
    insertBill.run(demoId, cat['Entertainment'], 'Netflix subscription', 230, daysFromToday(12), 'monthly', 0);
    insertBill.run(demoId, cat['Rent'], 'House rent', 14850, daysFromToday(20), 'monthly', 0);
    insertBill.run(demoId, cat['Health'], 'Health insurance', 6000, daysFromToday(-20), 'yearly', 1);

    // --- notifications ---
    const insertNotification = db.prepare(
      'INSERT INTO notifications (user_id, type, message, is_read) VALUES (?, ?, ?, ?)'
    );
    insertNotification.run(demoId, 'system', 'Welcome to FinTrack! Start by adding your first transaction.', 1);
    insertNotification.run(demoId, 'goal', 'Great job! You completed your goal "New Laptop".', 0);
    insertNotification.run(demoId, 'bill', 'Your bill "Water bill" is overdue.', 0);

    // --- settings ---
    const insertSetting = db.prepare('INSERT INTO settings (key, value) VALUES (?, ?)');
    for (const [key, value] of Object.entries(DEFAULT_SETTINGS)) {
      insertSetting.run(key, value);
    }

    // --- activity log ---
    db.prepare('INSERT INTO activity_logs (user_id, action, details) VALUES (?, ?, ?)').run(
      userIds['admin@fintrack.com'],
      'SYSTEM_SEED',
      'Database initialized with demo data'
    );
  });
}

/* ---------- CLI entry (npm run seed) ---------- */
// Runs only when this file is executed directly, not when imported.
if (import.meta.filename === process.argv[1]) {
  console.log('Resetting database...');
  dropAllTables();
  initSchema();
  seedDatabase();

  const count = (table) => db.prepare(`SELECT COUNT(*) AS c FROM ${table}`).get().c;
  console.log('Database seeded successfully:');
  for (const table of ['users', 'categories', 'transactions', 'budgets', 'goals', 'bills', 'notifications']) {
    console.log(`  ${table.padEnd(14)} ${count(table)}`);
  }
  console.log(`\nDemo login: user@fintrack.com / ${DEMO_PASSWORD}`);
}
