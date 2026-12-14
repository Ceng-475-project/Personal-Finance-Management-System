/**
 * Card showing one category budget, its spending progress and warning state.
 * Props: budget, threshold, currency, onEdit(budget), onDelete(budget)
 */
import Button from './Button.jsx';
import ProgressBar from './ProgressBar.jsx';
import { formatCurrency } from '../utils/formatters.js';

function BudgetCard({ budget, threshold, currency, onEdit, onDelete }) {
  const remaining = budget.amount - budget.spent;
  const exceeded = budget.percent >= 100;
  const nearLimit = !exceeded && budget.percent >= threshold;

  return (
    <article className={`card budget-card ${exceeded ? 'budget-exceeded' : nearLimit ? 'budget-near' : ''}`}>
      <div className="card-header">
        <span className="cat-pill" style={{ background: `${budget.category_color}22`, color: budget.category_color }}>
          {budget.category_icon} {budget.category_name}
        </span>
        <span className="pill pill-neutral">{budget.period}</span>
      </div>

      <div className="budget-amounts">
        <strong>{formatCurrency(budget.spent, currency)}</strong>
        <span className="text-muted"> / {formatCurrency(budget.amount, currency)}</span>
      </div>

      <ProgressBar percent={budget.percent} threshold={threshold} />

      <div className="budget-meta">
        <small className={exceeded ? 'text-danger' : 'text-muted'}>
          {exceeded
            ? `Over budget by ${formatCurrency(Math.abs(remaining), currency)}`
            : `${formatCurrency(remaining, currency)} remaining`}
        </small>
        <strong>{budget.percent}%</strong>
      </div>

      {(exceeded || nearLimit) && (
        <div className={`budget-alert ${exceeded ? 'pill-danger' : 'pill-warning'}`}>
          {exceeded ? '⚠️ Budget limit exceeded!' : `⚠️ Approaching limit (${threshold}%+)`}
        </div>
      )}

      <div className="budget-actions">
        <Button variant="secondary" className="btn-sm" onClick={() => onEdit(budget)}>Edit</Button>
        <Button variant="danger" className="btn-sm" onClick={() => onDelete(budget)}>Delete</Button>
      </div>
    </article>
  );
}

export default BudgetCard;
