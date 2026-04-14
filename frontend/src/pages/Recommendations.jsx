import { useState, useEffect } from 'react';

const API_BASE = '/api';

function MatchBadge({ score }) {
  const p = Number(score);
  const cls = p >= 70 ? 'match-high' : p >= 40 ? 'match-mid' : 'match-low';
  return <span className={`match-badge ${cls}`}>{p}% match</span>;
}

export default function Recommendations({ user }) {
  const [list, setList] = useState([]);
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [applyingTo, setApplyingTo] = useState(null);

  const fetchData = async () => {
    const id = user?.student?.id;
    const token = user?.token;
    if (!id || !token) return;
    try {
      const [recRes, appRes] = await Promise.all([
        fetch(`${API_BASE}/students/${id}/recommendations`, { headers: { Authorization: `Bearer ${token}` } }),
        fetch(`${API_BASE}/student/applications`, { headers: { Authorization: `Bearer ${token}` } })
      ]);
      const [recData, appData] = await Promise.all([
        recRes.ok ? recRes.json() : [],
        appRes.ok ? appRes.json() : []
      ]);
      setList(Array.isArray(recData) ? recData : []);
      setApplications(Array.isArray(appData) ? appData : []);
      setError('');
    } catch (err) {
      setError(err.message || 'Failed to load recommendations');
      setList([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [user?.student?.id, user?.token]);

  const handleApply = async (jobId) => {
    setApplyingTo(jobId);
    try {
      const token = user?.token;
      const res = await fetch(`${API_BASE}/jobs/${jobId}/apply`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` }
      });
      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        throw new Error(errData.error || 'Failed to apply');
      }
      alert('Applied successfully!');
      fetchData();
    } catch (err) {
      alert(err.message);
    } finally {
      setApplyingTo(null);
    }
  };

  if (loading) {
    return <p style={{ color: 'var(--text-muted)' }}>Loading recommendations…</p>;
  }
  if (error) {
    return <p style={{ color: '#f87171' }}>{error}</p>;
  }

  return (
    <div>
      <h1 style={{ margin: '0 0 0.25rem', fontSize: '1.75rem' }}>Recommended roles</h1>
      <p style={{ margin: '0 0 2rem', color: 'var(--text-muted)' }}>
        Sorted by match score (CGPA, department fit, and skill overlap)
      </p>

      {list.length === 0 ? (
        <div className="card" style={{ textAlign: 'center', padding: '2rem' }}>
          <p style={{ margin: 0, color: 'var(--text-muted)' }}>No recommendations yet. Check back later or update your profile.</p>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          {list.map((job) => {
            const hasApplied = applications.some((a) => a.job_role_id === job.job_role_id);
            return (
              <div key={job.job_role_id} className="card" style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'flex-start', justifyContent: 'space-between', gap: '1rem' }}>
                <div style={{ flex: '1 1 280px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.5rem', flexWrap: 'wrap' }}>
                    <h3 style={{ margin: 0, fontSize: '1.15rem' }}>{job.title}</h3>
                    <MatchBadge score={typeof job.match_score === 'number' && job.match_score <= 1 ? job.match_score * 100 : job.match_score} />
                  </div>
                  <p style={{ margin: '0 0 0.35rem', color: 'var(--accent)', fontWeight: 600, fontSize: '0.95rem' }}>
                    {job.company_name}
                    {job.industry && ` · ${job.industry}`}
                  </p>
                  <p style={{ margin: 0, color: 'var(--text-muted)', fontSize: '0.9rem' }}>
                    Min CGPA: {job.min_cgpa}
                    {job.location && ` · ${job.location}`}
                  </p>
                  {job.description && (
                    <p style={{ margin: '0.75rem 0 0', fontSize: '0.9rem', lineHeight: 1.5 }}>{job.description}</p>
                  )}
                </div>
                <div style={{ alignSelf: 'center' }}>
                  {hasApplied ? (
                    <span style={{ display: 'inline-block', padding: '0.5rem 1rem', background: 'var(--border)', color: 'var(--text-muted)', borderRadius: 'var(--radius)', fontWeight: 600 }}>
                      Applied
                    </span>
                  ) : (
                    <button
                      className="btn btn-primary"
                      disabled={applyingTo === job.job_role_id}
                      onClick={() => handleApply(job.job_role_id)}
                    >
                      {applyingTo === job.job_role_id ? 'Applying...' : 'Apply Now'}
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
