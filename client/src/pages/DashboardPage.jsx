/**
 * Dashboard: summary cards, recent transactions and upcoming bills
 * (data comes from GET /api/dashboard/summary).
 */
import { useCallback, useEffect, useState } from 'react';
import { Link, useOutletContext } from 'react-router-dom';
import api from '../api/apiClient.js';
import StatCard from '../components/StatCard.jsx';
import Button from '../components/Button.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { daysUntil, formatCurrency, formatDate } from '../utils/formatters.js';

/** Colored badge text for a bill depending on how close its due date is. */
function dueBadge(dueDate) {
  const days = daysUntil(dueDate);
  if (days < 0) return { className: 'pill-danger', text: `Overdue (${-days}d)` };
  if (days === 0) return { className: 'pill-warning', text: 'Due today' };
  if (days <= 3) return { className: 'pill-warning', text: `In ${days}d` };
  return { className: 'pill-neutral', text: formatDate(dueDate) };
}

function DashboardPage() {
  const { user } = useAuth();
  const { setUnreadCount } = useOutletContext();
  const [data, setData] = useState(null);
  const [error, setError] = useState('');

  const load = useCallback(() => {
    setError('');
    api
      .get('/dashboard/summary')
      .then((res) => {
        setData(res);
        setUnreadCount(res.unreadNotifications);
      })
      .catch((err) => setError(err.message));
  }, [setUnreadCount]);

  useEffect(load, [load]);

  if (error) {
    return (
      <div className="card empty-state">
        <p className="text-danger">{error}</p>
        <Button onClick={load}>Try again</Button>
      </div>
    );
  }
  if (!data) return <p className="text-muted">Loading...</p>;

  const { summary, recentTransactions, upcomingBills, month } = data;
  const money = (value) => formatCurrency(value, user.currency);
  const saved = summary.monthlyNet >= 0;

  return (
    <div className="stack">
      <div>
        <h2>Welcome back, {user.name}</h2>
        <p className="text-muted">Your financial overview for {month}.</p>
      </div>

      <section className="stat-grid">
        <StatCard title="Total Balance" value={money(summary.totalBalance)} subtitle="All-time net balance" icon="💰" />
        <StatCard title="Monthly Income" value={money(summary.monthlyIncome)} subtitle="This month" icon="📈" variant="success" />
        <StatCard title="Monthly Expense" value={money(summary.monthlyExpense)} subtitle="This month" icon="📉" variant="danger" />
        <StatCard
          title="Monthly Net"
          value={money(summary.monthlyNet)}
          subtitle={saved ? 'Saved this month' : 'Overspent this month'}
          icon={saved ? '🏦' : '⚠️'}
          variant={saved ? 'primary' : 'warning'}
        />
      </section>

      <section className="two-columns">
        <div className="card">
          <div className="card-header">
            <h3>Recent Transactions</h3>
            <Link to="/transactions" className="card-link">View all →</Link>
          </div>
          {recentTransactions.length === 0 && <p className="empty-text">No transactions yet. Add your first income or expense.</p>}
          <ul className="item-list">
            {recentTransactions.map((tx) => (
              <li key={tx.id}>
                <span className="cat-badge" style={{ background: `${tx.category_color}22` }}>{tx.category_icon}</span>
                <div className="item-info">
                  <strong>{tx.description || tx.category_name}</strong>
                  <small className="text-muted">{tx.category_name} · {formatDate(tx.date)}</small>
                </div>
                <strong className={`amount-${tx.type}`}>{tx.type === 'income' ? '+' : '-'}{money(tx.amount)}</strong>
              </li>
            ))}
          </ul>
        </div>

        <div className="card">
          <div className="card-header">
            <h3>Upcoming Bills</h3>
            <Link to="/bills" className="card-link">View all →</Link>
          </div>
          {upcomingBills.length === 0 && <p className="empty-text">No unpaid bills. You are all caught up!</p>}
          <ul className="item-list">
            {upcomingBills.map((bill) => {
              const badge = dueBadge(bill.due_date);
              return (
                <li key={bill.id}>
                  <span className="cat-badge">{bill.category_icon || '🧾'}</span>
                  <div className="item-info">
                    <strong>{bill.title}</strong>
                    <span className={`pill ${badge.className}`}>{badge.text}</span>
                  </div>
                  <strong>{money(bill.amount)}</strong>
                </li>
              );
            })}
          </ul>
        </div>
      </section>
    </div>
  );
}

export default DashboardPage;
