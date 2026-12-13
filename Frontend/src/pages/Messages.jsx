import { useEffect, useState } from 'react';
import { messagesAPI } from '../services/api';

export default function Messages() {
  const [conversations, setConversations] = useState([]);
  const [selected, setSelected] = useState(null);
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  // The signed-in user is saved by the login code in localStorage
  let me = null;
  try { me = JSON.parse(localStorage.getItem('lf_user')); } catch { /* ignore */ }

  const loadInbox = async () => {
    try {
      const res = await messagesAPI.inbox();
      setConversations(res.data.conversations || []);
    } catch (err) {
      setError(err.response?.data?.message || 'Could not load your messages.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadInbox();
  }, []);

  const loadMessages = async (conv) => {
    const res = await messagesAPI.conversation(conv.item._id, conv.otherUser._id);
    setMessages(res.data.messages || []);
  };

  const openConversation = async (conv) => {
    setSelected(conv);
    setError('');
    try {
      await loadMessages(conv);
      loadInbox(); // refresh the unread counts
    } catch (err) {
      setError(err.response?.data?.message || 'Could not load this conversation.');
    }
  };

  const handleSend = async () => {
    if (!text.trim() || !selected) return;
    try {
      await messagesAPI.send({
        itemId: selected.item._id,
        receiverId: selected.otherUser._id,
        text,
      });
      setText('');
      await loadMessages(selected);
      loadInbox();
    } catch (err) {
      setError(err.response?.data?.message || 'Could not send the message.');
    }
  };

  if (loading) return <div className="loading-spinner">Loading…</div>;

  return (
    <div>
      <h1 className="page-title">Messages</h1>
      {error && <p style={{ color: 'tomato' }}>{error}</p>}

      {conversations.length === 0 ? (
        <p>No messages yet. Open an item and use "Message the poster" to start a conversation.</p>
      ) : (
        <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
          {/* Conversation list */}
          <div style={{ flex: '1 1 260px', maxWidth: '340px' }}>
            {conversations.map((c) => (
              <div
                key={`${c.item._id}-${c.otherUser._id}`}
                onClick={() => openConversation(c)}
                style={{
                  padding: '0.75rem',
                  marginBottom: '0.5rem',
                  borderRadius: '8px',
                  cursor: 'pointer',
                  background:
                    selected &&
                    selected.item._id === c.item._id &&
                    selected.otherUser._id === c.otherUser._id
                      ? 'rgba(255,255,255,0.12)'
                      : 'rgba(255,255,255,0.05)',
                }}
              >
                <strong>{c.otherUser.name}</strong>
                {c.unread > 0 && (
                  <span style={{ marginLeft: '0.5rem', color: 'orange' }}>({c.unread} new)</span>
                )}
                <div style={{ fontSize: '0.85rem', opacity: 0.7 }}>About: {c.item.itemName}</div>
                <div style={{ fontSize: '0.85rem', opacity: 0.7 }}>{c.lastMessage}</div>
              </div>
            ))}
          </div>

          {/* Chat */}
          <div style={{ flex: '2 1 360px' }}>
            {!selected ? (
              <p>Select a conversation to read it.</p>
            ) : (
              <div>
                <h3>
                  {selected.otherUser.name} · {selected.item.itemName}
                </h3>
                <div style={{ maxHeight: '320px', overflowY: 'auto', marginBottom: '0.75rem' }}>
                  {messages.map((m) => {
                    const mine = me && m.sender && String(m.sender._id) === String(me.id);
                    return (
                      <div
                        key={m._id}
                        style={{
                          textAlign: mine ? 'right' : 'left',
                          marginBottom: '0.5rem',
                        }}
                      >
                        <span
                          style={{
                            display: 'inline-block',
                            padding: '0.5rem 0.75rem',
                            borderRadius: '12px',
                            background: mine ? 'rgba(80,160,255,0.25)' : 'rgba(255,255,255,0.1)',
                          }}
                        >
                          {m.text}
                        </span>
                      </div>
                    );
                  })}
                </div>
                <textarea
                  value={text}
                  onChange={(e) => setText(e.target.value)}
                  placeholder="Write a reply"
                  maxLength={1000}
                  rows={3}
                  style={{ width: '100%', boxSizing: 'border-box' }}
                />
                <button onClick={handleSend} disabled={!text.trim()}>
                  Send
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}