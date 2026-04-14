import { useState, useEffect } from 'react';
import { useOutletContext, useNavigate } from 'react-router-dom';

const API_BASE = '/api';

export default function CompanyAddJob() {
    const { getAuthHeader } = useOutletContext();
    const navigate = useNavigate();
    const [departments, setDepartments] = useState([]);
    const [skills, setSkills] = useState([]);
    const [form, setForm] = useState({
        title: '',
        min_cgpa: '',
        preferred_department_ids: [],
        description: '',
        location: '',
        skill_ids: [],
    });
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');

    useEffect(() => {
        fetch(`${API_BASE}/departments`).then((r) => r.json()).then(setDepartments).catch(() => { });
        fetch(`${API_BASE}/skills`).then((r) => r.json()).then(setSkills).catch(() => { });
    }, []);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setForm((f) => ({ ...f, [name]: value }));
    };

    const toggleDept = (id) => {
        setForm((f) => ({
            ...f,
            preferred_department_ids: f.preferred_department_ids.includes(id)
                ? f.preferred_department_ids.filter((d) => d !== id)
                : [...f.preferred_department_ids, id],
        }));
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
        setSuccess('');
        if (!form.title.trim() || form.min_cgpa == null) {
            setError('Title and min CGPA are required.');
            return;
        }
        const cgpaNum = parseFloat(form.min_cgpa);
        if (isNaN(cgpaNum) || cgpaNum < 0 || cgpaNum > 10) {
            setError('Min CGPA must be between 0 and 10.');
            return;
        }
        setLoading(true);
        try {
            const res = await fetch(`${API_BASE}/company/jobs`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json', ...getAuthHeader() },
                body: JSON.stringify({
                    title: form.title.trim(),
                    min_cgpa: cgpaNum,
                    preferred_department_ids: form.preferred_department_ids.length ? form.preferred_department_ids : null,
                    description: form.description.trim() || null,
                    location: form.location.trim() || null,
                    skill_ids: form.skill_ids,
                }),
            });
            const data = await res.json().catch(() => ({}));
            if (!res.ok) {
                setError(data.error || 'Failed to add job');
                return;
            }
            setSuccess(`Job role "${data.title}" added successfully.`);
            setTimeout(() => navigate('/company'), 1500);
        } catch (err) {
            setError('Request failed.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="admin-page">
            <h1 className="admin-page-title">Post a New Job</h1>
            <p style={{ margin: '0 0 1.5rem', color: 'var(--text-muted)' }}>Define the requirements for your open position to get matched with the best students.</p>
            <form onSubmit={handleSubmit} className="admin-form" style={{ maxWidth: 600 }}>
                <div className="form-group">
                    <label>Job title *</label>
                    <input type="text" name="title" value={form.title} onChange={handleChange} required placeholder="e.g. Software Development Engineer" />
                </div>
                <div className="form-group">
                    <label>Minimum CGPA (0–10) *</label>
                    <input type="number" name="min_cgpa" value={form.min_cgpa} onChange={handleChange} required min={0} max={10} step={0.01} placeholder="e.g. 8.0" />
                </div>
                <div className="form-group">
                    <label>Preferred departments</label>
                    <div className="skills-chips">
                        {departments.map((d) => (
                            <button key={d.id} type="button" className={`skill-chip ${form.preferred_department_ids.includes(d.id) ? 'active' : ''}`} onClick={() => toggleDept(d.id)}>
                                {d.name}
                            </button>
                        ))}
                    </div>
                </div>
                <div className="form-group">
                    <label>Location</label>
                    <input type="text" name="location" value={form.location} onChange={handleChange} placeholder="e.g. Bangalore" />
                </div>
                <div className="form-group">
                    <label>Description</label>
                    <textarea name="description" value={form.description} onChange={handleChange} placeholder="Brief role description..." rows={4} />
                </div>
                <div className="form-group">
                    <label>Required skills</label>
                    <div className="skills-chips">
                        {skills.map((s) => (
                            <button key={s.id} type="button" className={`skill-chip ${form.skill_ids.includes(s.id) ? 'active' : ''}`} onClick={() => toggleSkill(s.id)}>
                                {s.name}
                            </button>
                        ))}
                    </div>
                </div>
                {error && <p className="auth-error">{error}</p>}
                {success && <p className="success-msg">{success}</p>}
                <button type="submit" className="btn btn-primary" disabled={loading} style={{ marginTop: '1rem' }}>
                    {loading ? 'Posting…' : 'Post Job'}
                </button>
            </form>
        </div>
    );
}
