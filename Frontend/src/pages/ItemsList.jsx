import { useState, useEffect, useCallback } from 'react';
import { itemsAPI } from '../services/api';
import ItemCard from '../components/ItemCard';
import ItemModal from '../components/ItemModal';
import Spinner from '../components/Spinner';
import { useNavigate } from 'react-router-dom';

export default function ItemsList({ type }) {
  const isLost = type === 'lost';
  const navigate = useNavigate();
  const [items, setItems] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [selectedItem, setSelectedItem] = useState(null);
  const [total, setTotal] = useState(0);

  const fetchItems = useCallback(async (searchTerm = '') => {
    setLoading(true);
    try {
      const apiFn = isLost ? itemsAPI.getLost : itemsAPI.getFound;
      const res = await apiFn({ search: searchTerm, limit: 50 });
      setItems(res.data.items || []);
      setTotal(res.data.total || 0);
    } catch (err) {
      console.error('Fetch items error:', err);
    } finally {
      setLoading(false);
    }
  }, [isLost]);

  // Initial load
  useEffect(() => {
    fetchItems();
  }, [fetchItems]);

  // Debounced search
  useEffect(() => {
    const timer = setTimeout(() => fetchItems(search), 400);
    return () => clearTimeout(timer);
  }, [search, fetchItems]);

  return (
    <>
      <div className="list-controls">
        <input
          type="text"
          className="search-input"
          placeholder="🔍  Search by name, location…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <button className="btn-refresh" onClick={() => fetchItems(search)}>
          ↻ Refresh
        </button>
      </div>

      {loading ? (
        <Spinner />
      ) : items.length === 0 ? (
        <div className="empty-state">
          <div className="empty-icon">{isLost ? '◌' : '◉'}</div>
          <p>{search ? `No results for "${search}"` : `No ${type} items reported yet`}</p>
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

      {selectedItem && (
        <ItemModal item={selectedItem} onClose={() => setSelectedItem(null)} />
      )}
    </>
  );
}
