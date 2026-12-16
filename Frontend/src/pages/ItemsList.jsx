import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { itemsAPI } from '../services/api';
import ItemCard from '../components/ItemCard';
import Spinner from '../components/Spinner';
import { CAMPUS_LOCATIONS } from '../utils/locations';

export default function ItemsList({ type }) {
  const isLost = type === 'lost';
  const navigate = useNavigate();
  const [items, setItems] = useState([]);
  const [search, setSearch] = useState('');
  const [location, setLocation] = useState('');
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const [loading, setLoading] = useState(true);
  const [total, setTotal] = useState(0);

  const hasFilters = search || location || from || to;

  const fetchItems = useCallback(async () => {
    setLoading(true);
    try {
      const apiFn = isLost ? itemsAPI.getLost : itemsAPI.getFound;
      const params = { limit: 50 };
      if (search.trim()) params.search = search.trim();
      if (location) params.location = location;
      if (from) params.from = from;
      if (to) params.to = to;

      const res = await apiFn(params);
      setItems(res.data.items || []);
      setTotal(res.data.total || 0);
    } catch (err) {
      console.error('Fetch items error:', err);
    } finally {
      setLoading(false);
    }
  }, [isLost, search, location, from, to]);

  // Load on mount and whenever a filter changes (short delay so typing isn't spammy)
  useEffect(() => {
    const timer = setTimeout(fetchItems, 400);
    return () => clearTimeout(timer);
  }, [fetchItems]);

  const clearFilters = () => {
    setSearch('');
    setLocation('');
    setFrom('');
    setTo('');
  };

  const small = { fontSize: '0.78rem', opacity: 0.7, display: 'flex', flexDirection: 'column', gap: 4 };

  return (
    <>
      <div className="list-controls">
        <input
          type="text"
          className="search-input"
          placeholder="🔍  Search by name, description…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <button className="btn-refresh" onClick={fetchItems}>
          ↻ Refresh
        </button>
      </div>

      <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', alignItems: 'flex-end', margin: '12px 0 16px' }}>
        <label style={small}>
          Location
          <select value={location} onChange={(e) => setLocation(e.target.value)}>
            <option value="">All locations</option>
            {CAMPUS_LOCATIONS.map((loc) => (
              <option key={loc} value={loc}>{loc}</option>
            ))}
          </select>
        </label>

        <label style={small}>
          From
          <input type="date" value={from} max={to || undefined} onChange={(e) => setFrom(e.target.value)} />
        </label>

        <label style={small}>
          To
          <input type="date" value={to} min={from || undefined} onChange={(e) => setTo(e.target.value)} />
        </label>

        {hasFilters && (
          <button type="button" onClick={clearFilters}>Clear filters</button>
        )}
      </div>

      {loading ? (
        <Spinner />
      ) : items.length === 0 ? (
        <div className="empty-state">
          <div className="empty-icon">{isLost ? '◌' : '◉'}</div>
          <p>{hasFilters ? 'No items match these filters' : `No ${type} items reported yet`}</p>
        </div>
      ) : (
        <>
          <div style={{ marginBottom: 12, color: 'var(--text-3)', fontSize: '0.82rem' }}>
            Showing {items.length} of {total} items
          </div>
          <div className="items-grid">
            {items.map((item) => (
              <ItemCard key={item._id} item={item} onClick={(i) => navigate(`/items/${i._id}`)} />
            ))}
          </div>
        </>
      )}
          </>
  );
}