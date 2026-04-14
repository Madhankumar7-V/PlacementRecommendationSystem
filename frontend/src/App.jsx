import { Routes, Route, Navigate } from 'react-router-dom';
import { useState, useCallback } from 'react';
import Layout from './components/Layout';
import AdminLayout from './components/AdminLayout';
import Landing from './pages/Landing';
import Login from './pages/Login';
import Register from './pages/Register';
import AdminLogin from './pages/AdminLogin';
import Dashboard from './pages/Dashboard';
import Recommendations from './pages/Recommendations';
import AdminOverview from './pages/admin/AdminOverview';
import AdminAddSkill from './pages/admin/AdminAddSkill';
import AdminStudents from './pages/admin/AdminStudents';
import AdminManageCompanies from './pages/admin/AdminManageCompanies';
import AdminQueries from './pages/admin/AdminQueries';
import AdminApplications from './pages/admin/AdminApplications';
import CompanyLayout from './components/CompanyLayout';
import CompanyLogin from './pages/CompanyLogin';
import CompanyRegister from './pages/CompanyRegister';
import CompanyDashboard from './pages/company/CompanyDashboard';
import CompanyAddJob from './pages/company/CompanyAddJob';
import CompanySupport from './pages/company/CompanySupport';
import CompanyApplications from './pages/company/CompanyApplications';
import Support from './pages/Support';
import StudentApplications from './pages/StudentApplications';

function App() {
  const [user, setUser] = useState(() => {
    try {
      const stored = localStorage.getItem('placement_user');
      return stored ? JSON.parse(stored) : null;
    } catch {
      return null;
    }
  });

  const [adminUser, setAdminUser] = useState(() => {
    try {
      const stored = localStorage.getItem('placement_admin');
      return stored ? JSON.parse(stored) : null;
    } catch {
      return null;
    }
  });

  const [companyUser, setCompanyUser] = useState(() => {
    try {
      const stored = localStorage.getItem('placement_company');
      return stored ? JSON.parse(stored) : null;
    } catch {
      return null;
    }
  });

  const login = useCallback((data) => {
    setUser(data);
    localStorage.setItem('placement_user', JSON.stringify(data));
  }, []);

  const logout = useCallback(() => {
    setUser(null);
    localStorage.removeItem('placement_user');
  }, []);

  const adminLogin = useCallback((data) => {
    setAdminUser(data);
    localStorage.setItem('placement_admin', JSON.stringify(data));
  }, []);

  const adminLogout = useCallback(() => {
    setAdminUser(null);
    localStorage.removeItem('placement_admin');
  }, []);

  const companyLogin = useCallback((data) => {
    setCompanyUser(data);
    localStorage.setItem('placement_company', JSON.stringify(data));
  }, []);

  const companyLogout = useCallback(() => {
    setCompanyUser(null);
    localStorage.removeItem('placement_company');
  }, []);

  return (
    <div className="app">
      <Routes>
        <Route path="/" element={<Landing />} />
        <Route path="/login" element={user ? <Navigate to="/dashboard" replace /> : <Login onLogin={login} />} />
        <Route path="/register" element={user ? <Navigate to="/dashboard" replace /> : <Register onLogin={login} />} />
        <Route path="/admin/login" element={adminUser ? <Navigate to="/admin" replace /> : <AdminLogin onLogin={adminLogin} />} />

        <Route path="/" element={<Layout user={user} onLogout={logout} />}>
          <Route path="dashboard" element={user ? <Dashboard user={user} /> : <Navigate to="/login" replace />} />
          <Route path="recommendations" element={user ? <Recommendations user={user} /> : <Navigate to="/login" replace />} />
          <Route path="applications" element={user ? <StudentApplications /> : <Navigate to="/login" replace />} />
          <Route path="support" element={user ? <Support /> : <Navigate to="/login" replace />} />
        </Route>

        <Route path="/admin" element={adminUser ? <AdminLayout adminUser={adminUser} onLogout={adminLogout} /> : <Navigate to="/admin/login" replace />}>
          <Route index element={<AdminOverview />} />
          <Route path="companies" element={<AdminManageCompanies />} />
          <Route path="skills" element={<AdminAddSkill />} />
          <Route path="students" element={<AdminStudents />} />
          <Route path="applications" element={<AdminApplications />} />
          <Route path="queries" element={<AdminQueries />} />
        </Route>

        <Route path="/company/login" element={companyUser ? <Navigate to="/company" replace /> : <CompanyLogin onLogin={companyLogin} />} />
        <Route path="/company/register" element={companyUser ? <Navigate to="/company" replace /> : <CompanyRegister />} />
        <Route path="/company" element={companyUser ? <CompanyLayout companyUser={companyUser} onLogout={companyLogout} /> : <Navigate to="/company/login" replace />}>
          <Route index element={<CompanyDashboard />} />
          <Route path="add-job" element={<CompanyAddJob />} />
          <Route path="applications" element={<CompanyApplications />} />
          <Route path="support" element={<CompanySupport />} />
        </Route>

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </div>
  );
}

export default App;
