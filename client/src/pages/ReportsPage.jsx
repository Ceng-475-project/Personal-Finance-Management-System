/**
 * ReportsPage.jsx – raporlar: dönem seçimi, CSV indirme, özet kartları ve 3 grafik.
 * Grafikler düz JavaScript <canvas> ile çizilir (utils/canvasCharts.js).
 *
 *  GET /reports/monthly?months=..     GET /reports/by-category?type=..
 */
import React, { useState, useEffect } from 'react';
import api from '../api/apiClient.js';
import Button from '../components/Button.jsx';
import Icon from '../components/Icon.jsx';
import StatCard from '../components/StatCard.jsx';
import ChartCanvas from '../components/ChartCanvas.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { formatCurrency } from '../utils/formatters.js';
import { drawBarChart, drawLineChart, drawPieChart, exportMonthlyCsv } from '../utils/canvasCharts.js';

// Son N ayın ilk günü ('YYYY-AA-01')
const getStartDate = (monthCount) => {
  const now = new Date();
  const start = new Date(now.getFullYear(), now.getMonth() - (monthCount - 1), 1);
  return `${start.getFullYear()}-${String(start.getMonth() + 1).padStart(2, '0')}-01`;
};

const ReportsPage = () => {
  const { user } = useAuth();
  const toast = useToast();

  const [monthCount, setMonthCount] = useState(6); // 3, 6 veya 12 ay
  const [pieType, setPieType] = useState('expense'); // halka grafik: gider mi gelir mi
  const [monthlyReport, setMonthlyReport] = useState(null);
  const [categoryReport, setCategoryReport] = useState(null);

  // Dönem veya gelir/gider seçimi değişince veriler yeniden çekilir
  useEffect(() => {
    // Aylık rapor
    api
      .get(`/reports/monthly?months=${monthCount}`)
      .then((data) => setMonthlyReport(data))
      .catch((error) => toast.error(error.message));

    // Kategori dağılımı
    api
      .get(`/reports/by-category?type=${pieType}&startDate=${getStartDate(monthCount)}`)
      .then((data) => setCategoryReport(data))
      .catch((error) => toast.error(error.message));
  }, [monthCount, pieType]);

  if (!monthlyReport || !categoryReport) return <p className="text-muted">Loading...</p>;

  const money = (value) => formatCurrency(value, user.currency);
  const totals = monthlyReport.totals;

  return (
    <div className="stack">
      <div className="page-header">
        <div>
          <h2>Financial Reports</h2>
          <p className="text-muted">Visual breakdown of your income, expenses and savings over time.</p>
        </div>
        <Button variant="secondary" onClick={() => exportMonthlyCsv(monthlyReport.months)}>
          <Icon name="download" size={16} /> Export CSV
        </Button>
      </div>

      <div className="period-tabs">
        {[3, 6, 12].map((count) => (
          <button key={count} className={`tab-btn ${monthCount === count ? 'active' : ''}`} onClick={() => setMonthCount(count)}>
            Last {count} Months
          </button>
        ))}
      </div>

      <section className="stat-grid three">
        <StatCard title="Period Income" value={money(totals.income)} icon="up" variant="success" />
        <StatCard title="Period Expense" value={money(totals.expense)} icon="down" variant="danger" />
        <StatCard title="Period Net" value={money(totals.net)} icon="wallet" variant={totals.net >= 0 ? 'primary' : 'warning'} />
      </section>

      <section className="two-columns">
        {/* Halka grafik: kategori dağılımı */}
        <div className="card">
          <div className="card-header">
            <h3>By Category ({pieType})</h3>
            <div className="period-tabs">
              <button className={`tab-btn btn-sm ${pieType === 'expense' ? 'active' : ''}`} onClick={() => setPieType('expense')}>Expense</button>
              <button className={`tab-btn btn-sm ${pieType === 'income' ? 'active' : ''}`} onClick={() => setPieType('income')}>Income</button>
            </div>
          </div>

          <ChartCanvas draw={drawPieChart} data={{ items: categoryReport.categories, center: money(categoryReport.grandTotal) }} height={240} />

          <ul className="legend-list">
            {categoryReport.categories.map((category) => (
              <li key={category.id}>
                <span className="legend-dot" style={{ background: category.color }} />
                <span className="legend-name">{category.icon} {category.name}</span>
                <strong>{money(category.total)}</strong>
                <small className="text-muted">({category.percent}%)</small>
              </li>
            ))}
          </ul>
        </div>

        {/* Sütun grafik: aylık gelir ve gider */}
        <div className="card">
          <div className="card-header">
            <h3>Monthly Income vs Expense</h3>
            <small className="text-muted">
              <span className="legend-dot" style={{ background: '#1f9d62' }} /> Income{' '}
              <span className="legend-dot" style={{ background: '#e5604d' }} /> Expense
            </small>
          </div>
          <ChartCanvas draw={drawBarChart} data={monthlyReport.months} height={280} />
        </div>
      </section>

      {/* Çizgi grafik: aylık net birikim */}
      <div className="card">
        <div className="card-header">
          <h3>Monthly Net Savings Trend</h3>
          <small className="text-muted">Income minus expenses per month</small>
        </div>
        <ChartCanvas draw={drawLineChart} data={monthlyReport.months} height={240} />
      </div>
    </div>
  );
};

export default ReportsPage;
