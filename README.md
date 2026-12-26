# FinTrack – Personal Finance Management System

CENG 475 – Advanced Web Programming with React · **Project 23**

A web application that helps users manage their personal finances by tracking
income, expenses, budgets, financial goals and upcoming bills.

## Tech Stack

| Layer    | Technology                                                    |
|----------|---------------------------------------------------------------|
| Frontend | React 18 (Create React App), plain CSS, vanilla JavaScript                |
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

### How a request flows

`Page (React)` → `api/apiClient.js` (adds the JWT token) → `routes/*Routes.js` (Express) → `db/database.js` (SQLite) → JSON back to the page.

### What each file does

**Server – `server/src/`**

| File | Purpose |
|------|---------|
| `server.js` | Starts the server: prepares the database, then listens on port 5000 |
| `app.js` | Creates the Express app and connects all route files |
| `db/schema.sql` | All table definitions (users, transactions, budgets ...) |
| `db/database.js` | Opens the SQLite database and provides the `transaction()` helper |
| `db/seed.js` | Fills the database with demo users and sample data (`npm run seed`) |
| `middleware/authMiddleware.js` | `requireAuth` (valid token?) and `requireRole` (allowed role?) |
| `routes/authRoutes.js` | Register, login and "who am I" endpoints |
| `routes/dashboardRoutes.js` | Summary numbers for the dashboard page |
| `routes/transactionRoutes.js` | Income / expense CRUD with filters, search and pagination |
| `routes/categoryRoutes.js` | Default and custom categories (CRUD) |
| `routes/budgetRoutes.js` | Monthly/yearly spending budgets with spent calculation |
| `routes/goalRoutes.js` | Financial goals CRUD, contributions and milestone alerts |
| `routes/billRoutes.js` | Bills CRUD + mark paid (needs enough balance, records expense, repeats) + undo |
| `routes/reportRoutes.js` | Category breakdown and monthly income/expense/net reports |
| `routes/notificationRoutes.js` | List notifications, sync due-bill reminders, mark read, delete |
| `routes/adminRoutes.js` | Admin/Moderator analytics, user management, settings and logs |
| `utils/budgetUtils.js` | Shared budget usage calculation and 80%/100% alert generator |
| `utils/inputValidators.js` | Server side checks for email, password and name |
| `utils/routeHelpers.js` | Small shared helpers: settings, activity log, money rounding |
| `tests/*.test.js` | Automated API and database tests (`npm test`); `testSetup.js` prepares a temporary database |

**Client – `client/src/`**

| File | Purpose |
|------|---------|
| `index.js` | Starts React and loads `index.css` |
| `App.js` | Provider'lar; giriş durumuna göre giriş ekranı veya uygulama |
| `index.css` | Colors, base, buttons, forms and popups |
| `styles/common.css` | Shared styles: cards, tables, badges, tabs |
| `pages/*Page.css`, `components/Layout/Layout.css` | Each page has its own CSS file next to it; menu and top bar in `Layout.css` |
| `api/apiClient.js` | Sends requests to the server and attaches the login token |
| `context/AuthContext.js` | Stores the signed-in user; `login`, `register`, `logout` |
| `context/ToastContext.js` | Pop-up messages: `toast.success()`, `toast.error()` ... |
| `pages/LoginPage.js`, `RegisterPage.js` | Sign-in and sign-up forms |
| `pages/DashboardPage.js` | Balance cards, recent transactions, upcoming bills |
| `pages/TransactionsPage.js` | Transactions screen: connects filter bar, table and dialogs |
| `pages/BudgetsPage.js` | Budgets screen: spending limits, period tabs and progress cards |
| `pages/GoalsPage.js` | Goals screen: saving targets, contributions and monthly plan |
| `pages/BillsPage.js` | Bills screen: unpaid/paid tabs, due badges and mark-paid action |
| `pages/ReportsPage.js` | Visual reports screen with pie, bar and line charts + CSV export |
| `pages/NotificationsPage.js` | Notification center with All/Unread filter, mark read and delete |
| `pages/AdminPage.js` | Role-gated Admin & Moderator panel (analytics, users, settings, logs) |
| `pages/ProfilePage.js` | Update name, preferred currency and password |
| `components/Layout/AppLayout.js` | Sol menü + üst bar + seçili sayfa; sayfa geçişi (useState) ve rol kontrolü |
| `components/Layout/Sidebar.js`, `components/Layout/Navbar.js` | Side menu (role based) and top bar |
| `components/Layout/AuthLayout.js` | Card layout of the login / register pages |
| `components/Transactions/FilterBar.js` | Search, type, category, date and sort controls |
| `components/Transactions/MonthSelect.js` | Month list: shows the table and totals of one month |
| `components/Auth/RoleSelect.js` | First login step: choose Admin, Moderator or User |
| `components/Transactions/TransactionTable.js` | Table with edit / delete buttons and pagination |
| `components/Transactions/TransactionFormModal.js` | Add / edit transaction dialog |
| `components/Transactions/CategoryManagerModal.js` | Dialog to manage custom categories |
| `components/Budgets/BudgetCard.js`, `components/Budgets/BudgetFormModal.js` | Budget progress card with warnings and add/edit dialog |
| `components/Goals/GoalCard.js`, `components/Goals/GoalFormModal.js`, `components/Goals/ContributionModal.js` | Goal progress card, goal dialog and contribution dialog |
| `components/Bills/BillFormModal.js` | Add / edit bill dialog |
| `components/UI/ChartCanvas.js` | Thin React wrapper around `<canvas>` for vanilla JS charts |
| `components/Admin/AdminSettingsForm.js` | Global system settings form (admin only) |
| `components/UI/ProgressBar.js` | Reusable color-coded progress bar (green / yellow / red) |
| `components/UI/Modal.js`, `components/UI/ConfirmModal.js` | Generic dialog and the "Are you sure?" dialog |
| `components/UI/Button.js`, `components/UI/FormInput.js`, `components/UI/StatCard.js`, `components/UI/ToastContainer.js` | Small reusable UI pieces |
| `components/Layout/AuthPreviewCard.js`, `components/Auth/PasswordStrength.js` | Sample card on the sign-in screen and password strength meter |
| `components/Dashboard/BalanceCard.js`, `components/UI/MiniBars.js`, `components/Dashboard/BudgetAlertBanner.js` | Dashboard balance card, small bar charts and budget warning |
| `components/UI/CategoryBadge.js`, `components/UI/Icon.js`, `components/UI/Money.js` | Category icon box, SVG icons and money display |
| `utils/formatters.js` | Currency, date and initials formatting (vanilla JS) |
| `utils/formValidation.js` | Form checks in the browser (vanilla JS) |
| `utils/goalCalculator.js` | Monthly saving needed to reach a goal by its deadline (vanilla JS) |
| `utils/canvasCharts.js` | Pure vanilla JS `<canvas>` pie, bar & line charts + CSV export |

## Requirements

- **Node.js 22.13 or newer** (needed for the built-in SQLite module)
- Google Chrome or Microsoft Edge

## Nasıl Çalıştırılır? (Türkçe)

Gerekli: **Node.js 22.13 veya üstü**. Veritabanı (SQLite) için ayrıca kurulum gerekmez.

```bash
# 1. Tüm bağımlılıkları yükle (sadece ilk seferde)
npm run install:all

# 2. Ortam dosyasını oluştur (sadece ilk seferde)
copy server\.env.example server\.env      # macOS/Linux: cp server/.env.example server/.env

# 3. Sunucuyu (port 5000) ve arayüzü (port 3000) birlikte başlat
npm run dev
```

Tarayıcıda (Chrome veya Edge) http://localhost:3000 adresini aç.

| Rol | E-posta | Şifre |
|-----|---------|-------|
| Admin | admin@fintrack.com | Password123 |
| Moderatör | moderator@fintrack.com | Password123 |
| Kullanıcı | user@fintrack.com | Password123 |

`npm run seed` veritabanını sıfırlayıp demo verilerini yeniden yükler (mevcut veriler silinir).
`npm test` sunucu testlerini çalıştırır.
`npm run db:show` veritabanındaki kullanıcıları, ayarları ve son işlemleri ekrana yazar.

## Getting Started

```bash
# 1. install all dependencies (root, server and client)
npm run install:all

# 2. create the server environment file
cp server/.env.example server/.env      # Windows: copy server\.env.example server\.env

# 3. start backend (port 5000) and frontend (port 3000) together
npm run dev
```

Then open http://localhost:3000 in your browser.

## Database

- The SQLite file is created automatically at `server/data/finance.db`.
- On the first server start, if the database is empty, demo data is inserted.
- To reset the database to the original demo data at any time:

```bash
npm run seed
```

- To view or edit the data by hand, open `server/data/finance.db` with **DB Browser for SQLite**
  (stop the server first, and press *Write Changes* after editing).

Schema: [`server/src/db/schema.sql`](server/src/db/schema.sql) –
`users`, `categories`, `transactions`, `budgets`, `goals`, `goal_contributions`,
`bills`, `notifications`, `settings`, `activity_logs`.

### Demo Accounts

Password for all accounts: **`Password123`**

| Email                    | Role      | Notes                              |
|--------------------------|-----------|------------------------------------|
| admin@fintrack.com       | admin     | full access                        |
| moderator@fintrack.com   | moderator | can view / deactivate users        |
| user@fintrack.com        | user      | 12 months of simple sample data    |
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
| PUT    | `/api/auth/profile`       | user   | update name & preferred currency |
| PUT    | `/api/auth/password`      | user   | change password (verifies current password) |
| GET    | `/api/dashboard/summary`  | user   | balance, monthly totals, recent transactions, upcoming bills |
| GET/POST/PUT/DELETE | `/api/transactions` | user | income/expense CRUD, filters, search, sorting, pagination |
| GET/POST/PUT/DELETE | `/api/categories`   | user | list default + custom categories, manage custom categories |
| GET/POST/PUT/DELETE | `/api/budgets`      | user | monthly/yearly category budgets with spent % and alerts |
| GET/POST/PUT/DELETE | `/api/goals`        | user | saving goals CRUD + `POST /:id/contributions` (milestones) |
| GET/POST/PUT/DELETE | `/api/bills`        | user | upcoming bills CRUD + `PATCH /:id/pay` (balance check, auto-expense & repeat), `PATCH /:id/unpay` (undo) |
| GET                 | `/api/reports/*`    | user | `/by-category` and `/monthly` report aggregations |
| GET/PATCH/DELETE    | `/api/notifications`| user | list, due-bill sync, mark read (`/:id/read`, `/read-all`), delete |
| GET/PATCH/PUT/DELETE| `/api/admin/*`      | admin / mod | analytics, users, status/role/delete, settings (admin), logs |

### Security

- Passwords are hashed with **bcrypt** (never stored as plain text).
- Sessions use signed **JWT** tokens; the user is re-checked in the DB on every request,
  so deactivation or role changes take effect immediately.
- All SQL queries use **parameterized statements** (protection against SQL injection).
- Input is validated on the server (email format, password strength: min 8 chars, letter + digit).
- Role-based access with `requireRole('admin', ...)` middleware.

## Roles and Permissions

| Action | User | Moderator | Admin |
|--------|:----:|:---------:|:-----:|
| Own transactions, budgets, goals, bills, reports | ✓ | ✓ | ✓ |
| Admin panel: statistics, user list, activity log | – | ✓ | ✓ |
| Activate / deactivate accounts | – | regular users only | everyone except self |
| See income, expense and balance of users | – | – | ✓ |
| Change roles, delete users, system settings | – | – | ✓ |
| Sign in during maintenance mode | – | – | ✓ |

## Testing & CI

Automated API and database tests use Node's built-in `node:test` runner against an isolated temporary SQLite database (your local `finance.db` is never touched):

```bash
npm test
```

GitHub Actions ([`.github/workflows/ci.yml`](.github/workflows/ci.yml)) automatically runs `npm test` and `npm run build --prefix client` on every push and pull request.

## Presentation Demo Checklist (Chrome / Edge)

1. **Auth & Warnings:** Try signing in with a wrong password, with the deactivated account (`john@fintrack.com`), then register a new account or sign in as `user@fintrack.com` / `Password123`.
2. **Dashboard & Transactions:** View monthly balance cards, add/edit/delete a transaction, filter/search, and try deleting a category that is still used (blocked with explanation).
3. **Budgets & Alerts:** Open **Budgets** to see progress bars; add an expense that pushes a budget over 80% / 100% and observe the toast warning + notification.
4. **Goals & Bills:** Add a saving contribution on **Goals** (monthly saving plan updates + milestone alert); mark a recurring bill paid on **Bills** (auto-creates expense + next due date).
5. **Reports (Vanilla JS Canvas):** Open **Reports** to view the pie, bar and line charts drawn on `<canvas>`, switch date ranges, and export CSV.
6. **Notifications & Profile:** Review/mark notifications read, then update currency/name on **Profile**.
7. **Roles (`moderator` vs `admin`):** Sign in as `moderator@fintrack.com` (sees Overview, Users, Activity Log; cannot change roles or settings), then `admin@fintrack.com` (full access including Settings and role management).

