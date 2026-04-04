export default function Spinner({ text = 'Loading…' }) {
  return (
    <div className="loading-spinner">
      <div className="spinner" />
      {text}
    </div>
  );
}
