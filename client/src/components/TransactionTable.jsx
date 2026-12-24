/**
 * TransactionTable.jsx – gelir / gider kayıtlarının sayfalanmış tablosu.
 * PROPS: transactions (yüklenirken null), pagination, currency, onEdit, onDelete, onPageChange
 */
import React from 'react';
import Icon from './Icon.jsx';
import { formatCurrency, formatDate } from '../utils/formatters.js';

const TransactionTable = (props) => {
  if (!props.transactions) return <p className="text-muted">Loading...</p>;
  if (props.transactions.length === 0) {
    return <div className="card"><p className="empty-text">No transactions match your filters.</p></div>;
  }

  const { page, totalPages, total } = props.pagination;

  // Alt kısımdaki sayfa numaraları: bulunulan sayfanın çevresinden en fazla 5 tane
  const firstNumber = Math.max(1, Math.min(page - 2, totalPages - 4));
  const pageNumbers = [];
  for (let i = 0; i < Math.min(5, totalPages); i++) pageNumbers.push(firstNumber + i);

  return (
    <div className="card table-card">
      <div className="table-scroll">
        <table className="data-table">
          <thead>
            <tr>
              <th>Date</th><th>Description</th><th>Category</th><th>Type</th>
              <th className="text-right">Amount</th><th className="text-right">Edit / Delete</th>
            </tr>
          </thead>
          <tbody>
            {/* map: her kayıt bir tablo satırı olur */}
            {props.transactions.map((item) => (
              <tr key={item.id}>
                <td className="nowrap">{formatDate(item.date)}</td>
                <td><strong>{item.description || '—'}</strong></td>
                <td>
                  <span className="cat-pill" style={{ background: `${item.category_color}22`, color: item.category_color }}>
                    {item.category_icon} {item.category_name}
                  </span>
                </td>
                <td>
                  <span className={`pill ${item.type === 'income' ? 'pill-success' : 'pill-danger'}`}>
                    {item.type === 'income' ? 'Income' : 'Expense'}
                  </span>
                </td>
                <td className={`text-right nowrap amount-${item.type}`}>
                  {item.type === 'income' ? '+' : '-'}{formatCurrency(item.amount, props.currency)}
                </td>
                <td className="text-right nowrap">
                  <button className="icon-btn" title="Edit" aria-label="Edit transaction" onClick={() => props.onEdit(item)}><Icon name="edit" size={16} /></button>
                  <button className="icon-btn danger" title="Delete" aria-label="Delete transaction" onClick={() => props.onDelete(item)}><Icon name="trash" size={16} /></button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="pagination-bar">
        <small className="text-muted">Page {page} of {totalPages} ({total} records)</small>
        <div className="pages">
          <button className="page-btn" aria-label="Previous page" disabled={page <= 1} onClick={() => props.onPageChange(page - 1)}>‹</button>
          {pageNumbers.map((number) => (
            <button key={number} className={`page-btn ${number === page ? 'active' : ''}`} onClick={() => props.onPageChange(number)}>{number}</button>
          ))}
          <button className="page-btn" aria-label="Next page" disabled={page >= totalPages} onClick={() => props.onPageChange(page + 1)}>›</button>
        </div>
      </div>
    </div>
  );
};

export default TransactionTable;
