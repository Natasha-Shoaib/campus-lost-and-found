import ReportForm from './ReportForm';

export default function ReportLost() {
  return (
    <div className="view-enter">
      <div className="view-header">
        <h2>Report a Lost Item</h2>
        <p>Fill in the details of the item you've lost</p>
      </div>
      <ReportForm type="lost" />
    </div>
  );
}
