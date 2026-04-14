import { useState, useEffect } from 'react';
import { useOutletContext } from 'react-router-dom';

const API_BASE = '/api';

export default function CompanyApplications() {
    const { token, getAuthHeader } = useOutletContext() || {};
    const [applications, setApplications] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    const fetchApplications = () => {
        fetch(`${API_BASE}/company/applications`, { headers: getAuthHeader() })
            .then(res => res.ok ? res.json() : Promise.reject(new Error('Failed to load')))
            .then(data => setApplications(Array.isArray(data) ? data : []))
            .catch(err => setError(err.message))
            .finally(() => setLoading(false));
    };

    useEffect(() => {
        if (token) fetchApplications();
    }, [token, getAuthHeader]);

    const updateStatus = async (id, status) => {
        try {
            const res = await fetch(`${API_BASE}/company/applications/${id}/status`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json', ...getAuthHeader() },
                body: JSON.stringify({ status })
            });
            if (!res.ok) {
                const err = await res.json().catch(() => ({}));
                throw new Error(err.error || 'Failed to update status');
            }
            fetchApplications();
        } catch (err) {
            alert(err.message);
        }
    };

    if (loading) return <div>Loading applications...</div>;
    if (error) return <div className="error">{error}</div>;

    return (
        <div className="admin-page">
            <h1 className="admin-page-title">Job Applications</h1>
            <p style={{ margin: '0 0 2rem', color: 'var(--text-muted)' }}>Review students who have applied to your job postings.</p>

            <div className="card">
                {applications.length === 0 ? (
                    <p style={{ margin: 0, color: 'var(--text-muted)' }}>No applications received yet.</p>
                ) : (
                    <table className="admin-table">
                        <thead>
                            <tr>
                                <th>Job Title</th>
                                <th>Student Name</th>
                                <th>Roll No</th>
                                <th>Email</th>
                                <th>CGPA</th>
                                <th>Date Applied</th>
                                <th>Status</th>
                            </tr>
                        </thead>
                        <tbody>
                            {applications.map(app => (
                                <tr key={app.id}>
                                    <td>{app.job_title}</td>
                                    <td>{app.student_name}</td>
                                    <td>{app.roll_number}</td>
                                    <td>{app.student_email}</td>
                                    <td>{app.student_cgpa}</td>
                                    <td>{new Date(app.created_at).toLocaleDateString()}</td>
                                    <td>
                                        <select
                                            className="input"
                                            style={{ padding: '0.25rem', width: 'auto', fontSize: '0.85rem' }}
                                            value={app.status}
                                            onChange={(e) => updateStatus(app.id, e.target.value)}
                                        >
                                            <option value="applied">Applied</option>
                                            <option value="reviewing">Reviewing</option>
                                            <option value="shortlisted">Shortlisted</option>
                                            <option value="hired">Hired</option>
                                            <option value="rejected">Rejected</option>
                                        </select>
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
