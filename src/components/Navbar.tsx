import { NavLink } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export function Navbar() {
  const { user, logout } = useAuth();
  if (!user) return null;

  const dashboardPath = user.role === 'PASSENGER' ? '/passenger' : '/driver';
  const historyPath = '/history';

  return (
    <header className="topbar">
      <div className="brand">
        <span className="brand-mark">R</span>
        Rutas
      </div>
      <nav className="nav-tabs">
        <NavLink
          to={dashboardPath}
          className={({ isActive }) => `nav-tab ${isActive ? 'active' : ''}`}
        >
          Dashboard
        </NavLink>
        <NavLink to={historyPath} className={({ isActive }) => `nav-tab ${isActive ? 'active' : ''}`}>
          Historial
        </NavLink>
      </nav>
      <div className="topbar-right">
        <span className="role-pill">{user.role === 'PASSENGER' ? 'Pasajero' : 'Conductor'}</span>
        <span style={{ fontSize: 13, color: 'var(--text-dim)' }}>{user.firstName}</span>
        <button className="btn btn-ghost" onClick={logout} style={{ padding: '8px 14px' }}>
          Salir
        </button>
      </div>
    </header>
  );
}
