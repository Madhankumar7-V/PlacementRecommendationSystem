import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';

const API_BASE = '/api';

const inputStyle = {
  width: '100%',
  padding: '0.875rem 1rem',
  borderRadius: 'var(--radius-sm)',
  border: '1px solid var(--border)',
  background: 'var(--bg)',
  color: 'var(--text)',
  fontSize: '1rem',
  outline: 'none',
};
const inputFocus = { borderColor: 'var(--accent)', boxShadow: '0 0 0 2px var(--accent-muted)' };

export default function Login({ onLogin }) {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [focus, setFocus] = useState({ email: false, password: false });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await fetch(`${API_BASE}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.error || 'Invalid email or password.');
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
      <div className="auth-card">
        <div className="auth-header">
          <h1>Student sign in</h1>
          <p>Sign in to view your placement recommendations</p>
        </div>
        <form onSubmit={handleSubmit} className="auth-form">
          <label>Email address</label>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            onFocus={() => setFocus((f) => ({ ...f, email: true }))}
            onBlur={() => setFocus((f) => ({ ...f, email: false }))}
            required
            placeholder="you@college.edu"
            style={{ ...inputStyle, ...(focus.email ? inputFocus : {}) }}
            autoComplete="email"
          />
          <label>Password</label>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            onFocus={() => setFocus((f) => ({ ...f, password: true }))}
            onBlur={() => setFocus((f) => ({ ...f, password: false }))}
            required
            placeholder="••••••••"
            style={{ ...inputStyle, ...(focus.password ? inputFocus : {}) }}
            autoComplete="current-password"
          />
          {error && <p className="auth-error">{error}</p>}
          <button type="submit" className="btn btn-primary auth-submit" disabled={loading}>
            {loading ? 'Signing in…' : 'Sign in'}
          </button>
        </form>
        <p className="auth-footer">
          New here? <Link to="/register">Create your account</Link>
        </p>
        <div className="auth-divider" />
        <Link to="/admin/login" className="auth-admin-link">Admin login</Link>
      </div>
      <Link to="/" className="auth-back">← Back to home</Link>
    </div>
  );
}
