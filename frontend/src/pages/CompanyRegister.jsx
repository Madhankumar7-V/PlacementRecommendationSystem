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
    marginBottom: '1rem'
};

export default function CompanyRegister() {
    const navigate = useNavigate();
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        password: '',
        industry: '',
        website: ''
    });
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setSuccess('');
        setLoading(true);
        try {
            const res = await fetch(`${API_BASE}/auth/company/register`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(formData),
            });
            const data = await res.json().catch(() => ({}));
            if (!res.ok) {
                if (res.status === 502 || res.status === 504) {
                    setError('Backend server is unreachable. Please ensure it is running.');
                } else {
                    setError(data.error || 'Registration failed.');
                }
                return;
            }
            setSuccess('Registration successful! Please wait for an Admin to verify your account before logging in.');
            setTimeout(() => navigate('/company/login'), 4000);
        } catch (err) {
            setError('Backend server is offline or unreachable. Please start the backend.');
        } finally {
            setLoading(false);
        }
    };

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    return (
        <div className="auth-page">
            <div className="auth-card" style={{ maxWidth: 500 }}>
                <div className="auth-header">
                    <h1>Register Company</h1>
                    <p>Join our platform to recruit top student talent</p>
                </div>

                {success && (
                    <div style={{ padding: '1rem', background: 'rgba(16, 185, 129, 0.1)', color: 'var(--success)', borderRadius: 'var(--radius)', marginBottom: '1.5rem', textAlign: 'center' }}>
                        {success}
                    </div>
                )}

                <form onSubmit={handleSubmit} className="auth-form" style={{ display: success ? 'none' : 'block' }}>
                    <label>Company Name *</label>
                    <input type="text" name="name" value={formData.name} onChange={handleChange} required placeholder="TechCorp Solutions" style={inputStyle} />

                    <label>Work Email *</label>
                    <input type="email" name="email" value={formData.email} onChange={handleChange} required placeholder="hr@company.com" style={inputStyle} />

                    <label>Password *</label>
                    <input type="password" name="password" value={formData.password} onChange={handleChange} required placeholder="••••••••" style={inputStyle} />

                    <label>Industry</label>
                    <input type="text" name="industry" value={formData.industry} onChange={handleChange} placeholder="Software Engineering" style={inputStyle} />

                    <label>Website URL</label>
                    <input type="url" name="website" value={formData.website} onChange={handleChange} placeholder="https://..." style={{ ...inputStyle, marginBottom: 0 }} />

                    {error && <p className="auth-error">{error}</p>}
                    <button type="submit" className="btn btn-primary auth-submit" disabled={loading} style={{ marginTop: '1.5rem' }}>
                        {loading ? 'Creating Account…' : 'Register'}
                    </button>
                </form>

                {!success && (
                    <p className="auth-footer">
                        Already have an account? <Link to="/company/login">Sign in</Link>
                    </p>
                )}
            </div>
            <Link to="/" className="auth-back">← Back to home</Link>
        </div>
    );
}
