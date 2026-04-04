import ReportForm from './ReportForm';

export default function ReportFound() {
  return (
    <div className="view-enter">
      <div className="view-header">
        <h2>Report a Found Item</h2>
        <p>Help reunite someone with their belongings</p>
      </div>
      <ReportForm type="found" />
    </div>
  );
}
