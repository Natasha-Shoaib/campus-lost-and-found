import { useEffect, useState } from 'react';
import { claimsAPI } from '../services/api';

const boxStyle = {
  padding: '0.75rem',
  marginBottom: '0.75rem',
  borderRadius: '8px',
  background: 'rgba(255,255,255,0.06)',
};

export default function Claims() {
  const [received, setReceived] = useState([]);
  const [mine, setMine] = useState([]);
  const [notes, setNotes] = useState({});
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  const loadAll = async () => {
    try {
      const [r, m] = await Promise.all([claimsAPI.received(), claimsAPI.mine()]);
      setReceived(r.data.claims || []);
      setMine(m.data.claims || []);
    } catch (err) {
      setError(err.response?.data?.message || 'Could not load your claims.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAll();
  }, []);

  const review = async (claim, decision) => {
    setError('');
    try {
      await claimsAPI.review(claim._id, decision, notes[claim._id] || '');
      await loadAll();
    } catch (err) {
      setError(err.response?.data?.message || 'Could not save your decision.');
    }
  };

  if (loading) return <div className="loading-spinner">Loading…</div>;

  return (
    <div>
      <h1 className="page-title">Claims</h1>
      {error && <p style={{ color: 'tomato' }}>{error}</p>}

      <h2>Claims on items you posted</h2>
      {received.length === 0 ? (
        <p>No claims yet.</p>
      ) : (
        received.map((c) => (
          <div key={c._id} style={boxStyle}>
            <strong>{c.item.itemName}</strong> claimed by <strong>{c.claimant.name}</strong>
            {c.claimant.department ? ` (${c.claimant.department})` : ''}
            <p style={{ margin: '0.5rem 0' }}>"{c.details}"</p>
            <div style={{ opacity: 0.7, fontSize: '0.85rem' }}>
              Status: {c.status}
              {c.reviewNote ? ` · Note: ${c.reviewNote}` : ''}
            </div>
            {c.status === 'pending' && (
              <div style={{ marginTop: '0.5rem' }}>
                <input
                  type="text"
                  placeholder="Optional note to the claimant"
                  maxLength={300}
                  value={notes[c._id] || ''}
                  onChange={(e) => setNotes({ ...notes, [c._id]: e.target.value })}
                  style={{ width: '60%', marginRight: '0.5rem' }}
                />
                <button onClick={() => review(c, 'approved')}>Approve</button>{' '}
                <button onClick={() => review(c, 'rejected')}>Reject</button>
              </div>
            )}
          </div>
        ))
      )}

      <h2 style={{ marginTop: '1.5rem' }}>Claims you made</h2>
      {mine.length === 0 ? (
        <p>You haven't claimed anything yet. Open a found item and use "Claim it".</p>
      ) : (
        mine.map((c) => (
          <div key={c._id} style={boxStyle}>
            <strong>{c.item.itemName}</strong>
            <div style={{ opacity: 0.7, fontSize: '0.85rem' }}>Status: {c.status}</div>
            <p style={{ margin: '0.5rem 0' }}>"{c.details}"</p>
          </div>
        ))
      )}
    </div>
  );
}