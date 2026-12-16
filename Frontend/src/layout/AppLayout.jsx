import { Outlet, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../components/ToastContext';
import { authAPI, itemsAPI } from '../services/api';
import { useState, useEffect } from 'react';
import NotificationBell from '../components/NotificationBell';

const navItems = [
  { path: '/dashboard',    icon: '⬡', label: 'Dashboard' },
  { path: '/report-lost',  icon: '◌', label: 'Report Lost' },
  { path: '/report-found', icon: '◉', label: 'Report Found' },
  { path: '/lost-items',   icon: '▽', label: 'Lost Items' },
  { path: '/found-items',  icon: '△', label: 'Found Items' },
  { path: '/matches',      icon: '⟡', label: 'Matches' },
    { path: '/messages',     icon: '✉', label: 'Messages' },
      { path: '/claims',       icon: '✔', label: 'Claims' },
];

export default function AppLayout() {
  const { user, logout } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const [matchCount, setMatchCount] = useState(0);

  // Load match count for badge
  useEffect(() => {
    itemsAPI.getMatches()
      .then((res) => setMatchCount(res.data.matches?.length || 0))
      .catch(() => {});
  }, [location.pathname]);

  const handleLogout = async () => {
    try {
      await authAPI.logout();
    } catch { /* ignore */ }
    logout();
    toast.info('Signed out', 'See you next time!');
    navigate('/login');
  };

  const initials = user?.name
    ? user.name.split(' ').map((w) => w[0]).join('').toUpperCase().slice(0, 2)
    : '?';

  return (
    <div className="app-layout">
      {/* ── Sidebar ── */}
      <aside className="sidebar">
        <div className="sidebar-brand">
          <span className="brand-icon-sm">◈</span>
          <span>Lost &amp; Found</span>
                    <NotificationBell />
        </div>

        <nav className="sidebar-nav">
                   {[...navItems, ...(user?.role === 'admin' ? [{ path: '/admin', icon: '⚙', label: 'Admin' }] : [])].map((item) => (

            <button
              key={item.path}
              className={`nav-item ${location.pathname === item.path ? 'active' : ''}`}
              onClick={() => navigate(item.path)}
            >
              <span className="nav-icon">{item.icon}</span>
              {item.label}
              {item.path === '/matches' && matchCount > 0 && (
                <span className="match-badge">{matchCount}</span>
              )}
            </button>
          ))}
        </nav>

        <div className="sidebar-user">
          <div className="user-avatar">{initials}</div>
          <div className="user-info">
            <div className="user-name">{user?.name || 'User'}</div>
            <div className="user-id">{user?.collegeId || '—'}</div>
          </div>
          <button className="logout-btn" onClick={handleLogout} title="Logout">⏻</button>
        </div>
      </aside>

      {/* ── Main content ── */}
      <main className="main-content">
        <Outlet />
      </main>
    </div>
  );
}
