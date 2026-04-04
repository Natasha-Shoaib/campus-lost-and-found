import ItemsList from './ItemsList';

export default function FoundItems() {
  return (
    <div className="view-enter">
      <div className="view-header">
        <h2>Found Items</h2>
        <p>Browse all reported found items on campus</p>
      </div>
      <ItemsList type="found" />
    </div>
  );
}
