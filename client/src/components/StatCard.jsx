/**
 * Reusable KPI / summary card shown on the dashboard and reports.
 * Props: title, value, subtitle, icon, variant ('primary' | 'success' | 'danger' | 'info')
 */
function StatCard({ title, value, subtitle, icon, variant = 'primary' }) {
  return (
    <article className={`stat-card stat-${variant}`}>
      <div className="stat-header">
        <span className="stat-title">{title}</span>
        <span className="stat-icon" aria-hidden="true">{icon}</span>
      </div>
      <div className="stat-value">{value}</div>
      {subtitle && <div className="stat-subtitle">{subtitle}</div>}
    </article>
  );
}

export default StatCard;
