import { initDatabase } from '../db/database.js';
import { simpleHash } from '../utils/auth.js';
import path from 'path';
import fs from 'fs';

const __dirname = path.dirname(new URL(import.meta.url).pathname);
const db = initDatabase();

// Seed data
const departments = [
  { name: 'Computer Science and Engineering' },
  { name: 'Information Technology' },
  { name: 'Electronics and Communication' },
  { name: 'Mechanical Engineering' },
  { name: 'Electrical Engineering' },
];

const depIns = db.prepare('INSERT INTO departments (name) VALUES (?)');
departments.forEach(d => depIns.run(d.name));

const skillsList = [
  'Python', 'Java', 'JavaScript', 'SQL', 'Data Structures', 'Algorithms',
  'Machine Learning', 'React', 'Node.js', 'Communication', 'Problem Solving',
  'DBMS', 'OS', 'Networking', 'AWS', 'Git',
];
const skillIns = db.prepare('INSERT OR IGNORE INTO skills (name) VALUES (?)');
skillsList.forEach(s => skillIns.run(s));

const companiesList = [
  { name: 'TechCorp Solutions', email: 'hr@techcorp.example.com', password: 'password123', industry: 'Software', website: 'https://techcorp.example.com', is_verified: 1 },
  { name: 'DataDrive Inc', email: 'hr@datadrive.example.com', password: 'password123', industry: 'Data & Analytics', website: 'https://datadrive.example.com', is_verified: 1 },
  { name: 'CloudNine Systems', email: 'hr@cloudnine.example.com', password: 'password123', industry: 'Cloud', website: 'https://cloudnine.example.com', is_verified: 1 },
  { name: 'FinServe Ltd', email: 'hr@finserve.example.com', password: 'password123', industry: 'Finance', website: 'https://finserve.example.com', is_verified: 1 },
  { name: 'ProductLabs', email: 'hr@productlabs.example.com', password: 'password123', industry: 'Product', website: 'https://productlabs.example.com', is_verified: 0 },
];
const compIns = db.prepare('INSERT INTO companies (name, email, password_hash, industry, website, is_verified) VALUES (?, ?, ?, ?, ?, ?)');
companiesList.forEach(c => compIns.run(c.name, c.email, simpleHash(c.password), c.industry, c.website, c.is_verified));

const studentsList = [
  { roll_number: 'CS001', full_name: 'Alice Kumar', email: 'alice@college.edu', password: 'alice123', cgpa: 9.2, department_id: 1, year: 2025 },
  { roll_number: 'CS002', full_name: 'Bob Singh', email: 'bob@college.edu', password: 'bob123', cgpa: 8.5, department_id: 1, year: 2025 },
  { roll_number: 'IT001', full_name: 'Carol Reddy', email: 'carol@college.edu', password: 'carol123', cgpa: 8.8, department_id: 2, year: 2025 },
];
const studIns = db.prepare(
  'INSERT INTO students (roll_number, full_name, email, password_hash, cgpa, department_id, graduation_year) VALUES (?, ?, ?, ?, ?, ?, ?)'
);
studentsList.forEach(s => studIns.run(s.roll_number, s.full_name, s.email, simpleHash(s.password), s.cgpa, s.department_id, s.year));

// Student skills (student_id, skill_id) - use skill names to get ids
const skillIds = {};
db.prepare('SELECT id, name FROM skills').all().forEach(r => { skillIds[r.name] = r.id; });
const studentSkillsData = [
  [1, ['Python', 'Java', 'SQL', 'Data Structures', 'Algorithms', 'Machine Learning', 'Communication']],
  [2, ['JavaScript', 'React', 'Node.js', 'SQL', 'Problem Solving']],
  [3, ['Python', 'Machine Learning', 'SQL', 'AWS', 'Communication']],
];
const ssIns = db.prepare('INSERT OR IGNORE INTO student_skills (student_id, skill_id, proficiency_level) VALUES (?, ?, ?)');
studentSkillsData.forEach(([sid, names]) => {
  names.forEach(n => {
    if (skillIds[n]) ssIns.run(sid, skillIds[n], 'intermediate');
  });
});

// Job roles
const jobRolesList = [
  { company_id: 1, title: 'Software Development Engineer', min_cgpa: 8.0, dept_ids: '1,2', description: 'Full-time SDE role.', location: 'Bangalore' },
  { company_id: 1, title: 'ML Engineer', min_cgpa: 8.5, dept_ids: '1,2', description: 'Machine learning and data science.', location: 'Hyderabad' },
  { company_id: 2, title: 'Data Analyst', min_cgpa: 7.5, dept_ids: null, description: 'Analytics and reporting.', location: 'Mumbai' },
  { company_id: 3, title: 'Cloud Engineer', min_cgpa: 8.0, dept_ids: '1,2', description: 'Cloud infrastructure.', location: 'Remote' },
  { company_id: 4, title: 'Backend Developer', min_cgpa: 7.8, dept_ids: '1,2', description: 'APIs and services.', location: 'Chennai' },
  { company_id: 5, title: 'Product Engineer', min_cgpa: 8.2, dept_ids: null, description: 'Product and engineering.', location: 'Bangalore' },
];
const jrIns = db.prepare(
  'INSERT INTO job_roles (company_id, title, min_cgpa, preferred_department_ids, description, location) VALUES (?, ?, ?, ?, ?, ?)'
);
jobRolesList.forEach(j => jrIns.run(j.company_id, j.title, j.min_cgpa, j.dept_ids, j.description, j.location));

// Job skills
const jobSkillsData = [
  [1, ['Python', 'Java', 'Data Structures', 'Algorithms', 'SQL']],
  [2, ['Python', 'Machine Learning', 'SQL', 'Algorithms']],
  [3, ['SQL', 'Python', 'Communication']],
  [4, ['AWS', 'Python', 'Networking', 'OS']],
  [5, ['Java', 'JavaScript', 'Node.js', 'SQL']],
  [6, ['JavaScript', 'React', 'Problem Solving', 'Communication']],
];
const jsIns = db.prepare('INSERT OR IGNORE INTO job_skills (job_role_id, skill_id, is_required) VALUES (?, ?, 1)');
jobSkillsData.forEach(([jobId, names]) => {
  names.forEach(n => {
    if (skillIds[n]) jsIns.run(jobId, skillIds[n]);
  });
});

// Compute recommendation scores for all students
import { updateRecommendationScoresForStudent } from '../services/matchScore.js';
[1, 2, 3].forEach(sid => updateRecommendationScoresForStudent(db, sid));

// Default admin (email: admin@placement.edu, password: admin123) - same hash as utils/auth.js
db.prepare('INSERT OR IGNORE INTO admins (email, password_hash, full_name) VALUES (?, ?, ?)').run(
  'admin@placement.edu',
  simpleHash('admin123'),
  'Platform Admin'
);

db.close();
console.log('Database initialized and seeded successfully.');
