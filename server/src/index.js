/**
 * Entry point of the Express API server.
 *
 * Responsibilities:
 *  - load environment variables
 *  - configure global middleware (CORS, JSON body parser)
 *  - mount the API routes under /api
 *  - provide a central 404 and error handler
 */
import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import { initSchema, isDatabaseEmpty } from './db/database.js';
import { seedDatabase } from './db/seed.js';
import authRoutes from './routes/auth.js';
import dashboardRoutes from './routes/dashboard.js';

// Prepare the database: create tables and insert demo data on first run.
initSchema();
if (isDatabaseEmpty()) {
  console.log('Empty database detected - inserting demo data...');
  seedDatabase();
}

const app = express();
const PORT = process.env.PORT || 5000;

// Only the React client is allowed to call this API from the browser.
app.use(cors({ origin: process.env.CLIENT_URL || 'http://localhost:5173' }));
app.use(express.json());

// Simple health check endpoint – useful to verify the server is running.
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', time: new Date().toISOString() });
});

// API routes
app.use('/api/auth', authRoutes);
app.use('/api/dashboard', dashboardRoutes);

// Unknown API route
app.use('/api', (req, res) => {
  res.status(404).json({ message: 'Endpoint not found' });
});

// Central error handler: every thrown error ends up here.
// eslint-disable-next-line no-unused-vars
app.use((err, req, res, next) => {
  console.error(err);
  res.status(err.status || 500).json({ message: err.message || 'Internal server error' });
});

app.listen(PORT, () => {
  console.log(`API server running on http://localhost:${PORT}`);
});
