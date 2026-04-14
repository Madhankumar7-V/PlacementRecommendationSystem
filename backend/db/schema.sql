-- AI-Driven Placement Recommendation Platform - Database Schema
-- Includes: PKs, FKs, IS-A (specialization), composite attributes, multivalued, derived

-- Departments (normalized)
CREATE TABLE IF NOT EXISTS departments (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL UNIQUE,
  created_at TEXT DEFAULT (datetime('now'))
);

-- Specialization: Core branches (IS-A relationship - sub-entity of department)
CREATE TABLE IF NOT EXISTS specializations (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  department_id INTEGER NOT NULL,
  name TEXT NOT NULL,
  FOREIGN KEY (department_id) REFERENCES departments(id) ON DELETE CASCADE,
  UNIQUE(department_id, name)
);

-- Companies (With Auth and Approval)
CREATE TABLE IF NOT EXISTS companies (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  industry TEXT,
  website TEXT,
  is_verified INTEGER DEFAULT 0,
  created_at TEXT DEFAULT (datetime('now'))
);

-- Skills (multivalued - students and jobs have many skills)
CREATE TABLE IF NOT EXISTS skills (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL UNIQUE
);

-- Students (composite: (roll_number, department_id) for uniqueness)
CREATE TABLE IF NOT EXISTS students (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  roll_number TEXT NOT NULL,
  full_name TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  cgpa REAL NOT NULL CHECK (cgpa >= 0 AND cgpa <= 10),
  department_id INTEGER NOT NULL,
  graduation_year INTEGER,
  created_at TEXT DEFAULT (datetime('now')),
  FOREIGN KEY (department_id) REFERENCES departments(id),
  UNIQUE(roll_number, department_id)
);

-- Student-Skills (multivalued attribute: many skills per student)
CREATE TABLE IF NOT EXISTS student_skills (
  student_id INTEGER NOT NULL,
  skill_id INTEGER NOT NULL,
  proficiency_level TEXT CHECK (proficiency_level IN ('beginner', 'intermediate', 'advanced')),
  PRIMARY KEY (student_id, skill_id),
  FOREIGN KEY (student_id) REFERENCES students(id) ON DELETE CASCADE,
  FOREIGN KEY (skill_id) REFERENCES skills(id) ON DELETE CASCADE
);

-- Job roles (per company)
CREATE TABLE IF NOT EXISTS job_roles (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  company_id INTEGER NOT NULL,
  title TEXT NOT NULL,
  min_cgpa REAL NOT NULL CHECK (min_cgpa >= 0 AND min_cgpa <= 10),
  preferred_department_ids TEXT,
  description TEXT,
  location TEXT,
  created_at TEXT DEFAULT (datetime('now')),
  FOREIGN KEY (company_id) REFERENCES companies(id) ON DELETE CASCADE
);

-- Job-Skills (multivalued: required skills per job)
CREATE TABLE IF NOT EXISTS job_skills (
  job_role_id INTEGER NOT NULL,
  skill_id INTEGER NOT NULL,
  is_required INTEGER DEFAULT 1,
  PRIMARY KEY (job_role_id, skill_id),
  FOREIGN KEY (job_role_id) REFERENCES job_roles(id) ON DELETE CASCADE,
  FOREIGN KEY (skill_id) REFERENCES skills(id) ON DELETE CASCADE
);

-- Derived: Match scores (stored for quick access; can be recomputed)
CREATE TABLE IF NOT EXISTS recommendation_scores (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  student_id INTEGER NOT NULL,
  job_role_id INTEGER NOT NULL,
  match_score REAL NOT NULL,
  computed_at TEXT DEFAULT (datetime('now')),
  FOREIGN KEY (student_id) REFERENCES students(id) ON DELETE CASCADE,
  FOREIGN KEY (job_role_id) REFERENCES job_roles(id) ON DELETE CASCADE,
  UNIQUE(student_id, job_role_id)
);

CREATE INDEX IF NOT EXISTS idx_student_skills_student ON student_skills(student_id);
CREATE INDEX IF NOT EXISTS idx_job_skills_job ON job_skills(job_role_id);
CREATE INDEX IF NOT EXISTS idx_recommendation_student ON recommendation_scores(student_id);
CREATE INDEX IF NOT EXISTS idx_recommendation_score ON recommendation_scores(match_score DESC);

-- Admins (for platform management)
CREATE TABLE IF NOT EXISTS admins (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  email TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  full_name TEXT NOT NULL,
  created_at TEXT DEFAULT (datetime('now'))
);

-- Support / Complaints System
CREATE TABLE IF NOT EXISTS complaints (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_type TEXT NOT NULL CHECK (user_type IN ('student', 'company')),
  user_id INTEGER NOT NULL,
  subject TEXT NOT NULL,
  message TEXT NOT NULL,
  status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'resolved')),
  created_at TEXT DEFAULT (datetime('now'))
);

-- ==========================================
-- ACADEMIC CONCEPTS IMPLEMENTATION SECTION
-- ==========================================

-- 1. DDL Commands: CREATE TABLE statements above (e.g., CREATE TABLE departments)
--    ALTER TABLE and DROP TABLE are other DDLs (e.g., DROP TABLE IF EXISTS students;)

-- 2. DQL Commands (SELECT), Joins, Aggregate Functions, Subqueries
CREATE VIEW IF NOT EXISTS v_department_stats AS
SELECT 
  d.name AS department_name,
  COUNT(s.id) AS total_students,
  (SELECT MAX(cgpa) FROM students WHERE department_id = d.id) AS highest_cgpa
FROM departments d
LEFT JOIN students s ON d.id = s.department_id
GROUP BY d.id, d.name;

-- 3. Set Operations
CREATE VIEW IF NOT EXISTS v_all_users AS
SELECT email, 'student' AS role FROM students
UNION
SELECT email, 'company' AS role FROM companies;

-- 4. Triggers & Exception Handling
CREATE TRIGGER IF NOT EXISTS trg_student_cgpa_update
AFTER UPDATE OF cgpa ON students
FOR EACH ROW
WHEN NEW.cgpa != OLD.cgpa
BEGIN
  -- Recompute or invalidate recommendation scores
  DELETE FROM recommendation_scores WHERE student_id = NEW.id;
END;

CREATE TRIGGER IF NOT EXISTS trg_student_cgpa_validity
BEFORE UPDATE OF cgpa ON students
FOR EACH ROW
WHEN NEW.cgpa < 0 OR NEW.cgpa > 10
BEGIN
  -- Exception Handling via RAISE(ABORT)
  SELECT RAISE(ABORT, 'Custom Exception: CGPA must be between 0 and 10');
END;

-- ==========================================
-- 5. Concurrency Control
-- ==========================================
-- PRAGMA statements execute at connection level to ensure concurrent operations
PRAGMA journal_mode = WAL;
PRAGMA synchronous = NORMAL;

-- ==========================================
-- 6. DML, TCL, and Transaction Control
-- ==========================================
-- Executing seed operations inside a transaction (TCL and DML)
BEGIN TRANSACTION;

-- DML: INSERT
INSERT OR IGNORE INTO departments (id, name) VALUES (1, 'Computer Science');
INSERT OR IGNORE INTO departments (id, name) VALUES (2, 'Information Technology');

-- DML: UPDATE
UPDATE departments SET name = 'CS' WHERE id = 1;

-- DML: DELETE
DELETE FROM departments WHERE id = 2;

-- TCL: COMMIT to permanently save transaction
COMMIT;

/*
=========================================================
      ABSTRACT DATABASE CONCEPTS (NON-EXECUTABLE)
=========================================================
The following concepts are architectural and theoretical,
thus they cannot exist as executable SQL statements but their
conditions are met in the application:

1. ER Diagram (Entity-Relationship)
   [Department] 1----* [Student]
   [Company] 1----* [Job Role] *----* [Skill]
   [Student] *----* [Skill]

2. Relational Algebra
   Selection and Projection on constraints: π(full_name)(σ(cgpa>8.0)(Students))

3. Database Connectivity
   This is handled in the Node.js backend using `better-sqlite3`.

4. DCL Commands
   SQLite uses file permissions rather than user roles requiring GRANT/REVOKE commands natively.

5. Normalization 
   - 1NF: Atomic values via correct primitive types.
   - 2NF: No partial dependency on primary keys.
   - 3NF: No transitive dependency on non-keys.
   - 4NF: Multivalued attributes split into mapping tables (student_skills).
   - 5NF: Fully decomposed mapping schemas (Job-Skills).
*/