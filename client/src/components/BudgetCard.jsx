/**
 * Tek bir kategori bütçesinin kartı: harcama, ilerleme çubuğu ve uyarı durumu.
 * Props: budget, threshold (uyarı yüzdesi), currency, onEdit(budget), onDelete(budget)
 */
import CategoryBadge from './CategoryBadge.jsx';
import Icon from './Icon.jsx';
import ProgressBar from './ProgressBar.jsx';
import { formatCurrency } from '../utils/formatters.js';

function BudgetCard({ budget, threshold, currency, onEdit, onDelete }) {
  const money = (v) => formatCurrency(v, currency);
  const remaining = budget.amount - budget.spent;
  const exceeded = budget.percent >= 100;
  const nearLimit = !exceeded && budget.percent >= threshold;
  // Üç durum: aşıldı (kırmızı), limite yakın (turuncu), güvenli (yeşil)
  const status = exceeded ? ['pill-danger', 'Exceeded'] : nearLimit ? ['pill-warning', 'Near limit'] : ['pill-success', 'Safe'];

  return (
    <article className="card budget-card">
      <div className="card-header">
        <div className="card-title">
          <CategoryBadge icon={budget.category_icon} color={budget.category_color} />
          <div>
            <strong>{budget.category_name}</strong>
            <small>
              {budget.period === 'monthly' ? 'Monthly' : 'Yearly'} limit
              {budget.monthlyAmount && ` (${money(budget.monthlyAmount)} × 12)`}
            </small>
          </div>
        </div>
        <span className={`pill ${status[0]}`}>{status[1]}</span>
      </div>

      <div className="budget-amounts">
        <div>
          <small className="text-muted">Spent</small>
          <strong>{money(budget.spent)}</strong>
        </div>
        <div className="text-right">
          <small className="text-muted">of {money(budget.amount)}</small>
          <strong>{budget.percent}%</strong>
        </div>
      </div>

      <ProgressBar percent={budget.percent} threshold={threshold} />

      {(exceeded || nearLimit) && (
        <div className={`budget-alert ${status[0]}`}>
          <Icon name="warning" size={15} />{' '}
          {exceeded ? `You are ${money(Math.abs(remaining))} over this limit.` : `Only ${money(remaining)} left (warning at ${threshold}%).`}
        </div>
      )}

      <div className="budget-meta">
        <span className={exceeded ? 'text-danger' : ''}>
          {exceeded ? `${money(Math.abs(remaining))} over` : `Remaining ${money(remaining)}`}
        </span>
        <div className="budget-actions">
          <button className="icon-btn" title="Edit" aria-label="Edit budget" onClick={() => onEdit(budget)}><Icon name="edit" size={16} /></button>
          <button className="icon-btn danger" title="Delete" aria-label="Delete budget" onClick={() => onDelete(budget)}><Icon name="trash" size={16} /></button>
        </div>
      </div>
    </article>
  );
}

export default BudgetCard;
