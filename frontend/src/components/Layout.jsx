import { Outlet, Link, useLocation } from 'react-router-dom';
import ThemeToggle from './ThemeToggle';

export default function Layout({ user, onLogout }) {
  const location = useLocation();
  const nav = [
    { path: '/dashboard', label: 'Dashboard' },
    { path: '/recommendations', label: 'Recommendations' },
    { path: '/applications', label: 'Applications' },
    { path: '/support', label: 'Help & Queries' },
  ];

  return (
    <>
      <header style={headerStyle}>
        <div className="container" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', height: '100%' }}>
          <Link to="/" style={{ color: 'inherit', fontWeight: 700, fontSize: '1.15rem' }}>
            Placement Recommendation
          </Link>
          <nav style={{ display: 'flex', gap: '1.5rem', alignItems: 'center' }}>
            {nav.map(({ path, label }) => (
              <Link
                key={path}
                to={path}
                style={{
                  color: location.pathname === path ? 'var(--accent)' : 'var(--text-muted)',
                  fontWeight: location.pathname === path ? 600 : 500,
                  textDecoration: 'none',
                }}
              >
                {label}
              </Link>
            ))}
            {user && (
              <span style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
                {user.student?.full_name}
              </span>
            )}
            {user && (
              <button type="button" className="btn btn-ghost" onClick={onLogout} style={{ padding: '0.5rem 0.75rem', fontSize: '0.9rem' }}>
                Logout
              </button>
            )}
            <ThemeToggle />
          </nav>
        </div>
      </header>
      <main style={{ flex: 1, padding: '2rem 0' }}>
        <div className="container">
          <Outlet context={{ user }} />
        </div>
      </main>
      <footer style={{ padding: '1.5rem 0', borderTop: '1px solid var(--border)', background: 'var(--surface)', marginTop: 'auto' }}>
        <div className="container" style={{ textAlign: 'center', color: 'var(--text-muted)', fontSize: '0.9rem' }}>
          &copy; {new Date().getFullYear()} AI-Driven Placement Opportunity Recommendation Platform. Created by Madhan & Joshua. All rights reserved.
        </div>
      </footer>
    </>
  );
}

const headerStyle = {
  height: 56,
  borderBottom: '1px solid var(--border)',
  background: 'var(--surface)',
};
