/**
 * Ana sayfadaki bütçe uyarı şeridi: limite en çok yaklaşan / aşan bütçeyi gösterir.
 * Props: budget, currency, onView() (bütçe sayfasını açar), onClose()
 */
import Icon from './Icon.jsx';
import { formatCurrency } from '../utils/formatters.js';

function BudgetAlertBanner({ budget, currency, onView, onClose }) {
  const money = (v) => formatCurrency(v, currency);
  const exceeded = budget.percent >= 100;

  return (
    <div className="warning-banner" role="alert">
      <span className="banner-icon"><Icon name="warning" /></span>
      <div className="item-info">
        <strong>
          {budget.category_name} budget is {exceeded ? 'exceeded' : `${budget.percent}% used`}
        </strong>
        <small className="text-muted">
          You have spent {money(budget.spent)} of your {money(budget.amount)} {budget.period} budget.
        </small>
      </div>
      <button className="btn btn-secondary btn-sm" onClick={onView}>View budget</button>
      <button className="icon-btn" onClick={onClose} aria-label="Dismiss warning"><Icon name="close" /></button>
    </div>
  );
}

export default BudgetAlertBanner;
