import { simpleHash } from '../utils/auth.js';

const DEFAULT_ADMIN_EMAIL = 'admin@placement.edu';
const DEFAULT_ADMIN_PASSWORD = 'admin123';

/** Ensures admins table exists and default admin always exists with correct password. */
export function ensureAdminsTable(db) {
  const hasTable = db.prepare(
    "SELECT name FROM sqlite_master WHERE type='table' AND name='admins'"
  ).get();
  if (!hasTable) {
    db.exec(`
      CREATE TABLE admins (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        email TEXT NOT NULL UNIQUE,
        password_hash TEXT NOT NULL,
        full_name TEXT NOT NULL,
        created_at TEXT DEFAULT (datetime('now'))
      );
    `);
  }

  const correctHash = simpleHash(DEFAULT_ADMIN_PASSWORD);
  // Find by exact email first, then by normalized (SQLite trim/lower)
  const existing = db.prepare('SELECT id FROM admins WHERE email = ?').get(DEFAULT_ADMIN_EMAIL)
    || db.prepare('SELECT id FROM admins WHERE LOWER(trim(email)) = ?').get(DEFAULT_ADMIN_EMAIL.toLowerCase());

  if (existing) {
    db.prepare('UPDATE admins SET password_hash = ?, email = ? WHERE id = ?').run(correctHash, DEFAULT_ADMIN_EMAIL, existing.id);
  } else {
    db.prepare(
      'INSERT INTO admins (email, password_hash, full_name) VALUES (?, ?, ?)'
    ).run(DEFAULT_ADMIN_EMAIL, correctHash, 'Platform Admin');
  }
}

export function ensureApplicationsTable(db) {
  db.exec(`
    CREATE TABLE IF NOT EXISTS job_applications (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      job_role_id INTEGER NOT NULL,
      student_id INTEGER NOT NULL,
      status TEXT DEFAULT 'applied' CHECK (status IN ('applied', 'reviewing', 'shortlisted', 'rejected', 'hired')),
      created_at TEXT DEFAULT (datetime('now')),
      FOREIGN KEY (job_role_id) REFERENCES job_roles(id) ON DELETE CASCADE,
      FOREIGN KEY (student_id) REFERENCES students(id) ON DELETE CASCADE,
      UNIQUE(job_role_id, student_id)
    );
  `);
}
