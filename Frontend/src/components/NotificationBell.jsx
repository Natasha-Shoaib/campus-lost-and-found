import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { notificationsAPI } from '../services/api';

export default function NotificationBell() {
  const [open, setOpen] = useState(false);
  const [items, setItems] = useState([]);
  const [unread, setUnread] = useState(0);
  const boxRef = useRef(null);
  const navigate = useNavigate();

  const load = async () => {
    try {
      const res = await notificationsAPI.list();
      setItems(res.data.notifications || []);
      setUnread(res.data.unread || 0);
    } catch { /* ignore: the bell just stays as it is */ }
  };

  // Load once, then check again every 30 seconds
  useEffect(() => {
    load();
    const timer = setInterval(load, 30000);
    return () => clearInterval(timer);
  }, []);

  // Close the dropdown when the user clicks outside it
  useEffect(() => {
    const handler = (e) => {
      if (boxRef.current && !boxRef.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const openNotification = async (n) => {
    if (!n.read) {
      try { await notificationsAPI.markRead(n._id); } catch { /* ignore */ }
    }
    setOpen(false);
    if (n.type === 'message') navigate('/messages');
    else if (n.type === 'match') navigate('/matches');
    else if (n.type === 'claim' || n.type === 'claim_update') navigate('/claims');
    load();
  };

  const markAll = async () => {
    try { await notificationsAPI.markAllRead(); } catch { /* ignore */ }
    load();
  };

  return (
    <div ref={boxRef} style={{ marginLeft: 'auto', position: 'relative' }}>
      <button
        onClick={() => { setOpen(!open); if (!open) load(); }}
        title="Notifications"
        style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: '1.2rem', position: 'relative', color: 'inherit' }}
      >
        🔔
        {unread > 0 && (
          <span
            style={{
              position: 'absolute',
              top: '-4px',
              right: '-6px',
              background: 'tomato',
              color: 'white',
              borderRadius: '10px',
              fontSize: '0.65rem',
              padding: '1px 5px',
            }}
          >
            {unread}
          </span>
        )}
      </button>

      {open && (
        <div
          style={{
            position: 'fixed',
            top: '64px',
            left: '16px',
            width: '300px',
            maxHeight: '360px',
            overflowY: 'auto',
            background: '#1a1d27',
            border: '1px solid rgba(255,255,255,0.15)',
            borderRadius: '8px',
            padding: '0.5rem',
            zIndex: 1000,
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0.25rem 0.5rem' }}>
            <strong>Notifications</strong>
            {unread > 0 && (
              <button onClick={markAll} style={{ fontSize: '0.8rem' }}>Mark all read</button>
            )}
          </div>

          {items.length === 0 ? (
            <p style={{ padding: '0.5rem', opacity: 0.7 }}>No notifications yet.</p>
          ) : (
            items.map((n) => (
              <div
                key={n._id}
                onClick={() => openNotification(n)}
                style={{
                  padding: '0.5rem',
                  margin: '0.25rem 0',
                  borderRadius: '6px',
                  cursor: 'pointer',
                  background: n.read ? 'transparent' : 'rgba(80,160,255,0.15)',
                }}
              >
                <div style={{ fontSize: '0.9rem' }}>{n.text}</div>
                <div style={{ fontSize: '0.75rem', opacity: 0.6 }}>
                  {new Date(n.createdAt).toLocaleString()}
                </div>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
}