import { Link } from 'react-router-dom';
import ThemeToggle from '../components/ThemeToggle';

export default function Landing() {
  return (
    <div style={wrapperStyle}>
      <header style={headerStyle}>
        <div className="container" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.75rem' }}>
          <span style={{ fontWeight: 700, fontSize: '1.2rem' }}>Placement Recommendation</span>
          <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
            <ThemeToggle />
            <Link to="/login" className="btn btn-ghost">Student login</Link>
            <Link to="/company/login" className="btn btn-ghost">For Employers</Link>
            <Link to="/register" className="btn btn-primary">Create account</Link>
            <Link to="/admin/login" style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>Admin</Link>
          </div>
        </div>
      </header>
      <section style={heroStyle}>
        <div className="container" style={{ textAlign: 'center', maxWidth: 720 }}>
          <h1 style={h1Style}>
            AI-Driven Placement Opportunity Recommendation
          </h1>
          <p style={subStyle}>
            Get suitable placement opportunities based on your academic performance and skills.
            We match your CGPA, department, and skills with company and job role requirements
            to recommend the best roles for you.
          </p>
          <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center', flexWrap: 'wrap', marginTop: '2rem' }}>
            <Link to="/register" className="btn btn-primary" style={{ padding: '0.875rem 1.5rem' }}>
              Create account
            </Link>
            <Link to="/login" className="btn btn-ghost" style={{ padding: '0.875rem 1.5rem' }}>
              Sign in
            </Link>
            <a href="#how" className="btn btn-ghost" style={{ padding: '0.875rem 1.5rem' }}>
              How it works
            </a>
          </div>
        </div>
      </section>
      <section id="how" style={sectionStyle}>
        <div className="container" style={{ maxWidth: 900 }}>
          <h2 style={{ fontSize: '1.5rem', marginBottom: '1.5rem', textAlign: 'center' }}>How it works</h2>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '1.5rem' }}>
            <div className="card" style={{ textAlign: 'center' }}>
              <div style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>📋</div>
              <h3 style={{ margin: '0 0 0.5rem', fontSize: '1.1rem' }}>Your profile</h3>
              <p style={{ margin: 0, color: 'var(--text-muted)', fontSize: '0.95rem' }}>
                CGPA, department, and skills are stored and kept up to date.
              </p>
            </div>
            <div className="card" style={{ textAlign: 'center' }}>
              <div style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>🎯</div>
              <h3 style={{ margin: '0 0 0.5rem', fontSize: '1.1rem' }}>Smart matching</h3>
              <p style={{ margin: 0, color: 'var(--text-muted)', fontSize: '0.95rem' }}>
                We compare your eligibility with job requirements and compute a match score.
              </p>
            </div>
            <div className="card" style={{ textAlign: 'center' }}>
              <div style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>✨</div>
              <h3 style={{ margin: '0 0 0.5rem', fontSize: '1.1rem' }}>Recommendations</h3>
              <p style={{ margin: 0, color: 'var(--text-muted)', fontSize: '0.95rem' }}>
                See roles ranked by fit so you can apply to the best opportunities.
              </p>
            </div>
          </div>
        </div>
      </section>
      <footer style={footerStyle}>
        <div className="container" style={{ textAlign: 'center', color: 'var(--text-muted)', fontSize: '0.9rem' }}>
          &copy; {new Date().getFullYear()} AI-Driven Placement Opportunity Recommendation Platform. Created by Madhan & Joshua. All rights reserved.
        </div>
      </footer>
    </div>
  );
}

const wrapperStyle = { minHeight: '100vh', display: 'flex', flexDirection: 'column' };
const headerStyle = { padding: '1rem 0', borderBottom: '1px solid var(--border)', background: 'var(--surface)' };
const heroStyle = { flex: 1, padding: '4rem 0', display: 'flex', alignItems: 'center', justifyContent: 'center' };
const h1Style = { margin: '0 0 1rem', fontSize: 'clamp(1.75rem, 4vw, 2.5rem)', fontWeight: 700, lineHeight: 1.25 };
const subStyle = { margin: 0, color: 'var(--text-muted)', fontSize: '1.1rem', lineHeight: 1.7 };
const sectionStyle = { padding: '3rem 0', borderTop: '1px solid var(--border)' };
const footerStyle = { padding: '1.5rem 0', borderTop: '1px solid var(--border)', background: 'var(--surface)' };
