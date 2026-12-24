/**
 * Tek bir finansal hedefin kartı: ilerleme, kilometre taşları, aylık birikim planı ve işlemler.
 * Props: goal, currency, onContribute(goal), onEdit(goal), onDelete(goal)
 */
import Button from './Button.jsx';
import CategoryBadge from './CategoryBadge.jsx';
import Icon from './Icon.jsx';
import ProgressBar from './ProgressBar.jsx';
import { formatCurrency, formatDate } from '../utils/formatters.js';
import { monthlySavingNeeded } from '../utils/goalCalculator.js';

const MILESTONES = [25, 50, 75, 100]; // ekranda rozet olarak gösterilen yüzdeler

function GoalCard({ goal, currency, onContribute, onEdit, onDelete }) {
  const completed = goal.status === 'completed';
  const plan = monthlySavingNeeded(goal); // son tarihe yetişmek için aylık tutar
  const money = (v) => formatCurrency(v, currency);

  return (
    <article className="card budget-card">
      <div className="card-header">
        <div className="card-title">
          <CategoryBadge icon={goal.icon} />
          <div>
            <strong>{goal.title}</strong>
            <small>{goal.deadline ? `Deadline ${formatDate(goal.deadline)}` : 'No deadline'}</small>
          </div>
        </div>
        <span className={`pill ${completed ? 'pill-success' : 'pill-neutral'}`}>
          {completed ? 'Completed' : `${goal.percent}% done`}
        </span>
      </div>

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

      <div className="milestones">
        {MILESTONES.map((m) => (
          <span key={m} className={`milestone ${goal.percent >= m ? 'reached' : ''}`}>
            {goal.percent >= m ? '✓ ' : ''}{m === 100 ? 'Goal' : `${m}%`}
          </span>
        ))}
      </div>

      {completed ? (
        <div className="budget-alert pill-success">Goal target reached!</div>
      ) : plan?.overdue ? (
        <div className="budget-alert pill-warning">
          <Icon name="warning" size={15} /> Deadline passed ({money(plan.remaining)} left)
        </div>
      ) : plan ? (
        <div className="budget-alert pill-neutral">
          Save <strong>{money(plan.monthlyAmount)} / month</strong> ({plan.monthsLeft} mo left)
        </div>
      ) : null}

      <div className="budget-meta">
        <span>{completed ? 'Fully funded' : `Remaining ${money(goal.target_amount - goal.current_amount)}`}</span>
        <div className="budget-actions">
          <button className="icon-btn" title="Edit" aria-label="Edit goal" onClick={() => onEdit(goal)}><Icon name="edit" size={16} /></button>
          <button className="icon-btn danger" title="Delete" aria-label="Delete goal" onClick={() => onDelete(goal)}><Icon name="trash" size={16} /></button>
          {!completed && (
            <Button className="btn-sm" onClick={() => onContribute(goal)}><Icon name="plus" size={15} /> Add money</Button>
          )}
        </div>
      </div>
    </article>
  );
}

export default GoalCard;
