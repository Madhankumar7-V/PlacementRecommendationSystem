import { useState, useEffect } from 'react';
import { useOutletContext } from 'react-router-dom';

const API_BASE = '/api';

export default function Support() {
    const { user } = useOutletContext() || {};
    const [complaints, setComplaints] = useState([]);
    const [subject, setSubject] = useState('');
    const [message, setMessage] = useState('');
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState('');

    const token = user?.token;

    const fetchComplaints = async () => {
        try {
            const res = await fetch(`${API_BASE}/student/complaints`, {
                headers: { Authorization: `Bearer ${token}` }
            });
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
        if (token) fetchComplaints();
    }, [token]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!subject.trim() || !message.trim()) return;
        setSubmitting(true);
        setError('');
        try {
            const res = await fetch(`${API_BASE}/student/complaints`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${token}`,
                },
                body: JSON.stringify({ subject, message }),
            });
            if (!res.ok) {
                const err = await res.json();
                throw new Error(err.error || 'Failed to submit request');
            }
            setSubject('');
            setMessage('');
            fetchComplaints();
            alert('Your request has been submitted successfully.');
        } catch (err) {
            setError(err.message);
        } finally {
            setSubmitting(false);
        }
    };

    if (loading) return <div>Loading...</div>;

    return (
        <div style={{ maxWidth: '800px', margin: '0 auto' }}>
            <h1 className="admin-page-title">Help & Queries</h1>
            <p style={{ margin: '0 0 2rem', color: 'var(--text-muted)' }}>
                Submit a request or query if you want to change your profile details, or report an issue.
            </p>

            {error && <div className="error" style={{ marginBottom: '1rem', color: '#f87171' }}>{error}</div>}

            <div className="card" style={{ marginBottom: '2rem' }}>
                <h2 style={{ margin: '0 0 1rem', fontSize: '1.25rem' }}>Submit a new request</h2>
                <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                    <div>
                        <label style={{ display: 'block', marginBottom: '0.25rem', fontWeight: 500 }}>Subject</label>
                        <input
                            type="text"
                            className="input"
                            value={subject}
                            onChange={(e) => setSubject(e.target.value)}
                            placeholder="E.g. Request to update my CGPA"
                            required
                        />
                    </div>
                    <div>
                        <label style={{ display: 'block', marginBottom: '0.25rem', fontWeight: 500 }}>Message</label>
                        <textarea
                            className="input"
                            rows={4}
                            value={message}
                            onChange={(e) => setMessage(e.target.value)}
                            placeholder="Provide details about what you need help with or what information should be changed."
                            required
                        ></textarea>
                    </div>
                    <button type="submit" className="btn btn-primary" disabled={submitting} style={{ alignSelf: 'flex-start' }}>
                        {submitting ? 'Submitting...' : 'Submit Request'}
                    </button>
                </form>
            </div>

            <div className="card">
                <h2 style={{ margin: '0 0 1rem', fontSize: '1.25rem' }}>Your past requests</h2>
                {complaints.length === 0 ? (
                    <p style={{ margin: 0, color: 'var(--text-muted)' }}>You have no past requests.</p>
                ) : (
                    <div style={{ display: 'grid', gap: '1rem' }}>
                        {complaints.map((c) => (
                            <div key={c.id} style={{ padding: '1rem', border: '1px solid var(--border)', borderRadius: 'var(--radius-sm)' }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                                    <h4 style={{ margin: 0 }}>{c.subject}</h4>
                                    <span className={`match-badge ${c.status === 'resolved' ? 'match-high' : 'match-low'}`}>
                                        {c.status.toUpperCase()}
                                    </span>
                                </div>
                                <p style={{ margin: '0 0 0.5rem', whiteSpace: 'pre-wrap', color: 'var(--text-muted)' }}>{c.message}</p>
                                <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                                    Submitted on: {new Date(c.created_at).toLocaleString()}
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}
