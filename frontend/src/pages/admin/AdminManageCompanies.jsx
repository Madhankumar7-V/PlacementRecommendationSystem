import { useState, useEffect } from 'react';
import { useOutletContext } from 'react-router-dom';

const API_BASE = '/api';

export default function AdminManageCompanies() {
    const { token, getAuthHeader } = useOutletContext();
    const [companies, setCompanies] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [editingCompany, setEditingCompany] = useState(null);
    const [editFormData, setEditFormData] = useState({ name: '', industry: '', website: '', email: '' });

    const fetchCompanies = async () => {
        try {
            setLoading(true);
            const res = await fetch(`${API_BASE}/admin/companies`, { headers: getAuthHeader() });
            if (!res.ok) throw new Error('Failed to fetch companies');
            const data = await res.json();
            setCompanies(data);
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchCompanies();
    }, [getAuthHeader]);

    const handleVerify = async (id, name) => {
        try {
            const res = await fetch(`${API_BASE}/admin/companies/${id}/verify`, {
                method: 'PUT',
                headers: getAuthHeader()
            });
            if (!res.ok) throw new Error('Failed to verify company');
            setCompanies(prev => prev.map(c => c.id === id ? { ...c, is_verified: 1 } : c));
            alert(`Successfully verified ${name}`);
        } catch (err) {
            alert(err.message);
        }
    };

    const handleEditClick = (company) => {
        setEditingCompany(company);
        setEditFormData({
            name: company.name,
            industry: company.industry || '',
            website: company.website || '',
            email: company.email || ''
        });
    };

    const handleEditSubmit = async (e) => {
        e.preventDefault();
        try {
            const res = await fetch(`${API_BASE}/admin/companies/${editingCompany.id}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    ...getAuthHeader()
                },
                body: JSON.stringify(editFormData),
            });
            if (!res.ok) throw new Error('Failed to update company');
            setEditingCompany(null);
            fetchCompanies();
            alert('Company updated successfully');
        } catch (err) {
            alert(err.message);
        }
    };

    if (loading) return <div>Loading companies...</div>;
    if (error) return <div className="error">{error}</div>;

    const pending = companies.filter(c => !c.is_verified);
    const verified = companies.filter(c => c.is_verified);

    return (
        <div className="admin-page">
            <h1 className="admin-page-title">Manage Companies</h1>
            <p style={{ margin: '0 0 2rem', color: 'var(--text-muted)' }}>Review and approve employer accounts.</p>

            <div className="card" style={{ marginBottom: '2rem' }}>
                <h3 style={{ margin: '0 0 1rem', color: 'var(--warning)' }}>Pending Approval ({pending.length})</h3>
                {pending.length === 0 ? (
                    <p className="text-muted" style={{ margin: 0 }}>No pending requests.</p>
                ) : (
                    <div style={{ display: 'grid', gap: '1rem' }}>
                        {pending.map(c => (
                            <div key={c.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '1rem', border: '1px solid var(--border)', borderRadius: 'var(--radius-sm)' }}>
                                <div>
                                    <h4 style={{ margin: '0 0 0.25rem' }}>{c.name}</h4>
                                    <p style={{ margin: 0, fontSize: '0.85rem', color: 'var(--text-muted)' }}>{c.email} • {c.industry || 'No industry provided'}</p>
                                    {c.website && <p style={{ margin: 0, fontSize: '0.85rem' }}><a href={c.website} target="_blank" rel="noreferrer">Website</a></p>}
                                </div>
                                <div>
                                    <button className="btn btn-primary" onClick={() => handleVerify(c.id, c.name)}>
                                        Approve
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>

            <div className="card">
                <h3 style={{ margin: '0 0 1rem', color: 'var(--success)' }}>Verified Employers ({verified.length})</h3>
                {verified.length === 0 ? (
                    <p className="text-muted" style={{ margin: 0 }}>No verified employers yet.</p>
                ) : (
                    <div style={{ display: 'grid', gap: '1rem', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))' }}>
                        {verified.map(c => (
                            <div key={c.id} style={{ padding: '1rem', border: '1px solid var(--border)', borderRadius: 'var(--radius-sm)', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                                <div>
                                    <h4 style={{ margin: '0 0 0.25rem' }}>{c.name}</h4>
                                    <p style={{ margin: 0, fontSize: '0.85rem', color: 'var(--text-muted)' }}>{c.email}</p>
                                    <p style={{ margin: 0, fontSize: '0.85rem', color: 'var(--text-muted)' }}>{c.industry || 'No industry'}</p>
                                </div>
                                <button className="btn btn-ghost" style={{ padding: '0.25rem 0.5rem', fontSize: '0.8rem' }} onClick={() => handleEditClick(c)}>
                                    Edit
                                </button>
                            </div>
                        ))}
                    </div>
                )}
            </div>

            {editingCompany && (
                <div style={modalOverlayStyle}>
                    <div className="card" style={modalContentStyle}>
                        <h3>Edit Company</h3>
                        <form onSubmit={handleEditSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem', marginTop: '1rem' }}>
                            <div>
                                <label style={{ display: 'block', marginBottom: '0.25rem' }}>Company Name</label>
                                <input type="text" className="input" value={editFormData.name} onChange={e => setEditFormData({ ...editFormData, name: e.target.value })} required />
                            </div>
                            <div>
                                <label style={{ display: 'block', marginBottom: '0.25rem' }}>Email</label>
                                <input type="email" className="input" value={editFormData.email} onChange={e => setEditFormData({ ...editFormData, email: e.target.value })} required />
                            </div>
                            <div>
                                <label style={{ display: 'block', marginBottom: '0.25rem' }}>Industry</label>
                                <input type="text" className="input" value={editFormData.industry} onChange={e => setEditFormData({ ...editFormData, industry: e.target.value })} />
                            </div>
                            <div>
                                <label style={{ display: 'block', marginBottom: '0.25rem' }}>Website</label>
                                <input type="text" className="input" value={editFormData.website} onChange={e => setEditFormData({ ...editFormData, website: e.target.value })} />
                            </div>
                            <div style={{ display: 'flex', gap: '1rem', justifyContent: 'flex-end', marginTop: '1rem' }}>
                                <button type="button" className="btn btn-ghost" onClick={() => setEditingCompany(null)}>Cancel</button>
                                <button type="submit" className="btn btn-primary">Save Changes</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}

const modalOverlayStyle = {
    position: 'fixed',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0,0,0,0.5)',
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 1000,
};

const modalContentStyle = {
    width: '100%',
    maxWidth: '400px',
    maxHeight: '90vh',
    overflowY: 'auto',
    backgroundColor: 'var(--surface)',
};
