import { useEffect, useState } from 'react';
import { adminAPI } from '../services/api';

const cardStyle = {
  padding: '1rem',
  borderRadius: '8px',
  background: 'rgba(255,255,255,0.06)',
  minWidth: '120px',
};

const cellStyle = { padding: '0.4rem 0.75rem', textAlign: 'left' };

function itemStatus(item) {
  if (item.status === 'resolved') return 'returned';
  return item.matched ? 'matched' : 'open';
}

export default function Admin() {
  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [items, setItems] = useState([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  // The signed-in user is saved by the login code in localStorage
  let me = null;
  try { me = JSON.parse(localStorage.getItem('lf_user')); } catch { /* ignore */ }
  const isAdmin = me && me.role === 'admin';

  const loadAll = async () => {
    try {
      const [s, u, i] = await Promise.all([
        adminAPI.stats(),
        adminAPI.users(),
        adminAPI.items(),
      ]);
      setStats(s.data.stats);
      setUsers(u.data.users || []);
      setItems(i.data.items || []);
    } catch (err) {
      setError(err.response?.data?.message || 'Could not load the admin data.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isAdmin) loadAll();
    else setLoading(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const toggleBlock = async (user) => {
    setError('');
    try {
      await adminAPI.setBlocked(user._id, !user.blocked);
      await loadAll();
    } catch (err) {
      setError(err.response?.data?.message || 'Could not update the user.');
    }
  };

  const removeItem = async (item) => {
    if (!window.confirm(`Delete "${item.itemName}"? This cannot be undone.`)) return;
    setError('');
    try {
      await adminAPI.deleteItem(item._id);
      await loadAll();
    } catch (err) {
      setError(err.response?.data?.message || 'Could not delete the item.');
    }
  };

  if (!isAdmin) return <p>Only administrators can see this page.</p>;
  if (loading) return <div className="loading-spinner">Loading…</div>;

  return (
    <div>
      <h1 className="page-title">Admin Panel</h1>
      {error && <p style={{ color: 'tomato' }}>{error}</p>}

      {stats && (
        <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap', marginBottom: '1.5rem' }}>
          <div style={cardStyle}><strong>{stats.users.total}</strong><div>Users</div></div>
          <div style={cardStyle}><strong>{stats.users.blocked}</strong><div>Blocked</div></div>
          <div style={cardStyle}><strong>{stats.items.total}</strong><div>Posts</div></div>
          <div style={cardStyle}><strong>{stats.items.lost}</strong><div>Lost</div></div>
          <div style={cardStyle}><strong>{stats.items.found}</strong><div>Found</div></div>
          <div style={cardStyle}><strong>{stats.items.open}</strong><div>Open</div></div>
          <div style={cardStyle}><strong>{stats.items.matched}</strong><div>Matched</div></div>
          <div style={cardStyle}><strong>{stats.items.returned}</strong><div>Returned</div></div>
        </div>
      )}

      <h2>Users</h2>
      <div style={{ overflowX: 'auto', marginBottom: '1.5rem' }}>
        <table style={{ borderCollapse: 'collapse', width: '100%' }}>
          <thead>
            <tr>
              <th style={cellStyle}>Name</th>
              <th style={cellStyle}>College ID</th>
              <th style={cellStyle}>Department</th>
              <th style={cellStyle}>Role</th>
              <th style={cellStyle}>Status</th>
              <th style={cellStyle}></th>
            </tr>
          </thead>
          <tbody>
            {users.map((u) => (
              <tr key={u._id}>
                <td style={cellStyle}>{u.name}</td>
                <td style={cellStyle}>{u.collegeId}</td>
                <td style={cellStyle}>{u.department || '—'}</td>
                <td style={cellStyle}>{u.role}</td>
                <td style={cellStyle}>{u.blocked ? 'Blocked' : 'Active'}</td>
                <td style={cellStyle}>
                  {u.role !== 'admin' && (
                    <button onClick={() => toggleBlock(u)}>
                      {u.blocked ? 'Unblock' : 'Block'}
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <h2>All posts</h2>
      <div style={{ overflowX: 'auto' }}>
        <table style={{ borderCollapse: 'collapse', width: '100%' }}>
          <thead>
            <tr>
              <th style={cellStyle}>Item</th>
              <th style={cellStyle}>Type</th>
              <th style={cellStyle}>Status</th>
              <th style={cellStyle}>Posted by</th>
              <th style={cellStyle}></th>
            </tr>
          </thead>
          <tbody>
            {items.map((it) => (
              <tr key={it._id}>
                <td style={cellStyle}>{it.itemName}</td>
                <td style={cellStyle}>{it.type}</td>
                <td style={cellStyle}>{itemStatus(it)}</td>
                <td style={cellStyle}>{it.reportedBy?.name || '—'}</td>
                <td style={cellStyle}>
                  <button onClick={() => removeItem(it)}>Delete</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}