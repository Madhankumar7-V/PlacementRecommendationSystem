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

export default function CompanyLogin({ onLogin }) {
    const navigate = useNavigate();
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);
        try {
            const res = await fetch(`${API_BASE}/auth/company/login`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email, password }),
            });
            const data = await res.json().catch(() => ({}));
            if (!res.ok) {
                if (res.status === 502 || res.status === 504) {
                    setError('Backend server is unreachable. Please ensure it is running.');
                } else {
                    setError(data.error || 'Invalid email or password.');
                }
                return;
            }
            onLogin(data);
            navigate('/company', { replace: true });
        } catch (err) {
            setError('Backend server is offline or unreachable. Please start the backend.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="auth-page">
            <div className="auth-card">
                <div className="auth-header">
                    <h1>Employer sign in</h1>
                    <p>Sign in to manage job roles and requirements</p>
                </div>
                <form onSubmit={handleSubmit} className="auth-form">
                    <label>Work Email</label>
                    <input
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        required
                        placeholder="hr@company.com"
                        style={inputStyle}
                        autoComplete="email"
                    />
                    <label>Password</label>
                    <input
                        type="password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        required
                        placeholder="••••••••"
                        style={inputStyle}
                        autoComplete="current-password"
                    />
                    {error && <p className="auth-error">{error}</p>}
                    <button type="submit" className="btn btn-primary auth-submit" disabled={loading}>
                        {loading ? 'Signing in…' : 'Sign in'}
                    </button>
                </form>
                <p className="auth-footer">
                    Don't have an employer account? <Link to="/company/register">Register company</Link>
                </p>
            </div>
            <Link to="/" className="auth-back">← Back to home</Link>
        </div>
    );
}
