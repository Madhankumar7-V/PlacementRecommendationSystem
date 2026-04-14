import { useState, useEffect } from 'react';
import { useOutletContext, Link } from 'react-router-dom';

const API_BASE = '/api';

export default function CompanyDashboard() {
    const { company, getAuthHeader } = useOutletContext();
    const [jobs, setJobs] = useState([]);
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetch(`${API_BASE}/company/jobs`, { headers: getAuthHeader() })
            .then(res => {
                if (!res.ok) throw new Error('Failed to fetch jobs');
                return res.json();
            })
            .then(setJobs)
            .catch(err => setError(err.message))
            .finally(() => setLoading(false));
    }, [getAuthHeader]);

    if (loading) return <div>Loading jobs…</div>;
    if (error) return <div className="error">{error}</div>;

    return (
        <div className="admin-page">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
                <div>
                    <h2>Welcome, {company?.name}</h2>
                    <p className="text-muted">Manage your job roles and find suitable candidates</p>
                </div>
                <Link to="/company/add-job" className="btn btn-primary">
                    + Post New Job
                </Link>
            </div>

            <div className="card">
                <h3 style={{ margin: '0 0 1rem' }}>Your Posted Jobs</h3>
                {jobs.length === 0 ? (
                    <p className="text-muted" style={{ margin: 0 }}>No jobs posted yet.</p>
                ) : (
                    <div style={{ display: 'grid', gap: '1rem', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))' }}>
                        {jobs.map(job => (
                            <div key={job.id} style={{
                                padding: '1.25rem',
                                border: '1px solid var(--border)',
                                borderRadius: 'var(--radius-sm)',
                                background: 'var(--surface)'
                            }}>
                                <h4 style={{ margin: '0 0 0.5rem', color: 'var(--accent)' }}>{job.title}</h4>
                                <p style={{ margin: '0 0 0.25rem', fontSize: '0.9rem' }}>
                                    <strong>Min CGPA:</strong> {job.min_cgpa}
                                </p>
                                {job.location && (
                                    <p style={{ margin: '0 0 0.25rem', fontSize: '0.9rem' }}>
                                        <strong>Location:</strong> {job.location}
                                    </p>
                                )}
                                {job.description && (
                                    <p style={{ margin: '0.5rem 0 0', fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                                        {job.description.slice(0, 100)}{job.description.length > 100 ? '...' : ''}
                                    </p>
                                )}
                                <div style={{ marginTop: '1rem', fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                                    Posted: {new Date(job.created_at).toLocaleDateString()}
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}
