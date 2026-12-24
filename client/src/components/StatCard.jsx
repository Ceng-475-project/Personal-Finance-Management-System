/**
 * Özet kartı.
 * Props: title, value, subtitle, icon (Icon adı), variant ('primary' | 'success' | 'danger' | 'warning'),
 *        children (kartın altına eklenecek içerik, örn. mini grafik)
 */
import Icon from './Icon.jsx';
import Money from './Money.jsx';

function StatCard({ title, value, subtitle, icon, variant = 'primary', children }) {
  return (
    <article className={`stat-card stat-${variant}`}>
      <div className="stat-title">
        {title}
        {icon && <span className="stat-icon"><Icon name={icon} /></span>}
      </div>
      <div className="stat-value"><Money value={value} /></div>
      {subtitle && <small className="text-muted">{subtitle}</small>}
      {children}
    </article>
  );
}

export default StatCard;
