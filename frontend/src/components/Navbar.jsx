import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <nav className="navbar navbar-expand-lg navbar-dark bg-primary px-3">
      <Link className="navbar-brand fw-bold" to="/dashboard">HealthSync</Link>
      {user && (
        <div className="d-flex align-items-center gap-3 ms-auto">
          <Link className="nav-link text-white" to="/dashboard">Dashboard</Link>
          <Link className="nav-link text-white" to="/logs">Logs</Link>
          <Link className="nav-link text-white" to="/goals">Goals</Link>
          <Link className="nav-link text-white" to="/profile">Profile</Link>
          {user.role === 'admin' && (
            <Link className="nav-link text-white" to="/admin">Admin</Link>
          )}
          <img
            src={user.profile_picture || 'https://via.placeholder.com/32'}
            alt="avatar"
            className="rounded-circle"
            width="32"
            height="32"
            style={{ objectFit: 'cover' }}
          />
          <button className="btn btn-sm btn-light" onClick={handleLogout}>Logout</button>
        </div>
      )}
    </nav>
  );
}
