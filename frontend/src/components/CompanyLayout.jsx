import { Outlet, Link, useLocation, useNavigate } from 'react-router-dom';
import ThemeToggle from './ThemeToggle';

const API_BASE = '/api';

function getCompanyAuthHeader(companyToken) {
    return companyToken ? { Authorization: `Bearer ${companyToken}` } : {};
}

export default function CompanyLayout({ companyUser, onLogout }) {
    const location = useLocation();
    const navigate = useNavigate();
    const token = companyUser?.token;
    const company = companyUser?.company;

    const nav = [
        { path: '/company', label: 'Dashboard', end: true },
        { path: '/company/add-job', label: 'Post Job', end: false },
        { path: '/company/applications', label: 'Applications', end: false },
        { path: '/company/support', label: 'Help & Queries', end: false }
    ];

    const handleLogout = () => {
        onLogout();
        navigate('/company/login', { replace: true });
    };

    return (
        <div className="admin-layout">
            <aside className="admin-sidebar">
                <h2>Employer Portal</h2>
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
                    <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>{company?.name}</span>
                    <br />
                    <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{company?.email}</span>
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
                    <Outlet context={{ token, company, getAuthHeader: () => getCompanyAuthHeader(token) }} />
                </div>
                <footer style={{ padding: '1.5rem 0', borderTop: '1px solid var(--border)', marginTop: '2rem' }}>
                    <div style={{ textAlign: 'center', color: 'var(--text-muted)', fontSize: '0.85rem' }}>
                        &copy; {new Date().getFullYear()} Placement Employer Portal. Created by Madhan & Joshua.
                    </div>
                </footer>
            </main>
        </div>
    );
}

export { getCompanyAuthHeader };
