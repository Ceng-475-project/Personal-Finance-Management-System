/**
 * BudgetCard.jsx – tek bir kategori bütçesinin kartı.
 * PROPS: budget, threshold (uyarı yüzdesi), currency, onEdit, onDelete
 */
import React from 'react';
import CategoryBadge from './CategoryBadge.jsx';
import Icon from './Icon.jsx';
import ProgressBar from './ProgressBar.jsx';
import { formatCurrency } from '../utils/formatters.js';

const BudgetCard = (props) => {
  const budget = props.budget;
  const money = (value) => formatCurrency(value, props.currency);
  const remaining = budget.amount - budget.spent; // kalan (eksi ise limit aşılmış)

  // Üç durum: aşıldı (kırmızı), limite yakın (turuncu), güvenli (yeşil)
  const isExceeded = budget.percent >= 100;
  const isNearLimit = !isExceeded && budget.percent >= props.threshold;
  let statusClass = 'pill-success';
  let statusText = 'Safe';
  if (isExceeded) {
    statusClass = 'pill-danger';
    statusText = 'Exceeded';
  } else if (isNearLimit) {
    statusClass = 'pill-warning';
    statusText = 'Near limit';
  }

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
        <span className={`pill ${statusClass}`}>{statusText}</span>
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

      <ProgressBar percent={budget.percent} threshold={props.threshold} />

      {/* Uyarı sadece limite yakın veya aşılmışsa görünür */}
      {(isExceeded || isNearLimit) && (
        <div className={`budget-alert ${statusClass}`}>
          <Icon name="warning" size={15} />{' '}
          {isExceeded ? `You are ${money(-remaining)} over this limit.` : `Only ${money(remaining)} left (warning at ${props.threshold}%).`}
        </div>
      )}

      <div className="budget-meta">
        <span className={isExceeded ? 'text-danger' : ''}>
          {isExceeded ? `${money(-remaining)} over` : `Remaining ${money(remaining)}`}
        </span>
        <div className="budget-actions">
          <button className="icon-btn" title="Edit" aria-label="Edit budget" onClick={() => props.onEdit(budget)}><Icon name="edit" size={16} /></button>
          <button className="icon-btn danger" title="Delete" aria-label="Delete budget" onClick={() => props.onDelete(budget)}><Icon name="trash" size={16} /></button>
        </div>
      </div>
    </article>
  );
};

export default BudgetCard;
