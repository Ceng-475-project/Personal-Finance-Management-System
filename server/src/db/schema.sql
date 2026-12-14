-- =============================================================
-- FinTrack database schema (SQLite)
-- Every statement uses IF NOT EXISTS, so this file can be run
-- safely on each server start.
-- Dates are stored as ISO strings: 'YYYY-MM-DD' or full timestamps.
-- =============================================================

-- Application users. role decides what the user is allowed to do.
CREATE TABLE IF NOT EXISTS users (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  name          TEXT    NOT NULL,
  email         TEXT    NOT NULL UNIQUE COLLATE NOCASE,
  password_hash TEXT    NOT NULL,
  role          TEXT    NOT NULL DEFAULT 'user'
                CHECK (role IN ('admin', 'moderator', 'user')),
  is_active     INTEGER NOT NULL DEFAULT 1 CHECK (is_active IN (0, 1)),
  language      TEXT    NOT NULL DEFAULT 'en' CHECK (language IN ('en', 'tr')),
  currency      TEXT    NOT NULL DEFAULT 'TRY',
  last_login_at TEXT,
  created_at    TEXT    NOT NULL DEFAULT (datetime('now'))
);

-- Income / expense categories.
-- user_id NULL  => default category visible to everyone (managed by admin)
-- user_id = X   => custom category created by user X
CREATE TABLE IF NOT EXISTS categories (
  id         INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id    INTEGER REFERENCES users(id) ON DELETE CASCADE,
  name       TEXT    NOT NULL,
  type       TEXT    NOT NULL CHECK (type IN ('income', 'expense')),
  color      TEXT    NOT NULL DEFAULT '#6366f1',
  icon       TEXT    NOT NULL DEFAULT '💰',
  created_at TEXT    NOT NULL DEFAULT (datetime('now'))
);

-- Every single income or expense record.
CREATE TABLE IF NOT EXISTS transactions (
  id          INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id     INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  -- RESTRICT: a category that is still used cannot be deleted
  category_id INTEGER NOT NULL REFERENCES categories(id) ON DELETE RESTRICT,
  type        TEXT    NOT NULL CHECK (type IN ('income', 'expense')),
  amount      REAL    NOT NULL CHECK (amount > 0),
  description TEXT    NOT NULL DEFAULT '',
  date        TEXT    NOT NULL,
  created_at  TEXT    NOT NULL DEFAULT (datetime('now'))
);

-- Spending limit for one expense category in a monthly or yearly period.
CREATE TABLE IF NOT EXISTS budgets (
  id          INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id     INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  category_id INTEGER NOT NULL REFERENCES categories(id) ON DELETE CASCADE,
  period      TEXT    NOT NULL DEFAULT 'monthly' CHECK (period IN ('monthly', 'yearly')),
  amount      REAL    NOT NULL CHECK (amount > 0),
  created_at  TEXT    NOT NULL DEFAULT (datetime('now')),
  -- a user can have only one budget per category and period
  UNIQUE (user_id, category_id, period)
);

-- Saving goals such as "Vacation" or "Emergency fund".
CREATE TABLE IF NOT EXISTS goals (
  id             INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id        INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  title          TEXT    NOT NULL,
  target_amount  REAL    NOT NULL CHECK (target_amount > 0),
  current_amount REAL    NOT NULL DEFAULT 0 CHECK (current_amount >= 0),
  deadline       TEXT,
  icon           TEXT    NOT NULL DEFAULT '🎯',
  status         TEXT    NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'completed')),
  created_at     TEXT    NOT NULL DEFAULT (datetime('now'))
);

-- Money added to a goal (history of contributions).
CREATE TABLE IF NOT EXISTS goal_contributions (
  id         INTEGER PRIMARY KEY AUTOINCREMENT,
  goal_id    INTEGER NOT NULL REFERENCES goals(id) ON DELETE CASCADE,
  amount     REAL    NOT NULL CHECK (amount > 0),
  note       TEXT    NOT NULL DEFAULT '',
  date       TEXT    NOT NULL,
  created_at TEXT    NOT NULL DEFAULT (datetime('now'))
);

-- Upcoming bills (rent, electricity, subscriptions ...).
CREATE TABLE IF NOT EXISTS bills (
  id          INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id     INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  category_id INTEGER REFERENCES categories(id) ON DELETE SET NULL,
  title       TEXT    NOT NULL,
  amount      REAL    NOT NULL CHECK (amount > 0),
  due_date    TEXT    NOT NULL,
  recurrence  TEXT    NOT NULL DEFAULT 'none' CHECK (recurrence IN ('none', 'monthly', 'yearly')),
  is_paid     INTEGER NOT NULL DEFAULT 0 CHECK (is_paid IN (0, 1)),
  created_at  TEXT    NOT NULL DEFAULT (datetime('now'))
);

-- In-app notifications shown in the bell menu.
CREATE TABLE IF NOT EXISTS notifications (
  id         INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id    INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  type       TEXT    NOT NULL CHECK (type IN ('budget', 'goal', 'bill', 'system')),
  message    TEXT    NOT NULL,
  is_read    INTEGER NOT NULL DEFAULT 0 CHECK (is_read IN (0, 1)),
  created_at TEXT    NOT NULL DEFAULT (datetime('now'))
);

-- Global system settings managed by the admin (key/value pairs).
CREATE TABLE IF NOT EXISTS settings (
  key   TEXT PRIMARY KEY,
  value TEXT NOT NULL
);

-- Audit trail: who did what and when (shown in admin panel).
CREATE TABLE IF NOT EXISTS activity_logs (
  id         INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id    INTEGER REFERENCES users(id) ON DELETE SET NULL,
  action     TEXT    NOT NULL,
  details    TEXT    NOT NULL DEFAULT '',
  created_at TEXT    NOT NULL DEFAULT (datetime('now'))
);

-- Indexes for the most frequent queries (filter by user and date).
CREATE INDEX IF NOT EXISTS idx_transactions_user_date ON transactions (user_id, date);
CREATE INDEX IF NOT EXISTS idx_transactions_category  ON transactions (category_id);
CREATE INDEX IF NOT EXISTS idx_bills_user_due         ON bills (user_id, due_date);
CREATE INDEX IF NOT EXISTS idx_notifications_user     ON notifications (user_id, is_read);
