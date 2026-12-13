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

> This README will be extended as the project grows (features, demo accounts, screenshots).
