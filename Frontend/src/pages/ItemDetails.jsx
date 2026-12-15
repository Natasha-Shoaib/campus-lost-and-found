import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { itemsAPI } from '../services/api';

export default function ItemDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [item, setItem] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const res = await itemsAPI.getById(id);
        if (!cancelled) setItem(res.data.item || res.data);
      } catch (err) {
        if (!cancelled) setError(err.response?.data?.message || 'Could not load this item.');
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => { cancelled = true; };
  }, [id]);

  if (loading) return <div className="loading-spinner"><div className="spinner" />Loading…</div>;

  if (error || !item) {
    return (
      <div>
        <button type="button" onClick={() => navigate(-1)}>← Back</button>
        <p style={{ color: 'tomato' }}>{error || 'Item not found.'}</p>
      </div>
    );
  }

  const isLost = item.type === 'lost';
  const imageUrl = item.image
    ? item.image.startsWith('http') ? item.image : `/uploads/${item.image}`
    : null;
  const fmt = (d) => new Date(d).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' });

  return (
    <div style={{ maxWidth: 720 }}>
      <button type="button" onClick={() => navigate(-1)} style={{ marginBottom: 16 }}>← Back</button>

      <h1 style={{ marginBottom: 4 }}>{item.itemName}</h1>
      <p style={{ opacity: 0.7, marginTop: 0 }}>
        {isLost ? 'Lost item' : 'Found item'} · Status: {item.status}
        {item.matched ? ' · Matched' : ''}
      </p>

      {imageUrl && (
        <img src={imageUrl} alt={item.itemName} style={{ maxWidth: '100%', maxHeight: 360, borderRadius: 12, margin: '12px 0' }} />
      )}

      <h3>Description</h3>
      <p>{item.description}</p>

      <h3>Details</h3>
      <p>📍 {item.location}</p>
      <p>📅 {fmt(item.date)}</p>
      {item.reportedBy && (
        <p>👤 Reported by {item.reportedBy.name}{item.reportedBy.department ? ` (${item.reportedBy.department})` : ''}</p>
      )}
    </div>
  );
}