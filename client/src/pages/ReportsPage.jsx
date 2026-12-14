/**
 * Financial Reports page:
 *  - Range selector (3 / 6 / 12 months) + CSV export
 *  - Summary KPIs for the chosen period
 *  - 3 vanilla JS <canvas> charts: Category Pie, Monthly Bar, Net Trend Line
 */
import { useEffect, useState } from 'react';
import api from '../api/apiClient.js';
import Button from '../components/Button.jsx';
import StatCard from '../components/StatCard.jsx';
import ChartCanvas from '../components/ChartCanvas.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { formatCurrency } from '../utils/formatters.js';
import { drawBarChart, drawLineChart, drawPieChart, exportMonthlyCsv } from '../utils/canvasCharts.js';

/** Start date ('YYYY-MM-01') for the last N months. */
function rangeStartDate(months) {
  const now = new Date();
  const d = new Date(now.getFullYear(), now.getMonth() - (months - 1), 1);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-01`;
}

function ReportsPage() {
  const { user } = useAuth();
  const toast = useToast();

  const [monthsCount, setMonthsCount] = useState(6);
  const [pieType, setPieType] = useState('expense');
  const [monthly, setMonthly] = useState(null);
  const [categoryData, setCategoryData] = useState(null);

  useEffect(() => {
    const startDate = rangeStartDate(monthsCount);
    Promise.all([
      api.get(`/reports/monthly?months=${monthsCount}`),
      api.get(`/reports/by-category?type=${pieType}&startDate=${startDate}`),
    ])
      .then(([mData, cData]) => {
        setMonthly(mData);
        setCategoryData(cData);
      })
      .catch((err) => toast.error(err.message));
  }, [monthsCount, pieType, toast]);

  if (!monthly || !categoryData) return <p className="text-muted">Loading...</p>;

  const money = (v) => formatCurrency(v, user.currency);

  return (
    <div className="stack">
      <div className="page-header">
        <div>
          <h2>Financial Reports</h2>
          <p className="text-muted">Visual breakdown of your income, expenses and savings over time.</p>
        </div>
        <Button variant="secondary" onClick={() => exportMonthlyCsv(monthly.months)}>
          ⬇️ Export CSV
        </Button>
      </div>

      <div className="period-tabs">
        {[3, 6, 12].map((n) => (
          <button key={n} className={`tab-btn ${monthsCount === n ? 'active' : ''}`} onClick={() => setMonthsCount(n)}>
            Last {n} Months
          </button>
        ))}
      </div>

      <section className="stat-grid three">
        <StatCard title="Period Income" value={money(monthly.totals.income)} icon="📈" variant="success" />
        <StatCard title="Period Expense" value={money(monthly.totals.expense)} icon="📉" variant="danger" />
        <StatCard title="Period Net" value={money(monthly.totals.net)} icon="💰" variant={monthly.totals.net >= 0 ? 'primary' : 'warning'} />
      </section>

      <section className="two-columns">
        {/* Pie / Donut Chart: Breakdown by Category */}
        <div className="card">
          <div className="card-header">
            <h3>By Category ({pieType})</h3>
            <div className="period-tabs">
              {['expense', 'income'].map((t) => (
                <button key={t} className={`tab-btn btn-sm ${pieType === t ? 'active' : ''}`} onClick={() => setPieType(t)}>
                  {t[0].toUpperCase() + t.slice(1)}
                </button>
              ))}
            </div>
          </div>

          <ChartCanvas draw={drawPieChart} data={categoryData.categories} height={240} />

          <ul className="legend-list">
            {categoryData.categories.map((c) => (
              <li key={c.id}>
                <span className="legend-dot" style={{ background: c.color }} />
                <span className="legend-name">{c.icon} {c.name}</span>
                <strong>{money(c.total)}</strong>
                <small className="text-muted">({c.percent}%)</small>
              </li>
            ))}
          </ul>
        </div>

        {/* Grouped Bar Chart: Monthly Income vs Expense */}
        <div className="card">
          <div className="card-header">
            <h3>Monthly Income vs Expense</h3>
            <small className="text-muted">
              <span className="legend-dot" style={{ background: '#16a34a' }} /> Income{' '}
              <span className="legend-dot" style={{ background: '#dc2626' }} /> Expense
            </small>
          </div>
          <ChartCanvas draw={drawBarChart} data={monthly.months} height={280} />
        </div>
      </section>

      {/* Line Chart: Monthly Net Savings Trend */}
      <div className="card">
        <div className="card-header">
          <h3>Monthly Net Savings Trend</h3>
          <small className="text-muted">Income minus expenses per month</small>
        </div>
        <ChartCanvas draw={drawLineChart} data={monthly.months} height={240} />
      </div>
    </div>
  );
}

export default ReportsPage;
