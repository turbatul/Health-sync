import { useEffect, useState } from 'react';
import api from '../api/axios';

export default function Admin() {
  const [users, setUsers] = useState([]);
  const [stats, setStats] = useState(null);

  const fetchData = async () => {
    const [usersRes, statsRes] = await Promise.all([
      api.get('/admin/users'),
      api.get('/admin/stats')
    ]);
    setUsers(usersRes.data);
    setStats(statsRes.data);
  };

  useEffect(() => { fetchData(); }, []);

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this user and all their data?')) return;
    await api.delete(`/admin/users/${id}`);
    fetchData();
  };

  return (
    <div className="container py-4">
      <h3 className="mb-4">Admin Panel</h3>

      {stats && (
        <div className="row g-3 mb-4">
          {[
            ['Total Users', stats.totalUsers],
            ['Total Logs', stats.totalLogs],
            ['Total Goals', stats.totalGoals],
            ['Active Today', stats.activeToday]
          ].map(([label, val]) => (
            <div className="col-md-3" key={label}>
              <div className="card p-3 text-center shadow-sm">
                <div className="text-muted small">{label}</div>
                <div className="fs-3 fw-bold">{val}</div>
              </div>
            </div>
          ))}
        </div>
      )}

      <div className="table-responsive">
        <table className="table table-hover bg-white align-middle">
          <thead className="table-light">
            <tr><th>Name</th><th>Email</th><th>Role</th><th>Joined</th><th></th></tr>
          </thead>
          <tbody>
            {users.map((u) => (
              <tr key={u.id}>
                <td>{u.name}</td>
                <td>{u.email}</td>
                <td><span className={`badge ${u.role === 'admin' ? 'bg-dark' : 'bg-secondary'}`}>{u.role}</span></td>
                <td>{new Date(u.created_at).toLocaleDateString()}</td>
                <td>
                  {u.role !== 'admin' && (
                    <button className="btn btn-sm btn-outline-danger" onClick={() => handleDelete(u.id)}>Delete</button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
