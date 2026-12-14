/** Summary card. Props: title, value, subtitle, icon, variant ('primary' | 'success' | 'danger' | 'warning') */
function StatCard({ title, value, subtitle, icon, variant = 'primary' }) {
  return (
    <article className={`stat-card stat-${variant}`}>
      <div className="stat-title">{title} <span>{icon}</span></div>
      <div className="stat-value">{value}</div>
      {subtitle && <small className="text-muted">{subtitle}</small>}
    </article>
  );
}

export default StatCard;
