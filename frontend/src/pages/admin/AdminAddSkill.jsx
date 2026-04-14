import { useState, useEffect } from 'react';
import { useOutletContext } from 'react-router-dom';

const API_BASE = '/api';

export default function AdminAddSkill() {
  const { token, getAuthHeader } = useOutletContext();
  const [name, setName] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [existingSkills, setExistingSkills] = useState([]);

  useEffect(() => {
    fetch(`${API_BASE}/skills`)
      .then((r) => r.json())
      .then(setExistingSkills)
      .catch(() => { });
  }, [success]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);
    try {
      const res = await fetch(`${API_BASE}/admin/skills`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...getAuthHeader() },
        body: JSON.stringify({ name: name.trim() }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        if (res.status === 502 || res.status === 504) {
          setError('Backend server is unreachable. Please ensure it is running.');
        } else {
          setError(data.error || 'Failed to add skill');
        }
        return;
      }
      setSuccess(`Skill "${data.name}" added successfully.`);
      setName('');
    } catch (err) {
      setError('Backend server is offline or unreachable.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <h1 className="admin-page-title">Add skill</h1>
      <p style={{ margin: '0 0 1.5rem', color: 'var(--text-muted)' }}>Add a new skill that students and jobs can use.</p>
      <form onSubmit={handleSubmit} className="admin-form">
        <div className="form-group">
          <label>Skill name *</label>
          <input type="text" value={name} onChange={(e) => setName(e.target.value)} required placeholder="e.g. Python" />
        </div>
        {error && <p className="auth-error">{error}</p>}
        {success && <p className="success-msg">{success}</p>}
        <button type="submit" className="btn btn-primary" disabled={loading}>
          {loading ? 'Adding…' : 'Add skill'}
        </button>
      </form>
      <h2 style={{ fontSize: '1.15rem', marginTop: '2rem', marginBottom: '0.75rem' }}>Existing skills</h2>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
        {existingSkills.map((s) => (
          <span key={s.id} className="match-badge match-low" style={{ fontSize: '0.85rem' }}>{s.name}</span>
        ))}
      </div>
    </>
  );
}
