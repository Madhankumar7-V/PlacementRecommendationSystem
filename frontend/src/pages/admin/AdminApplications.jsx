import { useState, useEffect } from 'react';
import { useOutletContext } from 'react-router-dom';

const API_BASE = '/api';

export default function AdminApplications() {
    const { token, getAuthHeader } = useOutletContext() || {};
    const [applications, setApplications] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    const fetchApplications = () => {
        fetch(`${API_BASE}/admin/applications`, { headers: getAuthHeader() })
            .then(res => res.ok ? res.json() : Promise.reject(new Error('Failed to load')))
            .then(data => setApplications(Array.isArray(data) ? data : []))
            .catch(err => setError(err.message))
            .finally(() => setLoading(false));
    };

    useEffect(() => {
        if (token) fetchApplications();
    }, [token, getAuthHeader]);

    if (loading) return <div>Loading applications...</div>;
    if (error) return <div className="error">{error}</div>;

    return (
        <div className="admin-page">
            <h1 className="admin-page-title">Platform Applications</h1>
            <p style={{ margin: '0 0 2rem', color: 'var(--text-muted)' }}>Monitor all job applications across the entire platform.</p>

            <div className="card" style={{ overflow: 'auto' }}>
                {applications.length === 0 ? (
                    <p style={{ margin: 0, color: 'var(--text-muted)' }}>No applications submitted yet.</p>
                ) : (
                    <table className="admin-table">
                        <thead>
                            <tr>
                                <th>Job Title</th>
                                <th>Company</th>
                                <th>Student</th>
                                <th>CGPA</th>
                                <th>Date Applied</th>
                                <th>Status</th>
                            </tr>
                        </thead>
                        <tbody>
                            {applications.map(app => (
                                <tr key={app.id}>
                                    <td>{app.job_title}</td>
                                    <td>{app.company_name}</td>
                                    <td>
                                        {app.student_name} <br />
                                        <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{app.student_email}</span>
                                    </td>
                                    <td>{app.student_cgpa}</td>
                                    <td>{new Date(app.created_at).toLocaleDateString()}</td>
                                    <td>
                                        <span className={`match-badge ${app.status === 'hired' ? 'match-high' :
                                                app.status === 'shortlisted' ? 'match-mid' :
                                                    app.status === 'rejected' ? 'match-low' : 'match-medium'
                                            }`} style={{ fontSize: '0.75rem' }}>
                                            {app.status.toUpperCase()}
                                        </span>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                )}
            </div>
        </div>
    );
}
