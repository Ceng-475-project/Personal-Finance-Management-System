/**
 * Main dashboard shown after login.
 * Fetches GET /api/dashboard/summary and renders:
 *  - 4 StatCards (Total Balance, Monthly Income, Monthly Expense, Monthly Net)
 *  - Recent Transactions list
 *  - Upcoming / Overdue Bills list
 */
import { useCallback, useEffect, useState } from 'react';
import { Link, useOutletContext } from 'react-router-dom';
import api from '../api/client.js';
import StatCard from '../components/StatCard.jsx';
import Button from '../components/Button.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useLanguage } from '../context/LanguageContext.jsx';
import { daysUntil, formatCurrency, formatDate } from '../utils/format.js';

function DashboardPage() {
  const { user } = useAuth();
  const { t, language } = useLanguage();
  const outlet = useOutletContext();
  const setUnreadCount = outlet?.setUnreadCount;

  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const loadSummary = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await api.get('/dashboard/summary');
      setData(result);
      if (setUnreadCount) setUnreadCount(result.unreadNotifications || 0);
    } catch (err) {
      setError(err.message || t('dashboard.loadError'));
    } finally {
      setLoading(false);
    }
  }, [setUnreadCount, t]);

  useEffect(() => {
    loadSummary();
  }, [loadSummary]);

  const money = (val) => formatCurrency(val, user?.currency, language);

  if (loading) {
    return (
      <div className="dashboard">
        <div className="stat-grid">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="stat-card skeleton-card" aria-hidden="true" />
          ))}
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="card empty-state">
        <p className="text-danger">{error}</p>
        <Button onClick={loadSummary}>{t('common.retry')}</Button>
      </div>
    );
  }

  const { summary, recentTransactions, upcomingBills, month } = data;
  const netPositive = summary.monthlyNet >= 0;

  return (
    <div className="dashboard">
      <section className="dashboard-header">
        <div>
          <h2>{t('dashboard.welcome', { name: user.name })}</h2>
          <p className="text-muted">{t('dashboard.subtitle', { month })}</p>
        </div>
      </section>

      {/* 4 KPI Summary Cards */}
      <section className="stat-grid">
        <StatCard
          title={t('dashboard.totalBalance')}
          value={money(summary.totalBalance)}
          subtitle={t('dashboard.totalBalanceHint')}
          icon="💰"
          variant="primary"
        />
        <StatCard
          title={t('dashboard.monthlyIncome')}
          value={money(summary.monthlyIncome)}
          subtitle={t('dashboard.thisMonth')}
          icon="📈"
          variant="success"
        />
        <StatCard
          title={t('dashboard.monthlyExpense')}
          value={money(summary.monthlyExpense)}
          subtitle={t('dashboard.thisMonth')}
          icon="📉"
          variant="danger"
        />
        <StatCard
          title={t('dashboard.monthlyNet')}
          value={money(summary.monthlyNet)}
          subtitle={netPositive ? t('dashboard.monthlyNetPositive') : t('dashboard.monthlyNetNegative')}
          icon={netPositive ? '🏦' : '⚠️'}
          variant={netPositive ? 'info' : 'warning'}
        />
      </section>

      {/* Recent Transactions & Upcoming Bills */}
      <section className="dashboard-panels">
        <div className="card">
          <div className="card-header">
            <h3>{t('dashboard.recentTransactions')}</h3>
            <Link to="/transactions" className="card-link">{t('common.viewAll')} →</Link>
          </div>

          {recentTransactions.length === 0 ? (
            <p className="empty-text">{t('dashboard.noTransactions')}</p>
          ) : (
            <ul className="item-list">
              {recentTransactions.map((tx) => (
                <li key={tx.id} className="item-row">
                  <span
                    className="cat-badge"
                    style={{ background: `${tx.category_color}22`, color: tx.category_color }}
                    aria-hidden="true"
                  >
                    {tx.category_icon}
                  </span>
                  <div className="item-info">
                    <span className="item-title">{tx.description || tx.category_name}</span>
                    <small className="item-meta">
                      {tx.category_name} · {formatDate(tx.date, language)}
                    </small>
                  </div>
                  <span className={`item-amount amount-${tx.type}`}>
                    {tx.type === 'income' ? '+' : '-'}
                    {money(tx.amount)}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="card">
          <div className="card-header">
            <h3>{t('dashboard.upcomingBills')}</h3>
            <Link to="/bills" className="card-link">{t('common.viewAll')} →</Link>
          </div>

          {upcomingBills.length === 0 ? (
            <p className="empty-text">{t('dashboard.noBills')}</p>
          ) : (
            <ul className="item-list">
              {upcomingBills.map((bill) => {
                const diff = daysUntil(bill.due_date);
                let badgeClass = 'badge-neutral';
                let badgeText = formatDate(bill.due_date, language);
                if (diff < 0) {
                  badgeClass = 'badge-danger';
                  badgeText = t('dashboard.overdue', { days: Math.abs(diff) });
                } else if (diff === 0) {
                  badgeClass = 'badge-warning';
                  badgeText = t('dashboard.dueToday');
                } else if (diff <= 3) {
                  badgeClass = 'badge-warning';
                  badgeText = t('dashboard.dueSoon', { days: diff });
                }

                return (
                  <li key={bill.id} className="item-row">
                    <span className="cat-badge" aria-hidden="true">
                      {bill.category_icon || '🧾'}
                    </span>
                    <div className="item-info">
                      <span className="item-title">{bill.title}</span>
                      <small className="item-meta">
                        <span className={`pill-badge ${badgeClass}`}>{badgeText}</span>
                      </small>
                    </div>
                    <span className="item-amount">{money(bill.amount)}</span>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </section>
    </div>
  );
}

export default DashboardPage;
