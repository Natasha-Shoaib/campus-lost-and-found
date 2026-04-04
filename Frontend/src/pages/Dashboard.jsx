import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { itemsAPI } from '../services/api';
import ItemModal from '../components/ItemModal';
import Spinner from '../components/Spinner';

export default function Dashboard() {
  const [stats, setStats] = useState({ lost: '—', found: '—', matches: '—' });
  const [recentLost, setRecentLost] = useState([]);
  const [recentFound, setRecentFound] = useState([]);
  const [selectedItem, setSelectedItem] = useState(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    loadDashboard();
  }, []);

  const loadDashboard = async () => {
    setLoading(true);
    try {
      const [statsRes, lostRes, foundRes] = await Promise.all([
        itemsAPI.getStats(),
        itemsAPI.getLost({ limit: 5 }),
        itemsAPI.getFound({ limit: 5 }),
      ]);
      setStats(statsRes.data.stats);
      setRecentLost(lostRes.data.items || []);
      setRecentFound(foundRes.data.items || []);
    } catch (err) {
      console.error('Dashboard load error:', err);
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (d) =>
    new Date(d).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });

  if (loading) return <Spinner text="Loading dashboard…" />;

  return (
    <div className="view-enter">
      <div className="view-header">
        <h2>Dashboard</h2>
        <p>Overview of all campus lost &amp; found activity</p>
      </div>

      {/* Stats */}
      <div className="stats-grid">
        <div className="stat-card lost-stat">
          <div className="stat-num">{stats.lost}</div>
          <div className="stat-label">Items Lost</div>
          <div className="stat-icon">◌</div>
        </div>
        <div className="stat-card found-stat">
          <div className="stat-num">{stats.found}</div>
          <div className="stat-label">Items Found</div>
          <div className="stat-icon">◉</div>
        </div>
        <div className="stat-card match-stat">
          <div className="stat-num">{stats.matches}</div>
          <div className="stat-label">Matches</div>
          <div className="stat-icon">⟡</div>
        </div>
      </div>

      {/* Recent lists */}
      <div className="recent-grid">
        <div className="recent-section">
          <h3>
            Recently Lost
            <button className="section-link" onClick={() => navigate('/lost-items')}>
              View All →
            </button>
          </h3>
          <div className="mini-list">
            {recentLost.length === 0 && (
              <div style={{ color: 'var(--text-3)', fontSize: '0.85rem' }}>No lost items yet</div>
            )}
            {recentLost.map((item) => (
              <div key={item._id} className="mini-item" onClick={() => setSelectedItem(item)}>
                <div className="mini-dot lost-dot" />
                <span className="mini-name">{item.itemName}</span>
                <span className="mini-date">{formatDate(item.date)}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="recent-section">
          <h3>
            Recently Found
            <button className="section-link" onClick={() => navigate('/found-items')}>
              View All →
            </button>
          </h3>
          <div className="mini-list">
            {recentFound.length === 0 && (
              <div style={{ color: 'var(--text-3)', fontSize: '0.85rem' }}>No found items yet</div>
            )}
            {recentFound.map((item) => (
              <div key={item._id} className="mini-item" onClick={() => setSelectedItem(item)}>
                <div className="mini-dot found-dot" />
                <span className="mini-name">{item.itemName}</span>
                <span className="mini-date">{formatDate(item.date)}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {selectedItem && <ItemModal item={selectedItem} onClose={() => setSelectedItem(null)} />}
    </div>
  );
}
