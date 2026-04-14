import { useState, useEffect } from 'react';
import { useOutletContext } from 'react-router-dom';

const API_BASE = '/api';

export default function AdminQueries() {
    const { token, getAuthHeader } = useOutletContext();
    const [complaints, setComplaints] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    const fetchComplaints = async () => {
        try {
            const res = await fetch(`${API_BASE}/admin/complaints`, { headers: getAuthHeader() });
            if (!res.ok) throw new Error('Failed to fetch queries');
            const data = await res.json();
            setComplaints(data);
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchComplaints();
    }, [getAuthHeader]);

    const handleResolve = async (id) => {
        try {
            const res = await fetch(`${API_BASE}/admin/complaints/${id}/resolve`, {
                method: 'PUT',
                headers: getAuthHeader()
            });
            if (!res.ok) {
                const errData = await res.json().catch(() => ({}));
                throw new Error(errData.error || `Failed to resolve query (Status: ${res.status})`);
            }
            setComplaints(prev => prev.map(c => c.id === id ? { ...c, status: 'resolved' } : c));
        } catch (err) {
            alert(err.message);
        }
    };

    if (loading) return <div>Loading queries...</div>;
    if (error) return <div className="error">{error}</div>;

    const pending = complaints.filter(c => c.status !== 'resolved');
    const resolved = complaints.filter(c => c.status === 'resolved');

    return (
        <div className="admin-page">
            <h1 className="admin-page-title">Queries & Requests</h1>
            <p style={{ margin: '0 0 2rem', color: 'var(--text-muted)' }}>Review and resolve issues/requests from students and companies.</p>

            <div className="card" style={{ marginBottom: '2rem' }}>
                <h3 style={{ margin: '0 0 1rem', color: 'var(--warning)' }}>Pending Requests ({pending.length})</h3>
                {pending.length === 0 ? (
                    <p className="text-muted" style={{ margin: 0 }}>No pending requests.</p>
                ) : (
                    <div style={{ display: 'grid', gap: '1rem' }}>
                        {pending.map(c => (
                            <div key={c.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', padding: '1rem', border: '1px solid var(--border)', borderRadius: 'var(--radius-sm)' }}>
                                <div style={{ flex: 1, marginRight: '1rem' }}>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.25rem' }}>
                                        <h4 style={{ margin: 0 }}>{c.subject}</h4>
                                        <span className="match-badge match-medium" style={{ fontSize: '0.7rem' }}>{c.user_type.toUpperCase()}</span>
                                    </div>
                                    <p style={{ margin: '0 0 0.5rem', fontSize: '0.9rem', color: 'var(--text-muted)' }}>
                                        By: <strong>{c.name}</strong> ({c.email})
                                    </p>
                                    <p style={{ margin: 0, whiteSpace: 'pre-wrap' }}>{c.message}</p>
                                </div>
                                <div style={{ textAlign: 'right' }}>
                                    <button className="btn btn-primary" onClick={() => handleResolve(c.id)}>
                                        Resolve
                                    </button>
                                    <div style={{ marginTop: '0.5rem', fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                                        {new Date(c.created_at).toLocaleDateString()}
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>

            <div className="card">
                <h3 style={{ margin: '0 0 1rem', color: 'var(--success)' }}>Resolved Requests ({resolved.length})</h3>
                {resolved.length === 0 ? (
                    <p className="text-muted" style={{ margin: 0 }}>No resolved requests.</p>
                ) : (
                    <div style={{ display: 'grid', gap: '1rem' }}>
                        {resolved.map(c => (
                            <div key={c.id} style={{ padding: '1rem', border: '1px solid var(--border)', borderRadius: 'var(--radius-sm)', opacity: 0.75 }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.25rem' }}>
                                    <h4 style={{ margin: 0 }}>{c.subject}</h4>
                                    <span className="match-badge match-medium" style={{ fontSize: '0.7rem' }}>{c.user_type.toUpperCase()}</span>
                                </div>
                                <p style={{ margin: '0 0 0.5rem', fontSize: '0.9rem', color: 'var(--text-muted)' }}>
                                    By: <strong>{c.name}</strong> ({c.email})
                                </p>
                                <p style={{ margin: 0, whiteSpace: 'pre-wrap', color: 'var(--text-muted)' }}>{c.message}</p>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}
