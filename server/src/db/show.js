/**
 * show.js – veritabanında ne kayıtlı olduğunu ekrana yazar (sadece okur, hiçbir şey değiştirmez).
 * Çalıştırma: proje ana klasöründe "npm run db:show"
 */
import db from './database.js';

const show = (title, sql) => {
  console.log(`\n=== ${title} ===`);
  console.table(db.prepare(sql).all());
};

// Şifreler bilerek seçilmiyor
show('USERS', 'SELECT id, name, email, role, is_active FROM users ORDER BY id');
show('SETTINGS', 'SELECT key, value FROM settings');
show(
  'MONTHLY TOTALS (all users)',
  `SELECT substr(date, 1, 7) AS month, COUNT(*) AS transactions,
          SUM(CASE WHEN type = 'income' THEN amount ELSE 0 END) AS income,
          SUM(CASE WHEN type = 'expense' THEN amount ELSE 0 END) AS expense
   FROM transactions GROUP BY month ORDER BY month DESC LIMIT 6`
);
show(
  'LAST 10 ACTIONS (activity log)',
  `SELECT l.created_at AS time_utc, u.email, l.action, l.details
   FROM activity_logs l LEFT JOIN users u ON u.id = l.user_id
   ORDER BY l.id DESC LIMIT 10`
);
