import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { itemsAPI, messagesAPI, claimsAPI } from '../services/api';
export default function ItemDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [item, setItem] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
    const [text, setText] = useState('');
  const [status, setStatus] = useState('');
  const [sending, setSending] = useState(false);
  const [claimText, setClaimText] = useState('');
  const [claimStatus, setClaimStatus] = useState('');
  const [claiming, setClaiming] = useState(false);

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

  const handleClaim = async () => {
    if (claimText.trim().length < 10) {
      setClaimStatus('Please describe the item in at least 10 characters.');
      return;
    }
    setClaiming(true);
    setClaimStatus('');
    try {
      await claimsAPI.create(item._id, claimText);
      setClaimText('');
      setClaimStatus('Claim submitted! The poster will review it, and you will get a notification.');
    } catch (err) {
      setClaimStatus(err.response?.data?.message || 'Could not submit the claim.');
    } finally {
      setClaiming(false);
    }
  };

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

      {item.reportedBy && currentUser && !isOwner && (
        <div style={{ marginTop: 24 }}>
          <h3>Message the poster</h3>
          <textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Write your message (no phone numbers needed)"
            maxLength={1000}
            rows={3}
            style={{ width: '100%', boxSizing: 'border-box', marginBottom: 8 }}
          />
          <button type="button" onClick={handleSend} disabled={sending || !text.trim()}>
            {sending ? 'Sending…' : 'Send message'}
          </button>
          {status && <p>{status}</p>}
        </div>
      )}

      {item.type === 'found' && item.status === 'active' && item.reportedBy && currentUser && !isOwner && (
        <div style={{ marginTop: 24 }}>
          <h3>Is this your item? Claim it</h3>
          <textarea
            value={claimText}
            onChange={(e) => setClaimText(e.target.value)}
            placeholder="Prove it is yours: describe unique marks, contents, colour, stickers or anything only the owner would know"
            maxLength={1000}
            rows={4}
            style={{ width: '100%', boxSizing: 'border-box', marginBottom: 8 }}
          />
          <button type="button" onClick={handleClaim} disabled={claiming || claimText.trim().length < 10}>
            {claiming ? 'Submitting…' : 'Submit claim'}
          </button>
          {claimStatus && <p>{claimStatus}</p>}
        </div>
      )}

    </div>
  );
}