/**
 * DashboardPage.js – ana sayfa: bütçe uyarısı, bakiye kartı, aylık özetler,
 * son işlemler ve yaklaşan faturalar.
 *
 *  GET /dashboard/summary, GET /reports/monthly, GET /budgets
 *
 * PROPS (AppLayout'tan gelir): onNavigate(sayfa), setUnreadCount(sayı)
 */
import React, { useState, useEffect } from 'react';
import api from '../api/apiClient';
import BalanceCard from '../components/Dashboard/BalanceCard';
import BudgetAlertBanner from '../components/Dashboard/BudgetAlertBanner';
import Button from '../components/UI/Button';
import CategoryBadge from '../components/UI/CategoryBadge';
import MiniBars from '../components/UI/MiniBars';
import StatCard from '../components/UI/StatCard';
import { useAuth } from '../context/AuthContext';
import { daysUntil, formatCurrency, formatDate } from '../utils/formatters';
import './DashboardPage.css';

// Faturanın son ödeme gününe göre renkli etiket
const getDueBadge = (dueDate) => {
  const days = daysUntil(dueDate);
  if (days < 0) return { color: 'danger', text: `Overdue (${-days}d)` };
  if (days === 0) return { color: 'warning', text: 'Due today' };
  if (days <= 3) return { color: 'warning', text: `In ${days}d` };
  return { color: 'success', text: `In ${days}d` };
};

// Geçen aya göre yüzde değişim yazısı
const getChangeText = (current, previous) => {
  if (!previous) return 'No data for last month';
  const percent = ((current - previous) / previous) * 100;
  return `${percent >= 0 ? '+' : ''}${percent.toFixed(1)}% vs last month`;
};

const DashboardPage = (props) => {
  const { user } = useAuth();

  const [dashboard, setDashboard] = useState(null); // özet bilgiler; null = yükleniyor
  const [months, setMonths] = useState([]); // son 12 ayın raporu
  const [budgets, setBudgets] = useState([]);
  const [threshold, setThreshold] = useState(80); // bütçe uyarı yüzdesi
  const [errorMessage, setErrorMessage] = useState('');
  const [isBannerClosed, setIsBannerClosed] = useState(false);

  // ---------- VERİLERİ GETİR (3 ayrı GET) ----------
  const loadDashboard = () => {
    setErrorMessage('');

    // 1. istek: özet bilgiler
    api
      .get('/dashboard/summary')
      .then((data) => {
        setDashboard(data);
        props.setUnreadCount(data.unreadNotifications); // menüdeki sayaç
      })
      .catch((error) => setErrorMessage(error.message));

    // 2. istek: son 12 ayın raporu
    api
      .get('/reports/monthly?months=12')
      .then((data) => setMonths(data.months))
      .catch((error) => setErrorMessage(error.message));

    // 3. istek: bütçeler
    api
      .get('/budgets')
      .then((data) => {
        setBudgets(data.budgets);
        setThreshold(data.warningThreshold);
      })
      .catch((error) => setErrorMessage(error.message));
  };

  useEffect(() => {
    loadDashboard();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (errorMessage) {
    return (
      <div className="card empty-state">
        <p className="text-danger">{errorMessage}</p>
        <Button onClick={loadDashboard}>Try again</Button>
      </div>
    );
  }
  // Rapor gelmeden kartlar çizilemez
  if (!dashboard || months.length === 0) return <p className="text-muted">Loading...</p>;

  const summary = dashboard.summary;
  const recentTransactions = dashboard.recentTransactions;
  const upcomingBills = dashboard.upcomingBills;
  const money = (value) => formatCurrency(value, user.currency);

  const lastSix = months.slice(-6); // mini grafikler için son 6 ay
  const previousMonth = months[months.length - 2]; // geçen ay

  // Gelirin yüzde kaçı biriktirildi
  const savingsRate = summary.monthlyIncome > 0 ? Math.round((summary.monthlyNet / summary.monthlyIncome) * 100) : 0;

  // Uyarı sınırını geçen bütçelerden yüzdesi en yüksek olan
  const worstBudget = budgets.filter((budget) => budget.percent >= threshold).sort((a, b) => b.percent - a.percent)[0];

  return (
    <div className="stack dashboard-page">
      <div>
        <h2>Welcome back, {user.name}</h2>
        <p className="text-muted">Here is where your money stands this month.</p>
      </div>

      {worstBudget && !isBannerClosed && (
        <BudgetAlertBanner budget={worstBudget} currency={user.currency} onView={() => props.onNavigate('budgets')} onClose={() => setIsBannerClosed(true)} />
      )}

      <section className="dash-grid">
        <BalanceCard balance={summary.totalBalance} monthlyNet={summary.monthlyNet} months={months} currency={user.currency} />

        {/* StatCard'ın içine yazılan MiniBars, kartta props.children olur */}
        <StatCard title="Monthly Income" value={money(summary.monthlyIncome)} subtitle={getChangeText(summary.monthlyIncome, previousMonth.income)} icon="down" variant="success">
          <MiniBars values={lastSix.map((month) => month.income)} />
        </StatCard>
        <StatCard title="Monthly Expense" value={money(summary.monthlyExpense)} subtitle={getChangeText(summary.monthlyExpense, previousMonth.expense)} icon="up" variant="danger">
          <MiniBars values={lastSix.map((month) => month.expense)} />
        </StatCard>
        <StatCard
          title="Monthly Net"
          value={money(summary.monthlyNet)}
          subtitle={summary.monthlyNet >= 0 ? `Savings rate ${savingsRate}%` : 'Overspent this month'}
          icon="wallet"
          variant={summary.monthlyNet >= 0 ? 'primary' : 'warning'}
        >
          <MiniBars values={lastSix.map((month) => month.net)} />
        </StatCard>
      </section>

      <section className="two-columns">
        <div className="card tinted">
          <div className="card-header">
            <h3>Recent Transactions</h3>
            <button className="link-btn card-link" onClick={() => props.onNavigate('transactions')}>View all</button>
          </div>
          {recentTransactions.length === 0 && <p className="empty-text">No transactions yet. Add your first income or expense.</p>}
          <ul className="item-list row-cards">
            {recentTransactions.map((item) => (
              // Sol kenardaki şerit kategorinin rengini alır
              <li key={item.id} style={{ '--accent': item.category_color }}>
                <CategoryBadge icon={item.category_icon} color={item.category_color} />
                <div className="item-info">
                  <strong>{item.description || item.category_name}</strong>
                  <small className="text-muted">{item.category_name} · {formatDate(item.date)}</small>
                </div>
                <strong className={`amount-${item.type}`}>{item.type === 'income' ? '+' : '-'}{money(item.amount)}</strong>
              </li>
            ))}
          </ul>
        </div>

        <div className="card tinted">
          <div className="card-header">
            <h3>Upcoming Bills</h3>
            <button className="link-btn card-link" onClick={() => props.onNavigate('bills')}>Manage</button>
          </div>
          {upcomingBills.length === 0 && <p className="empty-text">No unpaid bills. You are all caught up!</p>}
          <ul className="item-list row-cards">
            {upcomingBills.map((bill) => {
              const badge = getDueBadge(bill.due_date);
              return (
                // Sol şeridin rengi faturanın aciliyetine göre değişir
                <li key={bill.id} className={`accent-${badge.color}`}>
                  <CategoryBadge icon={bill.category_icon} />
                  <div className="item-info">
                    <strong>{bill.title}</strong>
                    <small className="text-muted">{formatDate(bill.due_date)} · {money(bill.amount)}</small>
                  </div>
                  <span className={`pill pill-${badge.color}`}>{badge.text}</span>
                </li>
              );
            })}
          </ul>
        </div>
      </section>
    </div>
  );
};

export default DashboardPage;
