import ItemsList from './ItemsList';

export default function LostItems() {
  return (
    <div className="view-enter">
      <div className="view-header">
        <h2>Lost Items</h2>
        <p>Browse all reported lost items on campus</p>
      </div>
      <ItemsList type="lost" />
    </div>
  );
}
