/**
 * Gelir / gider kayıtlarının sayfalanmış tablosu.
 * Props: transactions (yüklenirken null), pagination, currency, onEdit(tx), onDelete(tx), onPageChange(page)
 */
import Icon from './Icon.jsx';
import { formatCurrency, formatDate } from '../utils/formatters.js';

function TransactionTable({ transactions, pagination, currency, onEdit, onDelete, onPageChange }) {
  if (!transactions) return <p className="text-muted">Loading...</p>;
  if (transactions.length === 0) return <div className="card"><p className="empty-text">No transactions match your filters.</p></div>;

  const { page, totalPages, total } = pagination;
  // Sayfa numaraları: bulunulan sayfanın çevresinden en fazla 5 tanesi
  const first = Math.max(1, Math.min(page - 2, totalPages - 4));
  const numbers = Array.from({ length: Math.min(5, totalPages) }, (_, i) => first + i);

  return (
    <div className="card table-card">
      <div className="table-scroll">
        <table className="data-table">
          <thead>
            <tr><th>Date</th><th>Description</th><th>Category</th><th>Type</th><th className="text-right">Amount</th><th className="text-right">Edit / Delete</th></tr>
          </thead>
          <tbody>
            {transactions.map((tx) => (
              <tr key={tx.id}>
                <td className="nowrap">{formatDate(tx.date)}</td>
                <td><strong>{tx.description || '—'}</strong></td>
                <td><span className="cat-pill" style={{ background: `${tx.category_color}22`, color: tx.category_color }}>{tx.category_icon} {tx.category_name}</span></td>
                <td><span className={`pill ${tx.type === 'income' ? 'pill-success' : 'pill-danger'}`}>{tx.type === 'income' ? 'Income' : 'Expense'}</span></td>
                <td className={`text-right nowrap amount-${tx.type}`}>{tx.type === 'income' ? '+' : '-'}{formatCurrency(tx.amount, currency)}</td>
                <td className="text-right nowrap">
                  <button className="icon-btn" title="Edit" aria-label="Edit transaction" onClick={() => onEdit(tx)}><Icon name="edit" size={16} /></button>
                  <button className="icon-btn danger" title="Delete" aria-label="Delete transaction" onClick={() => onDelete(tx)}><Icon name="trash" size={16} /></button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="pagination-bar">
        <small className="text-muted">Page {page} of {totalPages} ({total} records)</small>
        <div className="pages">
          <button className="page-btn" aria-label="Previous page" disabled={page <= 1} onClick={() => onPageChange(page - 1)}>‹</button>
          {numbers.map((n) => (
            <button key={n} className={`page-btn ${n === page ? 'active' : ''}`} onClick={() => onPageChange(n)}>{n}</button>
          ))}
          <button className="page-btn" aria-label="Next page" disabled={page >= totalPages} onClick={() => onPageChange(page + 1)}>›</button>
        </div>
      </div>
    </div>
  );
}

export default TransactionTable;
