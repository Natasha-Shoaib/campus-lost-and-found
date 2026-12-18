import { useState, useEffect } from 'react';
import { itemsAPI } from '../services/api';

// Same values as the category enum in Backend/src/models/item.model.js
const CATEGORIES = [
  { value: 'electronics', label: 'Electronics' },
  { value: 'documents', label: 'Documents' },
  { value: 'bags', label: 'Bags' },
  { value: 'keys', label: 'Keys' },
  { value: 'clothing', label: 'Clothing' },
  { value: 'other', label: 'Other' },
];

export default function ItemCard({ item: initialItem, onClick, onChanged }) {
  const [item, setItem] = useState(initialItem);
  const [deleted, setDeleted] = useState(false);
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({});

  useEffect(() => { setItem(initialItem); }, [initialItem]);

  if (deleted) return null;

  const isLost = item.type === 'lost';
  const formatDate = (d) => new Date(d).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });

  const imageUrl = item.image
    ? item.image.startsWith('http') ? item.image : `/uploads/${item.image}`
    : null;

  // Who is logged in? (api.js stores the user under 'lf_user')
  let currentUser = null;
  try { currentUser = JSON.parse(localStorage.getItem('lf_user')); } catch (e) { /* ignore */ }
  const currentUserId = currentUser?._id || currentUser?.id;
  const ownerId = item.reportedBy?._id || item.reportedBy;
  const isOwner = currentUserId && ownerId && String(currentUserId) === String(ownerId);
  const canEdit = isOwner && item.status !== 'resolved';

  const openEdit = (e) => {
    e.stopPropagation();
    setForm({
      itemName: item.itemName,
      description: item.description,
      category: item.category || 'other',
      location: item.location,
      date: new Date(item.date).toISOString().slice(0, 10),
    });
    setEditing(true);
  };

  const handleDelete = async (e) => {
    e.stopPropagation();
    if (!window.confirm('Delete this post? This cannot be undone.')) return;
    try {
      await itemsAPI.remove(item._id);
      setDeleted(true);
      if (onChanged) onChanged();
    } catch (err) {
      alert(err.response?.data?.message || 'Could not delete the post.');
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    setSaving(true);
    try {
      const res = await itemsAPI.update(item._id, form);
      setItem(res.data.item);
      setEditing(false);
      if (onChanged) onChanged();
    } catch (err) {
      alert(err.response?.data?.message || 'Could not save changes.');
    } finally {
      setSaving(false);
    }
  };

  const field = { display: 'block', width: '100%', margin: '6px 0 12px', padding: 8, boxSizing: 'border-box' };

  return (
    <>
      <div className={`item-card ${isLost ? 'lost-card' : 'found-card'}`} onClick={() => onClick(item)}>
        <div className="item-img">
          {imageUrl
            ? <img src={imageUrl} alt={item.itemName} />
            : <div className="item-img-placeholder">{isLost ? '◌' : '◉'}</div>
          }
          <span className={`item-type-badge ${isLost ? 'badge-lost' : 'badge-found'}`}>
            {item.type}
          </span>
        </div>
        <div className="item-body">
          <div className="item-name">{item.itemName}</div>
          <div className="item-desc">{item.description}</div>
          <div className="item-meta">
            <div className="meta-row">
              <span className="meta-icon">📍</span>
              {item.location}
            </div>
            <div className="meta-row">
              <span className="meta-icon">📅</span>
              {formatDate(item.date)}
            </div>
            {item.reportedBy && (
              <div className="meta-row">
                <span className="meta-icon">👤</span>
                {item.reportedBy.name}
              </div>
            )}
          </div>

          {isOwner && (
            <div style={{ display: 'flex', gap: 8, marginTop: 12 }}>
              {canEdit && <button type="button" onClick={openEdit}>Edit</button>}
              <button type="button" onClick={handleDelete}>Delete</button>
            </div>
          )}
        </div>
      </div>

      {editing && (
        <div
          onClick={(e) => { e.stopPropagation(); setEditing(false); }}
          style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.6)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 }}
        >
          <form
            onClick={(e) => e.stopPropagation()}
            onSubmit={handleSave}
            style={{ background: '#1a1d29', color: '#fff', padding: 24, borderRadius: 12, width: 380, maxWidth: '90%' }}
          >
            <h3 style={{ marginTop: 0 }}>Edit post</h3>
            <label>Item name
              <input style={field} value={form.itemName} onChange={(e) => setForm({ ...form, itemName: e.target.value })} required />
            </label>
            <label>Description
              <textarea style={field} rows={3} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} required />
            </label>
            <label>Category
              <select style={field} value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} required>
                {CATEGORIES.map((c) => (
                  <option key={c.value} value={c.value}>{c.label}</option>
                ))}
              </select>
            </label>
            <label>Location
              <input style={field} value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} required />
            </label>
            <label>Date
              <input style={field} type="date" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} required />
            </label>
            <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
              <button type="button" onClick={() => setEditing(false)}>Cancel</button>
              <button type="submit" disabled={saving}>{saving ? 'Saving...' : 'Save'}</button>
            </div>
          </form>
        </div>
      )}
    </>
  );
}