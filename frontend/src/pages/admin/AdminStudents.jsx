import { useState, useEffect } from 'react';
import { useOutletContext } from 'react-router-dom';

const API_BASE = '/api';

export default function AdminStudents() {
  const { token, getAuthHeader } = useOutletContext();
  const [list, setList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [departments, setDepartments] = useState([]);
  const [editingStudent, setEditingStudent] = useState(null);
  const [editFormData, setEditFormData] = useState({ full_name: '', cgpa: '', graduation_year: '', email: '', roll_number: '', department_id: '' });

  const fetchStudents = () => {
    fetch(`${API_BASE}/admin/students`, { headers: getAuthHeader() })
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error('Unauthorized'))))
      .then(setList)
      .catch((e) => setError(e.message || 'Failed to load'))
      .finally(() => setLoading(false));
  };

  const fetchDepartments = () => {
    fetch(`${API_BASE}/departments`)
      .then((r) => r.json())
      .then(setDepartments)
      .catch(console.error);
  };

  useEffect(() => {
    fetchStudents();
    fetchDepartments();
  }, [token, getAuthHeader]);

  const handleEditClick = (student) => {
    setEditingStudent(student);
    setEditFormData({
      full_name: student.full_name,
      cgpa: student.cgpa,
      graduation_year: student.graduation_year || '',
      email: student.email,
      roll_number: student.roll_number,
      department_id: student.department_id
    });
  };

  const handleEditSubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch(`${API_BASE}/admin/students/${editingStudent.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          ...getAuthHeader()
        },
        body: JSON.stringify(editFormData),
      });
      if (!res.ok) throw new Error('Failed to update student');
      setEditingStudent(null);
      fetchStudents();
      alert('Student updated successfully');
    } catch (err) {
      alert(err.message);
    }
  };

  if (loading) return <p style={{ color: 'var(--text-muted)' }}>Loading…</p>;
  if (error) return <p style={{ color: '#f87171' }}>{error}</p>;

  return (
    <>
      <h1 className="admin-page-title">Students</h1>
      <p style={{ margin: '0 0 1.5rem', color: 'var(--text-muted)' }}>All registered students.</p>
      <div className="card" style={{ overflow: 'auto' }}>
        {list.length === 0 ? (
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
                <th>Year</th>
                <th>Joined</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {list.map((s) => (
                <tr key={s.id}>
                  <td>{s.full_name}</td>
                  <td>{s.roll_number}</td>
                  <td>{s.email}</td>
                  <td>{s.department_name}</td>
                  <td>{s.cgpa}</td>
                  <td>{s.graduation_year || '—'}</td>
                  <td>{s.created_at ? new Date(s.created_at).toLocaleDateString() : '—'}</td>
                  <td>
                    <button className="btn btn-ghost" style={{ padding: '0.25rem 0.5rem', fontSize: '0.8rem' }} onClick={() => handleEditClick(s)}>Edit</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {editingStudent && (
        <div style={modalOverlayStyle}>
          <div className="card" style={modalContentStyle}>
            <h3>Edit Student</h3>
            <form onSubmit={handleEditSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem', marginTop: '1rem' }}>
              <div>
                <label style={{ display: 'block', marginBottom: '0.25rem' }}>Full Name</label>
                <input type="text" className="input" value={editFormData.full_name} onChange={e => setEditFormData({ ...editFormData, full_name: e.target.value })} required />
              </div>
              <div>
                <label style={{ display: 'block', marginBottom: '0.25rem' }}>Email</label>
                <input type="email" className="input" value={editFormData.email} onChange={e => setEditFormData({ ...editFormData, email: e.target.value })} required />
              </div>
              <div>
                <label style={{ display: 'block', marginBottom: '0.25rem' }}>Roll Number</label>
                <input type="text" className="input" value={editFormData.roll_number} onChange={e => setEditFormData({ ...editFormData, roll_number: e.target.value })} required />
              </div>
              <div>
                <label style={{ display: 'block', marginBottom: '0.25rem' }}>Department</label>
                <select className="input" value={editFormData.department_id} onChange={e => setEditFormData({ ...editFormData, department_id: e.target.value })} required>
                  <option value="">Select Department</option>
                  {departments.map((d) => (
                    <option key={d.id} value={d.id}>{d.name}</option>
                  ))}
                </select>
              </div>
              <div>
                <label style={{ display: 'block', marginBottom: '0.25rem' }}>CGPA</label>
                <input type="number" step="0.01" min="0" max="10" className="input" value={editFormData.cgpa} onChange={e => setEditFormData({ ...editFormData, cgpa: e.target.value })} required />
              </div>
              <div>
                <label style={{ display: 'block', marginBottom: '0.25rem' }}>Graduation Year</label>
                <input type="number" className="input" value={editFormData.graduation_year} onChange={e => setEditFormData({ ...editFormData, graduation_year: e.target.value })} />
              </div>
              <div style={{ display: 'flex', gap: '1rem', justifyContent: 'flex-end', marginTop: '1rem' }}>
                <button type="button" className="btn btn-ghost" onClick={() => setEditingStudent(null)}>Cancel</button>
                <button type="submit" className="btn btn-primary">Save Changes</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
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
