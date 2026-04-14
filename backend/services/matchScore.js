/**
 * Match score calculation: compares student eligibility with job requirements.
 * Score components: CGPA eligibility, department fit, skill overlap (weighted).
 */

export function computeMatchScore(db, studentId, jobRoleId) {
  const student = db.prepare(
    'SELECT id, cgpa, department_id FROM students WHERE id = ?'
  ).get(studentId);
  if (!student) return null;

  const job = db.prepare(
    'SELECT id, min_cgpa, preferred_department_ids FROM job_roles WHERE id = ?'
  ).get(jobRoleId);
  if (!job) return null;

  let score = 0;
  const weights = { cgpa: 0.35, department: 0.25, skills: 0.4 };

  // 1. CGPA component (0–1): how much above min_cgpa
  const cgpaDiff = student.cgpa - job.min_cgpa;
  const cgpaScore = student.cgpa >= job.min_cgpa
    ? Math.min(1, 0.5 + (cgpaDiff / 2))
    : 0;
  score += weights.cgpa * cgpaScore;

  // 2. Department fit (0–1): preferred departments or any
  let deptScore = 1;
  if (job.preferred_department_ids) {
    const preferred = job.preferred_department_ids.split(',').map(Number);
    deptScore = preferred.includes(student.department_id) ? 1 : 0.5;
  }
  score += weights.department * deptScore;

  // 3. Skill overlap (0–1): required skills matched, bonus for extra
  const jobSkillIds = db.prepare(
    'SELECT skill_id FROM job_skills WHERE job_role_id = ?'
  ).all(jobRoleId).map(r => r.skill_id);
  const studentSkillIds = db.prepare(
    'SELECT skill_id FROM student_skills WHERE student_id = ?'
  ).all(studentId).map(r => r.skill_id);

  const requiredMatch = jobSkillIds.filter(sid => studentSkillIds.includes(sid)).length;
  const totalRequired = jobSkillIds.length || 1;
  const skillMatchRatio = requiredMatch / totalRequired;
  const extraSkills = studentSkillIds.filter(sid => !jobSkillIds.includes(sid)).length;
  const bonus = Math.min(0.2, extraSkills * 0.05);
  const skillScore = Math.min(1, skillMatchRatio + bonus);
  score += weights.skills * skillScore;

  return Math.round(score * 100) / 100;
}

export function updateRecommendationScoresForStudent(db, studentId) {
  const jobIds = db.prepare('SELECT id FROM job_roles').all().map(r => r.id);
  const insert = db.prepare(
    'INSERT OR REPLACE INTO recommendation_scores (student_id, job_role_id, match_score, computed_at) VALUES (?, ?, ?, datetime(\'now\'))'
  );
  const transaction = db.transaction((sid, jids) => {
    for (const jid of jids) {
      const score = computeMatchScore(db, sid, jid);
      if (score !== null && score > 0) insert.run(sid, jid, score);
    }
  });
  transaction(studentId, jobIds);
}

export function getRecommendationsForStudent(db, studentId, limit = 20) {
  const rows = db.prepare(`
    SELECT rs.job_role_id, rs.match_score,
           jr.title, jr.min_cgpa, jr.description, jr.location,
           c.name AS company_name, c.industry
    FROM recommendation_scores rs
    JOIN job_roles jr ON jr.id = rs.job_role_id
    JOIN companies c ON c.id = jr.company_id
    WHERE rs.student_id = ?
    ORDER BY rs.match_score DESC
    LIMIT ?
  `).all(studentId, limit);
  return rows;
}

export function updateRecommendationScoresForAllStudents(db) {
  const students = db.prepare('SELECT id FROM students').all();
  for (const stu of students) {
    updateRecommendationScoresForStudent(db, stu.id);
  }
}
