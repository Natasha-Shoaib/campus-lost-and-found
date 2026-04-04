export default function ItemCard({ item, onClick }) {
  const isLost = item.type === 'lost';
  const formatDate = (d) => new Date(d).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });

  const imageUrl = item.image
    ? item.image.startsWith('http') ? item.image : `/uploads/${item.image}`
    : null;

  return (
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
      </div>
    </div>
  );
}
