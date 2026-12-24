/**
 * Finansal raporlar sayfası:
 *  - Dönem seçimi (3 / 6 / 12 ay) ve CSV dışa aktarma
 *  - Seçilen dönemin özet kartları
 *  - Saf JavaScript <canvas> ile 3 grafik: kategori halkası, aylık sütun, net birikim çizgisi
 */
import { useEffect, useState } from 'react';
import api from '../api/apiClient.js';
import Button from '../components/Button.jsx';
import Icon from '../components/Icon.jsx';
import StatCard from '../components/StatCard.jsx';
import ChartCanvas from '../components/ChartCanvas.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { formatCurrency } from '../utils/formatters.js';
import { drawBarChart, drawLineChart, drawPieChart, exportMonthlyCsv } from '../utils/canvasCharts.js';

/** Son N ayın başlangıç tarihi ('YYYY-AA-01'). */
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

  // Dönem veya gelir/gider seçimi değişince veriler yeniden çekilir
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
          <Icon name="download" size={16} /> Export CSV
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
        <StatCard title="Period Income" value={money(monthly.totals.income)} icon="up" variant="success" />
        <StatCard title="Period Expense" value={money(monthly.totals.expense)} icon="down" variant="danger" />
        <StatCard title="Period Net" value={money(monthly.totals.net)} icon="wallet" variant={monthly.totals.net >= 0 ? 'primary' : 'warning'} />
      </section>

      <section className="two-columns">
        {/* Halka grafik: kategori dağılımı */}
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

          <ChartCanvas draw={drawPieChart} data={{ items: categoryData.categories, center: money(categoryData.grandTotal) }} height={240} />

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

        {/* Sütun grafik: aylık gelir ve gider */}
        <div className="card">
          <div className="card-header">
            <h3>Monthly Income vs Expense</h3>
            <small className="text-muted">
              <span className="legend-dot" style={{ background: '#1f9d62' }} /> Income{' '}
              <span className="legend-dot" style={{ background: '#e5604d' }} /> Expense
            </small>
          </div>
          <ChartCanvas draw={drawBarChart} data={monthly.months} height={280} />
        </div>
      </section>

      {/* Çizgi grafik: aylık net birikim */}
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
