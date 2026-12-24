/**
 * Koyu yeşil "Total balance" kartı: toplam bakiye ve son 6/12 ayın bakiye grafiği.
 * Props: balance, monthlyNet, months (aylık rapor dizisi), currency
 */
import { useMemo, useState } from 'react';
import ChartCanvas from './ChartCanvas.jsx';
import Money from './Money.jsx';
import { drawSparkline } from '../utils/canvasCharts.js';
import { formatCurrency } from '../utils/formatters.js';

function BalanceCard({ balance, monthlyNet, months, currency }) {
  const [range, setRange] = useState(6); // grafikte gösterilen ay sayısı

  // Ay sonu bakiyeleri: bugünkü bakiyeden geriye doğru her ayın net tutarı çıkarılır
  const points = useMemo(() => {
    let running = balance;
    const result = [];
    for (let i = months.length - 1; i >= 0; i--) {
      result.unshift({ month: months[i].month, value: running });
      running -= months[i].net;
    }
    return result.slice(-range);
  }, [balance, months, range]);

  return (
    <article className="hero-card">
      <div className="card-header">
        <strong>Total balance</strong>
        <div className="period-tabs">
          {[6, 12].map((n) => (
            <button key={n} className={`tab-btn ${range === n ? 'active' : ''}`} onClick={() => setRange(n)}>
              {n}M
            </button>
          ))}
        </div>
      </div>
      <div className="stat-value"><Money value={formatCurrency(balance, currency)} /></div>
      <span className="hero-change">
        {monthlyNet >= 0 ? '+' : ''}{formatCurrency(monthlyNet, currency)} this month
      </span>
      <ChartCanvas draw={drawSparkline} data={points} height={96} />
      <div className="hero-axis">
        {points.map((p) => (
          <span key={p.month}>{new Date(`${p.month}-01T00:00`).toLocaleDateString('en-US', { month: 'short' })}</span>
        ))}
      </div>
    </article>
  );
}

export default BalanceCard;
