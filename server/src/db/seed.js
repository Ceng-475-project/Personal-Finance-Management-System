/**
 * Seed script – fills the database with demo data.
 *
 *  npm run seed  -> drops all tables, recreates the schema and inserts the demo data
 *  seedDatabase() is also called automatically on the first server start (empty database).
 *
 * Demo accounts (password for all: Password123)
 *   admin@fintrack.com / moderator@fintrack.com / user@fintrack.com (has 12 months of data)
 */
import bcrypt from 'bcryptjs';
import db, { initSchema, transaction } from './database.js';

export const DEMO_PASSWORD = 'Password123';

/** Date helpers: dates are stored as 'YYYY-MM-DD' strings. */
const toISO = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const daysFromToday = (days) => {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return toISO(d);
};

// [name, email, role, is_active]
const USERS = [
  ['System Admin', 'admin@fintrack.com', 'admin', 1],
  ['Moderator Mia', 'moderator@fintrack.com', 'moderator', 1],
  ['Demo User', 'user@fintrack.com', 'user', 1],
  ['Elif Kaya', 'elif@fintrack.com', 'user', 1],
  ['John Smith', 'john@fintrack.com', 'user', 0], // deactivated account
];

// Default categories shared by everyone: [name, type, color, icon]
const CATEGORIES = [
  ['Salary', 'income', '#16a34a', '💼'],
  ['Freelance', 'income', '#0ea5e9', '🧑‍💻'],
  ['Investment', 'income', '#8b5cf6', '📈'],
  ['Gift', 'income', '#ec4899', '🎁'],
  ['Other Income', 'income', '#64748b', '➕'],
  ['Groceries', 'expense', '#22c55e', '🛒'],
  ['Rent', 'expense', '#ef4444', '🏠'],
  ['Bills & Utilities', 'expense', '#f59e0b', '💡'],
  ['Transportation', 'expense', '#3b82f6', '🚌'],
  ['Dining Out', 'expense', '#f97316', '🍽️'],
  ['Entertainment', 'expense', '#a855f7', '🎬'],
  ['Health', 'expense', '#14b8a6', '💊'],
  ['Shopping', 'expense', '#e11d48', '🛍️'],
  ['Education', 'expense', '#6366f1', '📚'],
  ['Travel', 'expense', '#06b6d4', '✈️'],
  ['Other Expense', 'expense', '#94a3b8', '📦'],
];

const SETTINGS = {
  default_currency: 'TRY',
  registration_open: 'true',
  maintenance_mode: 'false',
  budget_warning_threshold: '80', // warn the user at this % of a budget
  bill_reminder_days: '3', // remind the user this many days before the due date
};

/** Drops every table so the schema can be created again from scratch. */
function dropAllTables() {
  db.exec('PRAGMA foreign_keys = OFF;');
  const tables = db.prepare("SELECT name FROM sqlite_master WHERE type = 'table' AND name NOT LIKE 'sqlite_%'").all();
  tables.forEach(({ name }) => db.exec(`DROP TABLE IF EXISTS "${name}"`));
  db.exec('PRAGMA foreign_keys = ON;');
}

/** Adds about 6 months of income and expenses for one user. */
function addTransactions(userId, cat, salary) {
  const insert = db.prepare(
    'INSERT INTO transactions (user_id, category_id, type, amount, description, date) VALUES (?, ?, ?, ?, ?, ?)'
  );
  const today = new Date();

  for (let back = 5; back >= 0; back--) {
    const month = today.getMonth() - back;
    // the current month only goes up to today
    const lastDay = back === 0 ? today.getDate() : new Date(today.getFullYear(), month + 1, 0).getDate();
    const add = (type, category, amount, description, day) =>
      insert.run(userId, cat[category], type, amount, description, toISO(new Date(today.getFullYear(), month, Math.min(day, lastDay))));

    add('income', 'Salary', salary, 'Monthly salary', 1);
    add('expense', 'Rent', Math.round(salary * 0.33), 'House rent', 2);
    add('expense', 'Bills & Utilities', 1200 + back * 40, 'Electricity & water', 10);
    for (let i = 0; i < 4; i++) add('expense', 'Groceries', 600 + ((i + back) % 3) * 150, 'Market shopping', 4 + i * 6);
    for (let i = 0; i < 2; i++) add('expense', 'Transportation', 350 + i * 100, 'Fuel / public transport', 6 + i * 10);
    for (let i = 0; i < 3; i++) add('expense', 'Dining Out', 450 + i * 120, 'Restaurant', 8 + i * 7);
    add('expense', 'Entertainment', 600, 'Cinema / concert', 20);
    if (back % 2 === 0) add('income', 'Freelance', 5000, 'Freelance project', 15);
  }
  insert.run(userId, cat['Travel'], 'expense', 12500, 'Summer holiday', daysFromToday(-95));
}

/**
 * Demo User verileri. Her ay aynı: gelir 40.000, gider 17.500, kalan 22.500.
 * 12 ay olduğu için toplam bakiye 270.000 olur.
 */
export function addDemoUserData(userId, cat) {
  const insert = db.prepare(
    'INSERT INTO transactions (user_id, category_id, type, amount, description, date) VALUES (?, ?, ?, ?, ?, ?)'
  );
  const today = new Date();
  // [tür, kategori, tutar, açıklama, ayın günü]
  const MONTHLY = [
    ['income', 'Salary', 40000, 'Salary', 1],
    ['expense', 'Rent', 10000, 'House rent', 2],
    ['expense', 'Groceries', 4000, 'Groceries', 5],
    ['expense', 'Transportation', 1000, 'Transport', 8],
    ['expense', 'Bills & Utilities', 1000, 'Bills', 10],
    ['expense', 'Dining Out', 1000, 'Restaurant', 15],
    ['expense', 'Entertainment', 500, 'Cinema', 20],
  ];

  for (let back = 11; back >= 0; back--) {
    const month = today.getMonth() - back;
    // bu ay için tarih bugünü geçmez
    const lastDay = back === 0 ? today.getDate() : 28;
    for (const [type, category, amount, description, day] of MONTHLY) {
      insert.run(userId, cat[category], type, amount, description, toISO(new Date(today.getFullYear(), month, Math.min(day, lastDay))));
    }
  }

  // Bütçeler: biri güvenli, biri sınıra yakın, biri aşılmış
  const insertBudget = db.prepare('INSERT INTO budgets (user_id, category_id, period, amount) VALUES (?, ?, ?, ?)');
  insertBudget.run(userId, cat['Transportation'], 'monthly', 2000); // %50
  insertBudget.run(userId, cat['Groceries'], 'monthly', 5000); // %80
  insertBudget.run(userId, cat['Dining Out'], 'monthly', 800); // %125

  const insertGoal = db.prepare('INSERT INTO goals (user_id, title, target_amount, current_amount, deadline, icon, status) VALUES (?, ?, ?, ?, ?, ?, ?)');
  const insertContribution = db.prepare("INSERT INTO goal_contributions (goal_id, amount, note, date) VALUES (?, ?, 'Saving', ?)");
  for (const [title, target, saved, deadline, icon] of [
    ['Summer Vacation', 20000, 5000, 180, '🏖️'],
    ['New Laptop', 10000, 10000, 30, '💻'],
  ]) {
    const goalId = insertGoal.run(userId, title, target, saved, daysFromToday(deadline), icon, saved >= target ? 'completed' : 'active').lastInsertRowid;
    insertContribution.run(goalId, saved, daysFromToday(-30));
  }

  const insertBill = db.prepare('INSERT INTO bills (user_id, category_id, title, amount, due_date, recurrence) VALUES (?, ?, ?, ?, ?, ?)');
  for (const [category, title, amount, due] of [
    ['Bills & Utilities', 'Electricity bill', 500, 2],
    ['Bills & Utilities', 'Internet', 300, 4],
    ['Entertainment', 'Netflix', 200, 5],
    ['Bills & Utilities', 'Water bill', 200, 5],
  ]) {
    insertBill.run(userId, cat[category], title, amount, daysFromToday(due), 'monthly');
  }

  db.prepare("INSERT INTO notifications (user_id, type, message) VALUES (?, 'budget', ?)")
    .run(userId, 'You exceeded your monthly Dining Out budget: 1000.00 of 800.00 spent.');
}

/** Inserts all demo data into an empty schema. */
export function seedDatabase() {
  transaction(() => {
    const hash = bcrypt.hashSync(DEMO_PASSWORD, 10);

    // users
    const insertUser = db.prepare('INSERT INTO users (name, email, password_hash, role, is_active) VALUES (?, ?, ?, ?, ?)');
    const ids = {};
    for (const [name, email, role, active] of USERS) {
      ids[email] = Number(insertUser.run(name, email, hash, role, active).lastInsertRowid);
    }
    const demoId = ids['user@fintrack.com'];

    // categories (+ one custom category that belongs only to the demo user)
    const insertCategory = db.prepare('INSERT INTO categories (user_id, name, type, color, icon) VALUES (?, ?, ?, ?, ?)');
    const cat = {};
    for (const [name, type, color, icon] of CATEGORIES) {
      cat[name] = Number(insertCategory.run(null, name, type, color, icon).lastInsertRowid);
    }
    cat.Pets = Number(insertCategory.run(demoId, 'Pets', 'expense', '#a16207', '🐶').lastInsertRowid);

    // Demo User: sade ve yuvarlak rakamlar. Elif: ikinci kullanıcının örnek verisi
    addDemoUserData(demoId, cat);
    addTransactions(ids['elif@fintrack.com'], cat, 60000);

    // settings and one log entry
    const insertSetting = db.prepare('INSERT INTO settings (key, value) VALUES (?, ?)');
    Object.entries(SETTINGS).forEach(([key, value]) => insertSetting.run(key, value));

    db.prepare('INSERT INTO activity_logs (user_id, action, details) VALUES (?, ?, ?)')
      .run(ids['admin@fintrack.com'], 'SYSTEM_SEED', 'Database initialized with demo data');
  });
}

/* ---------- CLI entry (npm run seed): runs only when this file is executed directly ---------- */
if (import.meta.filename === process.argv[1]) {
  dropAllTables();
  initSchema();
  seedDatabase();
  for (const table of ['users', 'categories', 'transactions', 'budgets', 'goals', 'bills', 'notifications']) {
    console.log(`${table.padEnd(14)} ${db.prepare(`SELECT COUNT(*) AS c FROM ${table}`).get().c}`);
  }
  console.log(`\nDemo login: user@fintrack.com / ${DEMO_PASSWORD}`);
}
