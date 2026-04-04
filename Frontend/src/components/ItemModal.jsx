import { useEffect } from 'react';

export default function ItemModal({ item, onClose }) {
  // Close on Escape key
  useEffect(() => {
    const handler = (e) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [onClose]);

  if (!item) return null;

  const isLost = item.type === 'lost';
  const formatDate = (d) => new Date(d).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });

  // Resolve image URL — supports ImageKit URLs and local uploads
  const imageUrl = item.image
    ? item.image.startsWith('http') ? item.image : `/uploads/${item.image}`
    : null;

  return (
    <div className="modal-overlay" onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="modal-card">
        <button className="modal-close" onClick={onClose}>✕</button>

        {imageUrl
          ? <img className="modal-img" src={imageUrl} alt={item.itemName} />
          : (
            <div className="modal-img-placeholder">
              {isLost ? '◌' : '◉'}
            </div>
          )
        }

        <div className="modal-body">
          <div className="modal-type-badge">
            <span className={`item-type-badge ${isLost ? 'badge-lost' : 'badge-found'}`}>
              {item.type}
            </span>
          </div>
          <div className="modal-title">{item.itemName}</div>
          <div className="modal-desc">{item.description}</div>

          <div className="modal-details">
            <div className="modal-detail">
              <span>📍</span>
              <span><strong>Location:</strong> {item.location}</span>
            </div>
            <div className="modal-detail">
              <span>📅</span>
              <span><strong>Date:</strong> {formatDate(item.date)}</span>
            </div>
            <div className="modal-detail">
              <span>🕒</span>
              <span><strong>Reported:</strong> {formatDate(item.createdAt)}</span>
            </div>
          </div>

          {item.reportedBy && (
            <div className="modal-reporter">
              <h4>Reported by</h4>
              <p>{item.reportedBy.name} · {item.reportedBy.collegeId}</p>
              <p>{item.reportedBy.email}</p>
              {item.reportedBy.department && <p>{item.reportedBy.department}</p>}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
