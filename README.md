# FinTrack – Personal Finance Management System

CENG 475 – Advanced Web Programming with React · **Project 23**

A web application that helps users manage their personal finances by tracking
income, expenses, budgets, financial goals and upcoming bills.

## Tech Stack

| Layer    | Technology                                                    |
|----------|---------------------------------------------------------------|
| Frontend | React 18 (Vite), React Router, plain CSS, vanilla JavaScript  |
| Backend  | Node.js, Express                                              |
| Database | SQLite (Node's built-in `node:sqlite` module – no install)    |
| Auth     | bcrypt password hashing + JWT                                 |

## Project Structure

```
.
├── client/   # React application (UI)
├── server/   # Express REST API + SQLite database
└── package.json  # helper scripts to run both together
```

## Requirements

- **Node.js 22.13 or newer** (needed for the built-in SQLite module)
- Google Chrome or Microsoft Edge

## Getting Started

```bash
# 1. install all dependencies (root, server and client)
npm run install:all

# 2. create the server environment file
cp server/.env.example server/.env      # Windows: copy server\.env.example server\.env

# 3. start backend (port 5000) and frontend (port 5173) together
npm run dev
```

Then open http://localhost:5173 in your browser.

## Database

- The SQLite file is created automatically at `server/data/finance.db`.
- On the first server start, if the database is empty, demo data is inserted.
- To reset the database to the original demo data at any time:

```bash
npm run seed
```

Schema: [`server/src/db/schema.sql`](server/src/db/schema.sql) –
`users`, `categories`, `transactions`, `budgets`, `goals`, `goal_contributions`,
`bills`, `notifications`, `settings`, `activity_logs`.

### Demo Accounts

Password for all accounts: **`Password123`**

| Email                    | Role      | Notes                              |
|--------------------------|-----------|------------------------------------|
| admin@fintrack.com       | admin     | full access                        |
| moderator@fintrack.com   | moderator | can view / deactivate users        |
| user@fintrack.com        | user      | 6 months of sample data            |
| elif@fintrack.com        | user      | second user with sample data       |
| john@fintrack.com        | user      | **deactivated** (login is blocked) |

## API Endpoints

Protected endpoints need the header `Authorization: Bearer <token>`.

| Method | Endpoint             | Access | Description                     |
|--------|----------------------|--------|---------------------------------|
| GET    | `/api/health`        | public | server health check             |
| POST   | `/api/auth/register` | public | create account `{name, email, password}` |
| POST   | `/api/auth/login`    | public | sign in `{email, password}` → `{token, user}` |
| GET    | `/api/auth/me`            | user   | current signed-in user          |
| GET    | `/api/dashboard/summary`  | user   | balance, monthly totals, recent transactions, upcoming bills |
| GET/POST/PUT/DELETE | `/api/transactions` | user | income/expense CRUD, filters, search, sorting, pagination |
| GET/POST/PUT/DELETE | `/api/categories`   | user | list default + custom categories, manage custom categories |

### Security

- Passwords are hashed with **bcrypt** (never stored as plain text).
- Sessions use signed **JWT** tokens; the user is re-checked in the DB on every request,
  so deactivation or role changes take effect immediately.
- All SQL queries use **parameterized statements** (protection against SQL injection).
- Input is validated on the server (email format, password strength: min 8 chars, letter + digit).
- Role-based access with `requireRole('admin', ...)` middleware.

## Testing & CI

Automated API and database tests use Node's built-in `node:test` runner against an isolated temporary SQLite database (your local `finance.db` is never touched):

```bash
npm test
```

GitHub Actions ([`.github/workflows/ci.yml`](.github/workflows/ci.yml)) automatically runs `npm test` and `npm run build --prefix client` on every push and pull request.

> This README will be extended as the project grows (features, demo accounts, screenshots).
