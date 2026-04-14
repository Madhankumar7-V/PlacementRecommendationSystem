import { Outlet, Link, useLocation, useNavigate } from 'react-router-dom';
import ThemeToggle from './ThemeToggle';

const API_BASE = '/api';

function getAuthHeader(adminToken) {
  return adminToken ? { Authorization: `Bearer ${adminToken}` } : {};
}

export default function AdminLayout({ adminUser, onLogout }) {
  const location = useLocation();
  const navigate = useNavigate();
  const token = adminUser?.token;
  const admin = adminUser?.admin;

  const nav = [
    { path: '/admin', label: 'Overview', end: true },
    { path: '/admin/companies', label: 'Manage companies', end: false },
    { path: '/admin/skills', label: 'Add skill', end: false },
    { path: '/admin/students', label: 'Students', end: false },
    { path: '/admin/applications', label: 'Applications', end: false },
    { path: '/admin/queries', label: 'Queries & Requests', end: false },
  ];

  const handleLogout = () => {
    onLogout();
    navigate('/admin/login', { replace: true });
  };

  return (
    <div className="admin-layout">
      <aside className="admin-sidebar">
        <h2>Admin</h2>
        <nav>
          {nav.map(({ path, label, end }) => (
            <Link
              key={path}
              to={path}
              end={end}
              className={location.pathname === path || (!end && location.pathname.startsWith(path)) ? 'active' : ''}
            >
              {label}
            </Link>
          ))}
        </nav>
        <div style={{ marginTop: '2rem', padding: '0 1.25rem' }}>
          <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>{admin?.full_name}</span>
          <button type="button" className="btn btn-ghost" style={{ display: 'block', marginTop: '0.5rem', width: '100%', justifyContent: 'flex-start' }} onClick={handleLogout}>
            Logout
          </button>
          <div style={{ marginTop: '1rem', display: 'flex', justifyContent: 'center' }}>
            <ThemeToggle />
          </div>
        </div>
      </aside>
      <main className="admin-main" style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
        <div style={{ flex: 1 }}>
          <Outlet context={{ token, getAuthHeader: () => getAuthHeader(token) }} />
        </div>
        <footer style={{ padding: '1.5rem 0', borderTop: '1px solid var(--border)', marginTop: '2rem' }}>
          <div style={{ textAlign: 'center', color: 'var(--text-muted)', fontSize: '0.85rem' }}>
            &copy; {new Date().getFullYear()} Placement Admin Portal. Created by Madhan & Joshua.
          </div>
        </footer>
      </main>
    </div>
  );
}

export { getAuthHeader };
