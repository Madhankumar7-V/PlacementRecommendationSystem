/**
 * Force-reset default admin password to admin123.
 * Run: node scripts/reset-admin-password.js
 */
import { getDb } from '../db/database.js';
import { simpleHash } from '../utils/auth.js';

const db = getDb();

try {
  // Ensure table exists
  db.exec(`
    CREATE TABLE IF NOT EXISTS admins (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      email TEXT NOT NULL UNIQUE,
      password_hash TEXT NOT NULL,
      full_name TEXT NOT NULL,
      created_at TEXT DEFAULT (datetime('now'))
    );
  `);

  const email = 'admin@placement.edu';
  const password = 'admin123';
  const hash = simpleHash(password);

  // Upsert admin
  const existing = db.prepare('SELECT id FROM admins WHERE email = ?').get(email);
  
  if (existing) {
    db.prepare('UPDATE admins SET password_hash = ?, full_name = ? WHERE id = ?').run(hash, 'Platform Admin', existing.id);
    console.log(`Updated existing admin: ${email}`);
  } else {
    db.prepare('INSERT INTO admins (email, password_hash, full_name) VALUES (?, ?, ?)').run(email, hash, 'Platform Admin');
    console.log(`Created new admin: ${email}`);
  }

  console.log('------------------------------------------------');
  console.log('Admin Password Reset Successful');
  console.log(`Email:    ${email}`);
  console.log(`Password: ${password}`);
  console.log('------------------------------------------------');

} catch (err) {
  console.error('Failed to reset admin password:', err);
} finally {
  db.close();
}
