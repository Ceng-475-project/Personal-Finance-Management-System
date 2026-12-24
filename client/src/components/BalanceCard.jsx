/**
 * BalanceCard.jsx – koyu yeşil "Total balance" kartı ve son 6/12 ayın bakiye grafiği.
 * PROPS: balance, monthlyNet, months (aylık rapor dizisi), currency
 */
import React, { useState } from 'react';
import ChartCanvas from './ChartCanvas.jsx';
import Money from './Money.jsx';
import { drawSparkline } from '../utils/canvasCharts.js';
import { formatCurrency } from '../utils/formatters.js';

const BalanceCard = (props) => {
  const [range, setRange] = useState(6); // grafikte gösterilen ay sayısı

  // Ay sonu bakiyeleri: bugünkü bakiyeden geriye gidilir, her ayın net tutarı çıkarılır
  let runningBalance = props.balance;
  const allPoints = [];
  for (let i = props.months.length - 1; i >= 0; i--) {
    allPoints.unshift({ month: props.months[i].month, value: runningBalance }); // başa ekle
    runningBalance -= props.months[i].net;
  }
  const points = allPoints.slice(-range); // sadece son 6 veya 12 ay

  // '2026-12' -> 'Dec'
  const monthName = (month) => new Date(`${month}-01T00:00`).toLocaleDateString('en-US', { month: 'short' });

  return (
    <article className="hero-card">
      <div className="card-header">
        <strong>Total balance</strong>
        <div className="period-tabs">
          {[6, 12].map((count) => (
            <button key={count} className={`tab-btn ${range === count ? 'active' : ''}`} onClick={() => setRange(count)}>
              {count}M
            </button>
          ))}
        </div>
      </div>
      <div className="stat-value"><Money value={formatCurrency(props.balance, props.currency)} /></div>
      <span className="hero-change">
        {props.monthlyNet >= 0 ? '+' : ''}{formatCurrency(props.monthlyNet, props.currency)} this month
      </span>
      <ChartCanvas draw={drawSparkline} data={points} height={96} />
      <div className="hero-axis">
        {points.map((point) => (
          <span key={point.month}>{monthName(point.month)}</span>
        ))}
      </div>
    </article>
  );
};

export default BalanceCard;
