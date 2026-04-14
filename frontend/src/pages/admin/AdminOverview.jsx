import { useState, useEffect } from 'react';
import { useOutletContext } from 'react-router-dom';

const API_BASE = '/api';

export default function AdminOverview() {
  const { token, getAuthHeader } = useOutletContext();
  const [data, setData] = useState({ students: 0, companies: 0, jobs: 0, recentStudents: [] });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetch(`${API_BASE}/admin/overview`, { headers: getAuthHeader() })
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error('Unauthorized'))))
      .then(setData)
      .catch((e) => setError(e.message || 'Failed to load'))
      .finally(() => setLoading(false));
  }, [token, getAuthHeader]);

  if (loading) return <p style={{ color: 'var(--text-muted)' }}>Loading…</p>;
  if (error) return <p style={{ color: '#f87171' }}>{error}</p>;

  return (
    <>
      <h1 className="admin-page-title">Overview</h1>
      <p style={{ margin: '0 0 1.5rem', color: 'var(--text-muted)' }}>Monitor platform activity and counts.</p>
      <div className="admin-stats">
        <div className="admin-stat-card">
          <div className="value">{data.students}</div>
          <div className="label">Students</div>
        </div>
        <div className="admin-stat-card">
          <div className="value">{data.companies}</div>
          <div className="label">Companies</div>
        </div>
        <div className="admin-stat-card">
          <div className="value">{data.jobs}</div>
          <div className="label">Job roles</div>
        </div>
      </div>
      <h2 style={{ fontSize: '1.15rem', marginBottom: '0.75rem' }}>Recent students</h2>
      <div className="card" style={{ overflow: 'auto' }}>
        {data.recentStudents?.length === 0 ? (
          <p style={{ margin: 0, color: 'var(--text-muted)' }}>No students yet.</p>
        ) : (
          <table className="admin-table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Roll no.</th>
                <th>Email</th>
                <th>Department</th>
                <th>CGPA</th>
                <th>Joined</th>
              </tr>
            </thead>
            <tbody>
              {data.recentStudents?.map((s) => (
                <tr key={s.id}>
                  <td>{s.full_name}</td>
                  <td>{s.roll_number}</td>
                  <td>{s.email}</td>
                  <td>{s.department_name}</td>
                  <td>{s.cgpa}</td>
                  <td>{s.created_at ? new Date(s.created_at).toLocaleDateString() : '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </>
  );
}
