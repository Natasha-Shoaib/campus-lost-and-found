import { useEffect, useState } from 'react';
import { messagesAPI } from '../services/api';

export default function ItemModal({ item, onClose }) {
    const [text, setText] = useState('');
  const [status, setStatus] = useState('');
  const [sending, setSending] = useState(false);
  // Close on Escape key
  useEffect(() => {
    const handler = (e) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [onClose]);

  if (!item) return null;
  
  // The signed-in user is saved by the login code in localStorage
  let currentUser = null;
  try { currentUser = JSON.parse(localStorage.getItem('lf_user')); } catch { /* ignore */ }

  const isOwner =
    currentUser && item.reportedBy && String(item.reportedBy._id) === String(currentUser.id);

  const handleSend = async () => {
    if (!text.trim()) return;
    setSending(true);
    setStatus('');
    try {
      await messagesAPI.send({ itemId: item._id, text });
      setText('');
      setStatus('Message sent! Replies will appear in your Messages inbox.');
    } catch (err) {
      setStatus(err.response?.data?.message || 'Could not send the message.');
    } finally {
      setSending(false);
    }
  };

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
                            <p>{item.reportedBy.name}</p>
              {item.reportedBy.department && <p>{item.reportedBy.department}</p>}
            </div>
            
          )}
        </div>
        
          {item.reportedBy && currentUser && !isOwner && (
            <div className="modal-reporter">
              <h4>Message the poster</h4>
              <textarea
                value={text}
                onChange={(e) => setText(e.target.value)}
                placeholder="Write your message (no phone numbers needed)"
                maxLength={1000}
                rows={3}
                style={{ width: '100%', boxSizing: 'border-box' }}
              />
              <button onClick={handleSend} disabled={sending || !text.trim()}>
                {sending ? 'Sending…' : 'Send message'}
              </button>
              {status && <p>{status}</p>}
            </div>
          )}
      </div>
    </div>
  );
}
