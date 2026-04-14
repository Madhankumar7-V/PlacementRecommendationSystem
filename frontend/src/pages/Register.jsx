import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';

const API_BASE = '/api';

const inputStyle = {
  width: '100%',
  padding: '0.75rem 1rem',
  borderRadius: 'var(--radius-sm)',
  border: '1px solid var(--border)',
  background: 'var(--bg)',
  color: 'var(--text)',
  fontSize: '1rem',
  outline: 'none',
};

export default function Register({ onLogin }) {
  const navigate = useNavigate();
  const [departments, setDepartments] = useState([]);
  const [skills, setSkills] = useState([]);
  const [form, setForm] = useState({
    email: '',
    password: '',
    confirmPassword: '',
    full_name: '',
    roll_number: '',
    cgpa: '',
    department_id: '',
    graduation_year: '',
    skill_ids: [],
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetch(`${API_BASE}/departments`).then((r) => r.json()).then(setDepartments).catch(() => {});
    fetch(`${API_BASE}/skills`).then((r) => r.json()).then(setSkills).catch(() => {});
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((f) => ({ ...f, [name]: value }));
  };

  const toggleSkill = (id) => {
    setForm((f) => ({
      ...f,
      skill_ids: f.skill_ids.includes(id) ? f.skill_ids.filter((s) => s !== id) : [...f.skill_ids, id],
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (form.password !== form.confirmPassword) {
      setError('Passwords do not match.');
      return;
    }
    if (form.password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }
    const cgpaNum = parseFloat(form.cgpa);
    if (isNaN(cgpaNum) || cgpaNum < 0 || cgpaNum > 10) {
      setError('CGPA must be between 0 and 10.');
      return;
    }
    if (!form.department_id) {
      setError('Please select a department.');
      return;
    }
    setLoading(true);
    try {
      const res = await fetch(`${API_BASE}/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: form.email.trim(),
          password: form.password,
          full_name: form.full_name.trim(),
          roll_number: form.roll_number.trim(),
          cgpa: cgpaNum,
          department_id: Number(form.department_id),
          graduation_year: form.graduation_year ? Number(form.graduation_year) : null,
          skill_ids: form.skill_ids,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.error || 'Registration failed.');
        return;
      }
      onLogin(data);
      navigate('/dashboard', { replace: true });
    } catch (err) {
      setError('Unable to connect. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-card register-card">
        <div className="auth-header">
          <h1>Create your account</h1>
          <p>Register as a student to get placement recommendations</p>
        </div>
        <form onSubmit={handleSubmit} className="auth-form register-form">
          <div className="form-row">
            <div className="form-group">
              <label>Full name</label>
              <input
                type="text"
                name="full_name"
                value={form.full_name}
                onChange={handleChange}
                required
                placeholder="Your full name"
                style={inputStyle}
              />
            </div>
            <div className="form-group">
              <label>Roll number</label>
              <input
                type="text"
                name="roll_number"
                value={form.roll_number}
                onChange={handleChange}
                required
                placeholder="e.g. CS001"
                style={inputStyle}
              />
            </div>
          </div>
          <div className="form-group">
            <label>Email address</label>
            <input
              type="email"
              name="email"
              value={form.email}
              onChange={handleChange}
              required
              placeholder="you@college.edu"
              style={inputStyle}
            />
          </div>
          <div className="form-row">
            <div className="form-group">
              <label>Password</label>
              <input
                type="password"
                name="password"
                value={form.password}
                onChange={handleChange}
                required
                minLength={6}
                placeholder="Min 6 characters"
                style={inputStyle}
              />
            </div>
            <div className="form-group">
              <label>Confirm password</label>
              <input
                type="password"
                name="confirmPassword"
                value={form.confirmPassword}
                onChange={handleChange}
                required
                placeholder="Repeat password"
                style={inputStyle}
              />
            </div>
          </div>
          <div className="form-row">
            <div className="form-group">
              <label>Department</label>
              <select
                name="department_id"
                value={form.department_id}
                onChange={handleChange}
                required
                style={inputStyle}
              >
                <option value="">Select department</option>
                {departments.map((d) => (
                  <option key={d.id} value={d.id}>{d.name}</option>
                ))}
              </select>
            </div>
            <div className="form-group">
              <label>CGPA (0–10)</label>
              <input
                type="number"
                name="cgpa"
                value={form.cgpa}
                onChange={handleChange}
                required
                min={0}
                max={10}
                step={0.01}
                placeholder="e.g. 8.5"
                style={inputStyle}
              />
            </div>
          </div>
          <div className="form-group">
            <label>Graduation year (optional)</label>
            <input
              type="number"
              name="graduation_year"
              value={form.graduation_year}
              onChange={handleChange}
              placeholder="e.g. 2025"
              style={inputStyle}
              min={2020}
              max={2030}
            />
          </div>
          <div className="form-group">
            <label>Skills (select all that apply)</label>
            <div className="skills-chips">
              {skills.map((s) => (
                <button
                  key={s.id}
                  type="button"
                  className={`skill-chip ${form.skill_ids.includes(s.id) ? 'active' : ''}`}
                  onClick={() => toggleSkill(s.id)}
                >
                  {s.name}
                </button>
              ))}
            </div>
          </div>
          {error && <p className="auth-error">{error}</p>}
          <button type="submit" className="btn btn-primary auth-submit" disabled={loading}>
            {loading ? 'Creating account…' : 'Create account'}
          </button>
        </form>
        <p className="auth-footer">
          Already have an account? <Link to="/login">Sign in</Link>
        </p>
      </div>
      <Link to="/" className="auth-back">← Back to home</Link>
    </div>
  );
}
