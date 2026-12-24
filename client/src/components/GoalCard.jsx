/**
 * GoalCard.jsx – tek bir hedefin kartı. Stilleri: GoalCard.css
 *
 * PROPS:
 *   goal         : hedef bilgisi (title, target_amount, current_amount, percent ...)
 *   currency     : para birimi
 *   onContribute : "Add money" tıklanınca
 *   onEdit       : kalem ikonuna tıklanınca
 *   onDelete     : çöp kutusuna tıklanınca
 */
import React from 'react';
import './GoalCard.css'; // bu karta özel stiller
import Button from './Button.jsx';
import CategoryBadge from './CategoryBadge.jsx';
import Icon from './Icon.jsx';
import ProgressBar from './ProgressBar.jsx';
import { formatCurrency, formatDate } from '../utils/formatters.js';
import { monthlySavingNeeded } from '../utils/goalCalculator.js';

const MILESTONES = [25, 50, 75, 100]; // rozet olarak gösterilen yüzdeler

function GoalCard(props) {
  const goal = props.goal;
  const isCompleted = goal.status === 'completed';
  const plan = monthlySavingNeeded(goal); // son tarihe yetişmek için aylık gereken tutar

  // Tutarı "₺1,250.00" biçimine çevirir
  const money = (value) => formatCurrency(value, props.currency);

  // Kartın ortasındaki mesaj duruma göre seçilir
  let message = null;
  if (isCompleted) {
    message = <div className="budget-alert pill-success">Goal target reached!</div>;
  } else if (plan && plan.overdue) {
    message = (
      <div className="budget-alert pill-warning">
        <Icon name="warning" size={15} /> Deadline passed ({money(plan.remaining)} left)
      </div>
    );
  } else if (plan) {
    message = (
      <div className="budget-alert pill-neutral">
        Save <strong>{money(plan.monthlyAmount)} / month</strong> ({plan.monthsLeft} mo left)
      </div>
    );
  }

  return (
    <article className="card budget-card">
      {/* Üst kısım: simge, ad, son tarih ve durum etiketi */}
      <div className="card-header">
        <div className="card-title">
          <CategoryBadge icon={goal.icon} />
          <div>
            <strong>{goal.title}</strong>
            <small>{goal.deadline ? `Deadline ${formatDate(goal.deadline)}` : 'No deadline'}</small>
          </div>
        </div>
        <span className={`pill ${isCompleted ? 'pill-success' : 'pill-neutral'}`}>
          {isCompleted ? 'Completed' : `${goal.percent}% done`}
        </span>
      </div>

      {/* Biriken ve hedeflenen tutar */}
      <div className="budget-amounts">
        <div>
          <small className="text-muted">Saved</small>
          <strong>{money(goal.current_amount)}</strong>
        </div>
        <div className="text-right">
          <small className="text-muted">Target {money(goal.target_amount)}</small>
          <strong>{goal.percent}%</strong>
        </div>
      </div>

      <ProgressBar percent={goal.percent} mode="goal" />

      {/* Ulaşılan yüzdelerin rozeti renkli görünür */}
      <div className="milestones">
        {MILESTONES.map((step) => (
          <span key={step} className={goal.percent >= step ? 'milestone reached' : 'milestone'}>
            {goal.percent >= step ? '✓ ' : ''}
            {step === 100 ? 'Goal' : `${step}%`}
          </span>
        ))}
      </div>

      {message}

      {/* Alt kısım: kalan tutar ve butonlar */}
      <div className="budget-meta">
        <span>{isCompleted ? 'Fully funded' : `Remaining ${money(goal.target_amount - goal.current_amount)}`}</span>
        <div className="budget-actions">
          <button className="icon-btn" title="Edit" aria-label="Edit goal" onClick={() => props.onEdit(goal)}>
            <Icon name="edit" size={16} />
          </button>
          <button className="icon-btn danger" title="Delete" aria-label="Delete goal" onClick={() => props.onDelete(goal)}>
            <Icon name="trash" size={16} />
          </button>
          {!isCompleted && (
            <Button className="btn-sm" onClick={() => props.onContribute(goal)}>
              <Icon name="plus" size={15} /> Add money
            </Button>
          )}
        </div>
      </div>
    </article>
  );
}

export default GoalCard;
