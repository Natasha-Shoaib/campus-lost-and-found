import { useState, useEffect } from 'react';
import { itemsAPI } from '../services/api';
import Spinner from '../components/Spinner';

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

  return (
    <div className="view-enter">
      <div className="view-header">
        <h2>Potential Matches</h2>
        <p>Lost items that may match found items</p>
      </div>

      {matches.length === 0 ? (
        <div className="empty-state">
          <div className="empty-icon">⟡</div>
          <p>No matches found yet</p>
        </div>
      ) : (
        matches.map(({ lostItem, foundMatches }) =>
          foundMatches.map((foundItem) => (
            <div key={`${lostItem._id}-${foundItem._id}`} className="match-group">
              <div className="match-label">⟡ Potential Match</div>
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
                      Contact: <span>{lostItem.reportedBy.name}</span> ·{' '}
                      <span>{lostItem.reportedBy.email}</span>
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
                      Contact: <span>{foundItem.reportedBy.name}</span> ·{' '}
                      <span>{foundItem.reportedBy.email}</span>
                    </p>
                  )}
                </div>
              </div>
            </div>
          ))
        )
      )}
    </div>
  );
}
