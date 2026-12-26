/**
 * MonthSelect.js – listeyi ve toplamları tek bir aya göre gösterir.
 * Seçilen ay, başlangıç ve bitiş tarihine çevrilip üst bileşene gönderilir.
 */
import React from 'react';

// '2026-12' -> { startDate: '2026-12-01', endDate: '2026-12-31' }
export const getMonthRange = (month) => {
  const [year, number] = month.split('-').map(Number);
  const lastDay = new Date(year, number, 0).getDate();
  return { startDate: `${month}-01`, endDate: `${month}-${lastDay}` };
};

// Bu aydan geriye doğru son 12 ay
export const getLastMonths = () => {
  const today = new Date();
  const months = [];
  for (let back = 0; back < 12; back++) {
    const date = new Date(today.getFullYear(), today.getMonth() - back, 1);
    months.push({
      value: date.toLocaleDateString('en-CA').slice(0, 7), // 'YYYY-AA'
      label: date.toLocaleDateString('en-US', { month: 'long', year: 'numeric' }),
    });
  }
  return months;
};

const MonthSelect = (props) => {
  const changeHandler = (event) => {
    const month = event.target.value;
    props.onChange(month === 'all' ? { startDate: '', endDate: '' } : getMonthRange(month));
  };

  return (
    <label className="month-select">
      <strong>Month</strong>
      <select value={props.value} onChange={changeHandler}>
        {props.months.map((month) => (
          <option key={month.value} value={month.value}>{month.label}</option>
        ))}
        <option value="all">All time</option>
        {props.value === 'custom' && <option value="custom">Custom dates</option>}
      </select>
    </label>
  );
};

export default MonthSelect;
