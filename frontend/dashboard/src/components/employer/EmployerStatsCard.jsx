
function EmployerStatsCard({ title, value, description }) {
  return (
    <div className="employer-stats-card">
      <h4>{title}</h4>

      <h2>{value ?? 0}</h2>

      {description && <p>{description}</p>}
    </div>
  );
}

export default EmployerStatsCard;
