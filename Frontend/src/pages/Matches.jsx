import { useState, useEffect } from 'react';
import { itemsAPI } from '../services/api';
import Spinner from '../components/Spinner';

// Colour of the score badge: strong matches green, weaker ones amber
const scoreColor = (score) => (score >= 80 ? 'var(--accent-found)' : 'var(--accent-match)');

export default function Matches() {
  const [matches, setMatches] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    itemsAPI.getMatches()
      .then((res) => setMatches(res.data.matches || []))
      .catch((err) => console.error('Matches error:', err))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <Spinner text="Finding matches…" />;

  // One entry per lost/found pair, best score first
  const pairs = matches
    .flatMap(({ lostItem, foundMatches }) =>
      foundMatches.map((foundItem) => ({ lostItem, foundItem, score: foundItem.matchScore ?? 0 }))
    )
    .sort((a, b) => b.score - a.score);

  return (
    <div className="view-enter">
      <div className="view-header">
        <h2>Potential Matches</h2>
        <p>Lost items that may match found items</p>
      </div>

      {pairs.length === 0 ? (
        <div className="empty-state">
          <div className="empty-icon">⟡</div>
          <p>No matches found yet</p>
        </div>
      ) : (
        pairs.map(({ lostItem, foundItem, score }) => (
          <div key={`${lostItem._id}-${foundItem._id}`} className="match-group">
            <div
              className="match-label"
              style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}
            >
              <span>⟡ Potential Match</span>
              {foundItem.matchScore !== undefined && (
                <span
                  style={{
                    color: scoreColor(score),
                    border: `1px solid ${scoreColor(score)}`,
                    borderRadius: 999,
                    padding: '2px 10px',
                    fontSize: '0.85em',
                    fontWeight: 600,
                  }}
                >
                  {score}% match
                </span>
              )}
            </div>
            <div className="match-pair">
              {/* Lost item */}
              <div className="match-mini-card">
                <h4>
                  <span style={{ color: 'var(--accent-lost)' }}>◌ LOST</span>{' '}
                  {lostItem.itemName}
                </h4>
                <p>{lostItem.description}</p>
                <p className="match-contact">
                  📍 {lostItem.location}
                </p>
                {lostItem.reportedBy && (
                  <p className="match-contact">
                    Posted by: <span>{lostItem.reportedBy.name}</span>
                  </p>
                )}
              </div>

              <div className="match-arrow">⟷</div>

              {/* Found item */}
              <div className="match-mini-card">
                <h4>
                  <span style={{ color: 'var(--accent-found)' }}>◉ FOUND</span>{' '}
                  {foundItem.itemName}
                </h4>
                <p>{foundItem.description}</p>
                <p className="match-contact">
                  📍 {foundItem.location}
                </p>
                {foundItem.reportedBy && (
                  <p className="match-contact">
                    Posted by: <span>{foundItem.reportedBy.name}</span>
                  </p>
                )}
              </div>
            </div>
          </div>
        ))
      )}
    </div>
  );
}