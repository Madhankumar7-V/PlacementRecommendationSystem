import { Link } from 'react-router-dom';

export default function Dashboard({ user }) {
  const s = user?.student;
  if (!s) return null;

  return (
    <div>
      <h1 style={{ margin: '0 0 0.25rem', fontSize: '1.75rem' }}>Dashboard</h1>
      <p style={{ margin: '0 0 2rem', color: 'var(--text-muted)' }}>Welcome back, {s.full_name}</p>

      <div className="card" style={{ marginBottom: '2rem' }}>
        <h2 style={{ margin: '0 0 1rem', fontSize: '1.2rem' }}>Your profile</h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: '1rem' }}>
          <div>
            <span style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>Roll number</span>
            <div style={{ fontWeight: 600 }}>{s.roll_number}</div>
          </div>
          <div>
            <span style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>Department</span>
            <div style={{ fontWeight: 600 }}>{s.department_name}</div>
          </div>
          <div>
            <span style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>CGPA</span>
            <div style={{ fontWeight: 600 }}>{s.cgpa}</div>
          </div>
          <div>
            <span style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>Graduation year</span>
            <div style={{ fontWeight: 600 }}>{s.graduation_year || '—'}</div>
          </div>
        </div>
        {s.skills?.length > 0 && (
          <div style={{ marginTop: '1rem' }}>
            <span style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>Skills</span>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', marginTop: '0.35rem' }}>
              {s.skills.map((sk) => (
                <span key={sk.id} className="match-badge match-low" style={{ fontSize: '0.8rem' }}>
                  {sk.name}
                </span>
              ))}
            </div>
          </div>
        )}
      </div>

      <div className="card" style={{ background: 'var(--accent-muted)', borderColor: 'var(--accent)' }}>
        <h2 style={{ margin: '0 0 0.5rem', fontSize: '1.2rem' }}>Next step</h2>
        <p style={{ margin: 0, color: 'var(--text-muted)', fontSize: '0.95rem' }}>
          View job roles recommended for you based on your profile and match score.
        </p>
        <Link to="/recommendations" className="btn btn-primary" style={{ marginTop: '1rem' }}>
          View recommendations →
        </Link>
      </div>
    </div>
  );
}
