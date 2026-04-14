import { useState, useEffect } from 'react';
import { useOutletContext } from 'react-router-dom';

const API_BASE = '/api';

export default function StudentApplications() {
    const { user } = useOutletContext() || {};
    const [applications, setApplications] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        const token = user?.token;
        if (!token) return;
        fetch(`${API_BASE}/student/applications`, {
            headers: { Authorization: `Bearer ${token}` }
        })
            .then(res => res.ok ? res.json() : Promise.reject(new Error('Failed to load')))
            .then(data => setApplications(Array.isArray(data) ? data : []))
            .catch(err => setError(err.message))
            .finally(() => setLoading(false));
    }, [user?.token]);

    if (loading) return <div>Loading applications...</div>;
    if (error) return <div className="error">{error}</div>;

    return (
        <div style={{ maxWidth: '800px', margin: '0 auto' }}>
            <h1 className="admin-page-title">My Applications</h1>
            <p style={{ margin: '0 0 2rem', color: 'var(--text-muted)' }}>Track the status of roles you have applied for.</p>

            {applications.length === 0 ? (
                <div className="card">
                    <p style={{ margin: 0, color: 'var(--text-muted)' }}>You haven't applied to any jobs yet.</p>
                </div>
            ) : (
                <div style={{ display: 'grid', gap: '1rem' }}>
                    {applications.map(app => (
                        <div key={app.id} className="card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '1rem' }}>
                            <div>
                                <h3 style={{ margin: '0 0 0.25rem', fontSize: '1.2rem' }}>{app.title}</h3>
                                <p style={{ margin: '0 0 0.25rem', color: 'var(--accent)', fontWeight: 600 }}>{app.company_name}</p>
                                <p style={{ margin: 0, fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                                    Applied on {new Date(app.created_at).toLocaleDateString()} {app.location && `· ${app.location}`}
                                </p>
                            </div>
                            <div>
                                <span className={`match-badge ${app.status === 'hired' ? 'match-high' :
                                        app.status === 'shortlisted' ? 'match-mid' :
                                            app.status === 'rejected' ? 'match-low' : 'match-medium'
                                    }`} style={{ padding: '0.5rem 1rem', fontSize: '0.9rem' }}>
                                    {app.status.toUpperCase()}
                                </span>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}
