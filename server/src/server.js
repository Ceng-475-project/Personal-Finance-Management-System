/**
 * Entry point of the Express API server.
 * Initializes the SQLite database (and seeds demo data on first run),
 * then starts listening on PORT.
 */
// ÇALIŞTIRMA: proje kök klasöründe "npm run dev" sunucuyu ve arayüzü birlikte başlatır.
// Sadece sunucu için "npm run server" kullanılır (varsayılan port 5000).
import 'dotenv/config';
import { initSchema, isDatabaseEmpty } from './db/database.js';
import { seedDatabase } from './db/seed.js';
import app from './app.js';

const PORT = process.env.PORT || 5000;

// Prepare the database: create tables and insert demo data on first run.
initSchema();
if (isDatabaseEmpty()) {
  console.log('Empty database detected - inserting demo data...');
  seedDatabase();
}

app.listen(PORT, () => {
  console.log(`API server running on http://localhost:${PORT}`);
});
