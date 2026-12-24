/**
 * Ana sayfa: bütçe uyarısı, bakiye kartı, aylık özetler, son işlemler ve yaklaşan faturalar.
 * Veriler: /dashboard/summary, /reports/monthly ve /budgets uç noktalarından gelir.
 */
import { useCallback, useEffect, useState } from 'react';
import api from '../api/apiClient.js';
import BalanceCard from '../components/BalanceCard.jsx';
import BudgetAlertBanner from '../components/BudgetAlertBanner.jsx';
import Button from '../components/Button.jsx';
import CategoryBadge from '../components/CategoryBadge.jsx';
import MiniBars from '../components/MiniBars.jsx';
import StatCard from '../components/StatCard.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { daysUntil, formatCurrency, formatDate } from '../utils/formatters.js';

/** Faturanın son ödeme gününe göre renkli etiket metni döndürür. */
function dueBadge(dueDate) {
  const days = daysUntil(dueDate);
  if (days < 0) return { className: 'pill-danger', text: `Overdue (${-days}d)` };
  if (days === 0) return { className: 'pill-warning', text: 'Due today' };
  if (days <= 3) return { className: 'pill-warning', text: `In ${days}d` };
  return { className: 'pill-success', text: `In ${days}d` };
}

/** Geçen aya göre yüzde değişim metni (geçen ay boşsa karşılaştırma yapılmaz). */
function changeText(current, previous) {
  if (!previous) return 'No data for last month';
  const percent = ((current - previous) / previous) * 100;
  return `${percent >= 0 ? '+' : ''}${percent.toFixed(1)}% vs last month`;
}

// Props (AppLayout'tan gelir): onNavigate(sayfa), setUnreadCount(sayı)
function DashboardPage({ onNavigate, setUnreadCount }) {
  const { user } = useAuth();
  const [data, setData] = useState(null); // null = yükleniyor
  const [error, setError] = useState('');
  const [bannerClosed, setBannerClosed] = useState(false);

  // Üç istek aynı anda gönderilir, hepsi gelince ekran çizilir
  const load = useCallback(() => {
    setError('');
    Promise.all([api.get('/dashboard/summary'), api.get('/reports/monthly?months=12'), api.get('/budgets')])
      .then(([dashboard, report, budgetData]) => {
        setData({ ...dashboard, months: report.months, budgets: budgetData.budgets, threshold: budgetData.warningThreshold });
        setUnreadCount(dashboard.unreadNotifications);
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

  const { summary, recentTransactions, upcomingBills, months, budgets, threshold } = data;
  const money = (value) => formatCurrency(value, user.currency);
  const lastSix = months.slice(-6);
  const previous = months[months.length - 2];
  // Gelirin yüzde kaçı biriktirildi
  const savingsRate = summary.monthlyIncome > 0 ? Math.round((summary.monthlyNet / summary.monthlyIncome) * 100) : 0;
  // Uyarı eşiğini geçen bütçeler içinde yüzdesi en yüksek olan
  const worstBudget = budgets.filter((b) => b.percent >= threshold).sort((a, b) => b.percent - a.percent)[0];

  return (
    <div className="stack">
      <div>
        <h2>Welcome back, {user.name}</h2>
        <p className="text-muted">Here is where your money stands this month.</p>
      </div>

      {worstBudget && !bannerClosed && (
        <BudgetAlertBanner budget={worstBudget} currency={user.currency} onView={() => onNavigate('budgets')} onClose={() => setBannerClosed(true)} />
      )}

      <section className="dash-grid">
        <BalanceCard balance={summary.totalBalance} monthlyNet={summary.monthlyNet} months={months} currency={user.currency} />
        <StatCard title="Monthly Income" value={money(summary.monthlyIncome)} subtitle={changeText(summary.monthlyIncome, previous.income)} icon="down" variant="success">
          <MiniBars values={lastSix.map((m) => m.income)} />
        </StatCard>
        <StatCard title="Monthly Expense" value={money(summary.monthlyExpense)} subtitle={changeText(summary.monthlyExpense, previous.expense)} icon="up" variant="danger">
          <MiniBars values={lastSix.map((m) => m.expense)} />
        </StatCard>
        <StatCard title="Monthly Net" value={money(summary.monthlyNet)} subtitle={summary.monthlyNet >= 0 ? `Savings rate ${savingsRate}%` : 'Overspent this month'} icon="wallet" variant={summary.monthlyNet >= 0 ? 'primary' : 'warning'}>
          <MiniBars values={lastSix.map((m) => m.net)} />
        </StatCard>
      </section>

      <section className="two-columns">
        <div className="card tinted">
          <div className="card-header">
            <h3>Recent Transactions</h3>
            <button className="link-btn card-link" onClick={() => onNavigate('transactions')}>View all</button>
          </div>
          {recentTransactions.length === 0 && <p className="empty-text">No transactions yet. Add your first income or expense.</p>}
          <ul className="item-list row-cards">
            {recentTransactions.map((tx) => (
              // Sol kenardaki şerit kategorinin rengini alır
              <li key={tx.id} style={{ '--accent': tx.category_color }}>
                <CategoryBadge icon={tx.category_icon} color={tx.category_color} />
                <div className="item-info">
                  <strong>{tx.description || tx.category_name}</strong>
                  <small className="text-muted">{tx.category_name} · {formatDate(tx.date)}</small>
                </div>
                <strong className={`amount-${tx.type}`}>{tx.type === 'income' ? '+' : '-'}{money(tx.amount)}</strong>
              </li>
            ))}
          </ul>
        </div>

        <div className="card tinted">
          <div className="card-header">
            <h3>Upcoming Bills</h3>
            <button className="link-btn card-link" onClick={() => onNavigate('bills')}>Manage</button>
          </div>
          {upcomingBills.length === 0 && <p className="empty-text">No unpaid bills. You are all caught up!</p>}
          <ul className="item-list row-cards">
            {upcomingBills.map((bill) => {
              const badge = dueBadge(bill.due_date);
              return (
                // Sol şeridin rengi faturanın aciliyetine göre değişir
                <li key={bill.id} className={badge.className.replace('pill', 'accent')}>
                  <CategoryBadge icon={bill.category_icon} />
                  <div className="item-info">
                    <strong>{bill.title}</strong>
                    <small className="text-muted">{formatDate(bill.due_date)} · {money(bill.amount)}</small>
                  </div>
                  <span className={`pill ${badge.className}`}>{badge.text}</span>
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
