import express from 'express';
import cors from 'cors';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { getDb, initDatabase } from './db/database.js';
import { ensureAdminsTable, ensureApplicationsTable } from './db/migrate.js';
import {
  computeMatchScore,
  updateRecommendationScoresForStudent,
  getRecommendationsForStudent,
} from './services/matchScore.js';
import { simpleHash } from './utils/auth.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();
const PORT = process.env.PORT || 3001;

// Public dir: serve frontend build for single-origin (HTTPS tunnel / production)
const PUBLIC_DIR = process.env.PUBLIC_DIR || path.join(__dirname, '..', 'frontend', 'dist');

// Create schema if DB file doesn't exist (user runs "npm run init-db" to seed)
const dbPath = path.join(__dirname, 'db', 'placement.db');
if (!fs.existsSync(dbPath)) {
  initDatabase();
  console.log('Database created. Run: npm run init-db  (in backend folder) to seed sample students and jobs.');
}
const dbForMigrate = getDb();
ensureAdminsTable(dbForMigrate);
ensureApplicationsTable(dbForMigrate);

app.use(cors({ origin: true, credentials: true }));
app.use(express.json());

// Admin auth: expect Authorization: Bearer admin-<id>
function requireAdmin(req, res, next) {
  const auth = req.headers.authorization;
  const token = auth && auth.startsWith('Bearer ') ? auth.slice(7) : '';
  if (!token.startsWith('admin-')) {
    return res.status(401).json({ error: 'Admin access required' });
  }
  const adminId = token.replace('admin-', '');
  const db = getDb();
  const admin = db.prepare('SELECT id, email, full_name FROM admins WHERE id = ?').get(adminId);
  if (!admin) {
    return res.status(401).json({ error: 'Invalid admin token' });
  }
  req.admin = admin;
  next();
}

// Company auth: expect Authorization: Bearer company-<id>
function requireCompany(req, res, next) {
  const auth = req.headers.authorization;
  const token = auth && auth.startsWith('Bearer ') ? auth.slice(7) : '';
  if (!token.startsWith('company-')) {
    return res.status(401).json({ error: 'Company access required' });
  }
  const companyId = token.replace('company-', '');
  const db = getDb();
  const company = db.prepare('SELECT id, email, name, is_verified FROM companies WHERE id = ?').get(companyId);
  if (!company) {
    return res.status(401).json({ error: 'Invalid company token' });
  }
  if (!company.is_verified) {
    return res.status(403).json({ error: 'Company account pending verification' });
  }
  req.company = company;
  next();
}

// Student auth: expect Authorization: Bearer student-<id>
function requireAuth(req, res, next) {
  const auth = req.headers.authorization;
  const token = auth && auth.startsWith('Bearer ') ? auth.slice(7) : '';
  if (!token.startsWith('student-')) {
    return res.status(401).json({ error: 'Student access required' });
  }
  const studentId = token.replace('student-', '');
  const db = getDb();
  const student = db.prepare('SELECT id, email, full_name as name FROM students WHERE id = ?').get(studentId);
  if (!student) {
    return res.status(401).json({ error: 'Invalid student token' });
  }
  req.user = student;
  next();
}

// Get all departments
app.get('/api/departments', (req, res) => {
  try {
    const db = getDb();
    const rows = db.prepare('SELECT id, name FROM departments ORDER BY name').all();
    res.json(rows);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

// Get all skills
app.get('/api/skills', (req, res) => {
  try {
    const db = getDb();
    const rows = db.prepare('SELECT id, name FROM skills ORDER BY name').all();
    res.json(rows);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

// Student registration
app.post('/api/auth/register', (req, res) => {
  try {
    const { email, password, full_name, roll_number, cgpa, department_id, graduation_year, skill_ids } = req.body || {};
    if (!email || !password || !full_name || !roll_number || cgpa == null || !department_id) {
      return res.status(400).json({ error: 'Missing required fields: email, password, full_name, roll_number, cgpa, department_id' });
    }
    const db = getDb();
    const existing = db.prepare('SELECT id FROM students WHERE email = ?').get(email);
    if (existing) return res.status(400).json({ error: 'Email already registered' });
    const cgpaNum = parseFloat(cgpa);
    if (isNaN(cgpaNum) || cgpaNum < 0 || cgpaNum > 10) {
      return res.status(400).json({ error: 'CGPA must be between 0 and 10' });
    }
    const hash = simpleHash(password);
    const result = db.prepare(
      'INSERT INTO students (roll_number, full_name, email, password_hash, cgpa, department_id, graduation_year) VALUES (?, ?, ?, ?, ?, ?, ?)'
    ).run(roll_number.trim(), full_name.trim(), email.trim(), hash, cgpaNum, department_id, graduation_year || null);
    const studentId = result.lastInsertRowid;
    const skillIds = Array.isArray(skill_ids) ? skill_ids.filter(Boolean).map(Number) : [];
    const ssIns = db.prepare('INSERT INTO student_skills (student_id, skill_id, proficiency_level) VALUES (?, ?, ?)');
    for (const sid of skillIds) {
      if (sid) ssIns.run(studentId, sid, 'intermediate');
    }
    updateRecommendationScoresForStudent(db, studentId);
    const student = db.prepare(
      'SELECT s.id, s.roll_number, s.full_name, s.email, s.cgpa, s.department_id, s.graduation_year, d.name AS department_name FROM students s JOIN departments d ON d.id = s.department_id WHERE s.id = ?'
    ).get(studentId);
    const skills = db.prepare(
      'SELECT sk.id, sk.name FROM student_skills ss JOIN skills sk ON sk.id = ss.skill_id WHERE ss.student_id = ?'
    ).all(studentId);
    res.status(201).json({ student: { ...student, skills }, token: 'student-' + studentId });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

// Student login
app.post('/api/auth/login', (req, res) => {
  try {
    const { email, password } = req.body || {};
    const db = getDb();
    const student = db.prepare(
      'SELECT s.id, s.roll_number, s.full_name, s.email, s.cgpa, s.department_id, s.graduation_year, d.name AS department_name FROM students s JOIN departments d ON d.id = s.department_id WHERE s.email = ?'
    ).get(email);
    if (!student || simpleHash(password) !== db.prepare('SELECT password_hash FROM students WHERE id = ?').get(student.id)?.password_hash) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }
    const skills = db.prepare(
      'SELECT sk.id, sk.name FROM student_skills ss JOIN skills sk ON sk.id = ss.skill_id WHERE ss.student_id = ?'
    ).all(student.id);
    res.json({ student: { ...student, skills }, token: 'student-' + student.id });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

// Admin login (email is case-insensitive; password: admin123 for default admin)
app.post('/api/auth/admin/login', (req, res) => {
  try {
    const { email, password } = req.body || {};
    const emailNorm = email != null ? String(email).trim().toLowerCase() : '';
    if (!emailNorm || password == null) return res.status(401).json({ error: 'Invalid email or password' });
    const db = getDb();
    // Match by exact email or normalized (trim + lower)
    const admin = db.prepare('SELECT id, email, full_name FROM admins WHERE email = ?').get(emailNorm)
      || db.prepare('SELECT id, email, full_name FROM admins WHERE LOWER(trim(email)) = ?').get(emailNorm);
    if (!admin) return res.status(401).json({ error: 'Invalid email or password' });
    const stored = db.prepare('SELECT password_hash FROM admins WHERE id = ?').get(admin.id);
    const inputHash = simpleHash(String(password));
    if (!stored || inputHash !== stored.password_hash) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }
    res.json({ admin: { id: admin.id, email: admin.email, full_name: admin.full_name }, token: 'admin-' + admin.id });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

// Company registration
app.post('/api/auth/company/register', (req, res) => {
  try {
    const { name, email, password, industry, website } = req.body || {};
    if (!name || !email || !password) {
      return res.status(400).json({ error: 'Name, email, and password are required' });
    }
    const db = getDb();
    const existing = db.prepare('SELECT id FROM companies WHERE email = ?').get(email);
    if (existing) return res.status(400).json({ error: 'Email already registered' });
    const hash = simpleHash(password);
    const result = db.prepare(
      'INSERT INTO companies (name, email, password_hash, industry, website, is_verified) VALUES (?, ?, ?, ?, ?, 0)'
    ).run(name.trim(), email.trim(), hash, (industry || '').trim() || null, (website || '').trim() || null);
    res.status(201).json({ message: 'Company registered successfully. Pending admin verification.' });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

// Company login
app.post('/api/auth/company/login', (req, res) => {
  try {
    const { email, password } = req.body || {};
    if (!email || !password) return res.status(401).json({ error: 'Invalid email or password' });
    const db = getDb();
    const company = db.prepare('SELECT id, email, name, password_hash, is_verified FROM companies WHERE email = ?').get(email.trim().toLowerCase());

    if (!company || simpleHash(password) !== company.password_hash) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }
    if (!company.is_verified) {
      return res.status(403).json({ error: 'Account pending admin verification' });
    }
    res.json({ company: { id: company.id, email: company.email, name: company.name }, token: 'company-' + company.id });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

// Get student profile
app.get('/api/students/:id', (req, res) => {
  try {
    const db = getDb();
    const student = db.prepare(
      'SELECT s.id, s.roll_number, s.full_name, s.email, s.cgpa, s.department_id, s.graduation_year, d.name AS department_name FROM students s JOIN departments d ON d.id = s.department_id WHERE s.id = ?'
    ).get(req.params.id);
    if (!student) return res.status(404).json({ error: 'Student not found' });
    const skills = db.prepare(
      'SELECT sk.id, sk.name FROM student_skills ss JOIN skills sk ON sk.id = ss.skill_id WHERE ss.student_id = ?'
    ).all(student.id);
    res.json({ ...student, skills });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

app.post('/api/student/complaints', requireAuth, (req, res) => {
  try {
    const db = getDb();
    const { subject, message } = req.body || {};
    if (!subject || !subject.trim() || !message || !message.trim()) {
      return res.status(400).json({ error: 'Subject and message are required' });
    }
    db.prepare('INSERT INTO complaints (user_type, user_id, subject, message) VALUES (?, ?, ?, ?)')
      .run('student', req.user.id, subject.trim(), message.trim());
    res.json({ success: true });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

app.get('/api/student/complaints', requireAuth, (req, res) => {
  try {
    const db = getDb();
    const rows = db.prepare("SELECT id, subject, message, status, created_at FROM complaints WHERE user_type = 'student' AND user_id = ? ORDER BY created_at DESC")
      .all(req.user.id);
    res.json(rows);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

// Get student's job applications
app.get('/api/student/applications', requireAuth, (req, res) => {
  try {
    const db = getDb();
    const rows = db.prepare(`
      SELECT a.id, a.job_role_id, a.status, a.created_at, j.title AS job_title, c.name AS company_name
      FROM job_applications a
      JOIN job_roles j ON j.id = a.job_role_id
      JOIN companies c ON c.id = j.company_id
      WHERE a.student_id = ?
      ORDER BY a.created_at DESC
    `).all(req.user.id);
    res.json(rows);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

// Apply for a job
app.post('/api/jobs/:id/apply', requireAuth, (req, res) => {
  try {
    const db = getDb();
    const jobId = req.params.id;
    const studentId = req.user.id;
    
    // Check if applied already
    const existing = db.prepare('SELECT id FROM job_applications WHERE job_role_id = ? AND student_id = ?').get(jobId, studentId);
    if (existing) {
      return res.status(400).json({ error: 'You have already applied for this role' });
    }
    
    // Validate if job logic exists natively, skip to insert for simplicity
    const result = db.prepare('INSERT INTO job_applications (job_role_id, student_id) VALUES (?, ?)').run(jobId, studentId);
    res.status(201).json({ id: result.lastInsertRowid, status: 'applied' });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

// Company Complaints
app.post('/api/company/complaints', requireCompany, (req, res) => {
  try {
    const db = getDb();
    const { subject, message } = req.body || {};
    if (!subject || !subject.trim() || !message || !message.trim()) {
      return res.status(400).json({ error: 'Subject and message are required' });
    }
    db.prepare('INSERT INTO complaints (user_type, user_id, subject, message) VALUES (?, ?, ?, ?)')
      .run('company', req.company.id, subject.trim(), message.trim());
    res.json({ success: true });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

app.get('/api/company/complaints', requireCompany, (req, res) => {
  try {
    const db = getDb();
    const rows = db.prepare("SELECT id, subject, message, status, created_at FROM complaints WHERE user_type = 'company' AND user_id = ? ORDER BY created_at DESC")
      .all(req.company.id);
    res.json(rows);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

// Get recommendations for a student (match-score based)
app.get('/api/students/:id/recommendations', (req, res) => {
  try {
    const db = getDb();
    const limit = Math.min(parseInt(req.query.limit, 10) || 20, 50);
    let list = getRecommendationsForStudent(db, req.params.id, limit);
    if (list.length === 0) {
      updateRecommendationScoresForStudent(db, req.params.id);
      list = getRecommendationsForStudent(db, req.params.id, limit);
    }
    res.json(list);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

// Recompute match score for one student–job (optional)
app.get('/api/match-score', (req, res) => {
  try {
    const { studentId, jobRoleId } = req.query;
    if (!studentId || !jobRoleId) return res.status(400).json({ error: 'studentId and jobRoleId required' });
    const db = getDb();
    const score = computeMatchScore(db, studentId, jobRoleId);
    res.json({ studentId, jobRoleId, matchScore: score });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

// Get all job roles (for browse)
app.get('/api/jobs', (req, res) => {
  try {
    const db = getDb();
    const rows = db.prepare(`
      SELECT jr.id, jr.title, jr.min_cgpa, jr.description, jr.location, c.name AS company_name, c.industry
      FROM job_roles jr JOIN companies c ON c.id = jr.company_id ORDER BY c.name, jr.title
    `).all();
    res.json(rows);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

// ——— Admin routes (require admin token) ———
app.get('/api/admin/overview', requireAdmin, (req, res) => {
  try {
    const db = getDb();
    const students = db.prepare('SELECT COUNT(*) AS c FROM students').get();
    const companies = db.prepare('SELECT COUNT(*) AS c FROM companies').get();
    const jobs = db.prepare('SELECT COUNT(*) AS c FROM job_roles').get();
    const recentStudents = db.prepare(`
      SELECT s.id, s.roll_number, s.full_name, s.email, s.cgpa, s.created_at, d.name AS department_name
      FROM students s JOIN departments d ON d.id = s.department_id ORDER BY s.created_at DESC LIMIT 10
    `).all();
    res.json({ students: students?.c ?? 0, companies: companies?.c ?? 0, jobs: jobs?.c ?? 0, recentStudents });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

app.get('/api/admin/companies', requireAdmin, (req, res) => {
  try {
    const db = getDb();
    const rows = db.prepare('SELECT id, name, industry, website, email, is_verified FROM companies ORDER BY name').all();
    res.json(rows);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

app.put('/api/admin/companies/:id', requireAdmin, (req, res) => {
  try {
    const db = getDb();
    const { name, industry, website, email } = req.body || {};
    if (!name || !name.trim() || !email || !email.trim()) return res.status(400).json({ error: 'Company name and email are required' });
    const result = db.prepare('UPDATE companies SET name = ?, industry = ?, website = ?, email = ? WHERE id = ?').run(
      name.trim(), (industry || '').trim() || null, (website || '').trim() || null, email.trim(), req.params.id
    );
    if (result.changes === 0) return res.status(404).json({ error: 'Company not found' });
    res.json({ success: true });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

app.put('/api/admin/companies/:id/verify', requireAdmin, (req, res) => {
  try {
    const db = getDb();
    const result = db.prepare('UPDATE companies SET is_verified = 1 WHERE id = ?').run(req.params.id);
    if (result.changes === 0) return res.status(404).json({ error: 'Company not found' });
    res.json({ success: true });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

app.post('/api/admin/companies', requireAdmin, (req, res) => {
  try {
    const { name, industry, website } = req.body || {};
    if (!name || !name.trim()) return res.status(400).json({ error: 'Company name is required' });
    const db = getDb();
    const result = db.prepare('INSERT INTO companies (name, industry, website) VALUES (?, ?, ?)').run(
      name.trim(), (industry || '').trim() || null, (website || '').trim() || null
    );
    res.status(201).json({ id: result.lastInsertRowid, name: name.trim(), industry: industry?.trim() || null, website: website?.trim() || null });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

app.post('/api/admin/skills', requireAdmin, (req, res) => {
  try {
    const { name } = req.body || {};
    if (!name || !name.trim()) return res.status(400).json({ error: 'Skill name is required' });
    const db = getDb();
    try {
      const result = db.prepare('INSERT INTO skills (name) VALUES (?)').run(name.trim());
      res.status(201).json({ id: result.lastInsertRowid, name: name.trim() });
    } catch (err) {
      if (err.message && err.message.includes('UNIQUE')) return res.status(400).json({ error: 'Skill already exists' });
      throw err;
    }
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

// Admin Complaints
app.get('/api/admin/complaints', requireAdmin, (req, res) => {
  try {
    const db = getDb();
    const rows = db.prepare('SELECT id, user_type, user_id, subject, message, status, created_at FROM complaints ORDER BY created_at DESC').all();
    const enriched = rows.map(r => {
      let email = 'Unknown';
      let name = 'Unknown';
      if (r.user_type === 'student') {
        const u = db.prepare('SELECT email, full_name as name FROM students WHERE id = ?').get(r.user_id);
        if (u) { email = u.email; name = u.name; }
      } else {
        const u = db.prepare('SELECT email, name FROM companies WHERE id = ?').get(r.user_id);
        if (u) { email = u.email; name = u.name; }
      }
      return { ...r, email, name };
    });
    res.json(enriched);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

app.put('/api/admin/complaints/:id/resolve', requireAdmin, (req, res) => {
  try {
    const db = getDb();
    const result = db.prepare("UPDATE complaints SET status = 'resolved' WHERE id = ?").run(req.params.id);
    if (result.changes === 0) return res.status(404).json({ error: 'Complaint not found' });
    res.json({ success: true });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

app.get('/api/admin/applications', requireAdmin, (req, res) => {
  try {
    const db = getDb();
    const rows = db.prepare(`
      SELECT a.id, a.status, a.created_at, s.full_name AS student_name, s.email AS student_email, s.cgpa AS student_cgpa, s.roll_number, j.title AS job_title, c.name AS company_name
      FROM job_applications a
      JOIN students s ON s.id = a.student_id
      JOIN job_roles j ON j.id = a.job_role_id
      JOIN companies c ON c.id = j.company_id
      ORDER BY a.created_at DESC
    `).all();
    res.json(rows);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

// ——— Company routes (require company token) ———
app.post('/api/company/jobs', requireCompany, (req, res) => {
  try {
    const company_id = req.company.id;
    const { title, min_cgpa, preferred_department_ids, description, location, skill_ids } = req.body || {};
    if (!title || !title.trim() || min_cgpa == null) {
      return res.status(400).json({ error: 'title and min_cgpa are required' });
    }
    const cgpaNum = parseFloat(min_cgpa);
    if (isNaN(cgpaNum) || cgpaNum < 0 || cgpaNum > 10) return res.status(400).json({ error: 'min_cgpa must be between 0 and 10' });
    const db = getDb();
    const deptIds = preferred_department_ids == null ? null : (Array.isArray(preferred_department_ids) ? preferred_department_ids.join(',') : String(preferred_department_ids));
    const result = db.prepare(
      'INSERT INTO job_roles (company_id, title, min_cgpa, preferred_department_ids, description, location) VALUES (?, ?, ?, ?, ?, ?)'
    ).run(company_id, title.trim(), cgpaNum, deptIds || null, (description || '').trim() || null, (location || '').trim() || null);
    const jobRoleId = result.lastInsertRowid;
    const skillIds = Array.isArray(skill_ids) ? skill_ids.filter(Boolean).map(Number) : [];
    const jsIns = db.prepare('INSERT OR IGNORE INTO job_skills (job_role_id, skill_id, is_required) VALUES (?, ?, 1)');
    for (const sid of skillIds) {
      if (sid) jsIns.run(jobRoleId, sid);
    }

    // Once a job is created, update all student recommendation scores
    import('./services/matchScore.js').then(({ updateRecommendationScoresForAllStudents }) => {
      updateRecommendationScoresForAllStudents(db);
    }).catch(console.error);

    res.status(201).json({ id: jobRoleId, title: title.trim(), company_id: company_id, min_cgpa: cgpaNum });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

app.get('/api/company/jobs', requireCompany, (req, res) => {
  try {
    const db = getDb();
    const rows = db.prepare('SELECT id, title, min_cgpa, description, location, created_at FROM job_roles WHERE company_id = ? ORDER BY created_at DESC').all(req.company.id);
    res.json(rows);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

app.get('/api/company/applications', requireCompany, (req, res) => {
  try {
    const db = getDb();
    const rows = db.prepare(`
      SELECT a.id, a.status, a.created_at, s.full_name AS student_name, s.email AS student_email, s.cgpa AS student_cgpa, s.roll_number, j.title AS job_title
      FROM job_applications a
      JOIN students s ON s.id = a.student_id
      JOIN job_roles j ON j.id = a.job_role_id
      WHERE j.company_id = ?
      ORDER BY a.created_at DESC
    `).all(req.company.id);
    res.json(rows);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

app.put('/api/company/applications/:id/status', requireCompany, (req, res) => {
  try {
    const { status } = req.body || {};
    if (!['reviewing', 'shortlisted', 'rejected', 'hired'].includes(status)) {
      return res.status(400).json({ error: 'Invalid status' });
    }
    const db = getDb();
    // Validate that the application belongs to a job owned by this company
    const appInfo = db.prepare(`
      SELECT a.id FROM job_applications a 
      JOIN job_roles j ON j.id = a.job_role_id 
      WHERE a.id = ? AND j.company_id = ?
    `).get(req.params.id, req.company.id);

    if (!appInfo) return res.status(404).json({ error: 'Application not found or unauthorized' });

    db.prepare('UPDATE job_applications SET status = ? WHERE id = ?').run(status, req.params.id);
    res.json({ success: true });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

app.get('/api/admin/students', requireAdmin, (req, res) => {
  try {
    const db = getDb();
    const rows = db.prepare(`
      SELECT s.id, s.roll_number, s.full_name, s.email, s.cgpa, s.graduation_year, s.created_at, s.department_id, d.name AS department_name
      FROM students s JOIN departments d ON d.id = s.department_id ORDER BY s.created_at DESC
    `).all();
    res.json(rows);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

app.put('/api/admin/students/:id', requireAdmin, (req, res) => {
  try {
    const db = getDb();
    const { full_name, cgpa, graduation_year, email, roll_number, department_id } = req.body || {};
    if (!full_name || !full_name.trim() || cgpa == null || !email || !roll_number) {
      return res.status(400).json({ error: 'Name, email, roll number, and CGPA are required' });
    }
    const result = db.prepare('UPDATE students SET full_name = ?, cgpa = ?, graduation_year = ?, email = ?, roll_number = ?, department_id = ? WHERE id = ?').run(
      full_name.trim(), parseFloat(cgpa), graduation_year ? parseInt(graduation_year) : null, email.trim(), roll_number.trim(), department_id || null, req.params.id
    );

    // Update matching scores since CGPA changed
    import('./services/matchScore.js').then(({ updateRecommendationScoresForStudent }) => {
      updateRecommendationScoresForStudent(db, req.params.id);
    }).catch(console.error);

    if (result.changes === 0) return res.status(404).json({ error: 'Student not found' });
    res.json({ success: true });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', service: 'placement-recommendation-api' });
});

// Serve frontend build (for public HTTPS tunnel / production)
if (fs.existsSync(PUBLIC_DIR)) {
  app.use(express.static(PUBLIC_DIR));
  app.get('*', (req, res, next) => {
    if (req.path.startsWith('/api')) return next();
    res.sendFile(path.join(PUBLIC_DIR, 'index.html'));
  });
}

function onListen(useHttps) {
  return () => {
    const protocol = useHttps ? 'https' : 'http';
    console.log(`Placement Recommendation API running at ${protocol}://localhost:${PORT}`);
    if (fs.existsSync(PUBLIC_DIR)) console.log('Serving frontend from', PUBLIC_DIR);
  };
}

const useHttps = process.env.HTTPS === '1';
if (useHttps) {
  import('https').then((https) =>
    import('selfsigned').then((selfsigned) => {
      const attrs = [{ name: 'commonName', value: 'localhost' }];
      const cert = selfsigned.default.generate(attrs, { days: 365 });
      https.default.createServer({ key: cert.private, cert: cert.cert }, app).listen(PORT, onListen(true));
    })
  ).catch(() => {
    console.warn('HTTPS requested but selfsigned not installed. Run: npm install selfsigned');
    app.listen(PORT, onListen(false));
  });
} else {
  app.listen(PORT, onListen(false));
}
