/**
 * BudgetAlertBanner.jsx – ana sayfadaki bütçe uyarı şeridi.
 * PROPS: budget, currency, onView() (bütçe sayfasını açar), onClose()
 */
import React from 'react';
import Icon from './Icon.jsx';
import { formatCurrency } from '../utils/formatters.js';

const BudgetAlertBanner = (props) => {
  const budget = props.budget;
  const money = (value) => formatCurrency(value, props.currency);
  const isExceeded = budget.percent >= 100; // limit aşıldı mı

  return (
    <div className="warning-banner" role="alert">
      <span className="banner-icon"><Icon name="warning" /></span>
      <div className="item-info">
        <strong>
          {budget.category_name} budget is {isExceeded ? 'exceeded' : `${budget.percent}% used`}
        </strong>
        <small className="text-muted">
          You have spent {money(budget.spent)} of your {money(budget.amount)} {budget.period} budget.
        </small>
      </div>
      <button className="btn btn-secondary btn-sm" onClick={props.onView}>View budget</button>
      <button className="icon-btn" onClick={props.onClose} aria-label="Dismiss warning"><Icon name="close" /></button>
    </div>
  );
};

export default BudgetAlertBanner;
