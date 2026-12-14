/**
 * Card displaying one financial goal, its progress bar, monthly saving plan and actions.
 * Props: goal, currency, onContribute(goal), onEdit(goal), onDelete(goal)
 */
import Button from './Button.jsx';
import ProgressBar from './ProgressBar.jsx';
import { formatCurrency, formatDate } from '../utils/formatters.js';
import { monthlySavingNeeded } from '../utils/goalCalculator.js';

function GoalCard({ goal, currency, onContribute, onEdit, onDelete }) {
  const completed = goal.status === 'completed';
  const plan = monthlySavingNeeded(goal);
  const money = (v) => formatCurrency(v, currency);

  return (
    <article className={`card budget-card ${completed ? 'goal-completed' : ''}`}>
      <div className="card-header">
        <strong>{goal.icon} {goal.title}</strong>
        <span className={`pill ${completed ? 'pill-success' : 'pill-neutral'}`}>
          {completed ? 'Completed' : 'Active'}
        </span>
      </div>

      <div className="budget-amounts">
        <strong>{money(goal.current_amount)}</strong>
        <span className="text-muted"> / {money(goal.target_amount)}</span>
      </div>

      <ProgressBar percent={goal.percent} mode="goal" />

      <div className="budget-meta">
        <small className="text-muted">
          {goal.deadline ? `Deadline: ${formatDate(goal.deadline)}` : 'No deadline'}
        </small>
        <strong>{goal.percent}%</strong>
      </div>

      {completed ? (
        <div className="budget-alert pill-success">🎉 Goal target reached!</div>
      ) : plan?.overdue ? (
        <div className="budget-alert pill-warning">
          ⚠️ Deadline passed ({money(plan.remaining)} left)
        </div>
      ) : plan ? (
        <div className="budget-alert pill-neutral">
          💡 Save <strong>{money(plan.monthlyAmount)} / month</strong> ({plan.monthsLeft} mo left)
        </div>
      ) : null}

      <div className="budget-actions">
        {!completed && (
          <Button className="btn-sm" onClick={() => onContribute(goal)}>+ Add Saving</Button>
        )}
        <Button variant="secondary" className="btn-sm" onClick={() => onEdit(goal)}>Edit</Button>
        <Button variant="danger" className="btn-sm" onClick={() => onDelete(goal)}>Delete</Button>
      </div>
    </article>
  );
}

export default GoalCard;
