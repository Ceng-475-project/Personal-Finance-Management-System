/**
 * Paginated table of income / expense records.
 * Props: transactions (null while loading), pagination, currency, onEdit(tx), onDelete(tx), onPageChange(page)
 */
import Button from './Button.jsx';
import { formatCurrency, formatDate } from '../utils/formatters.js';

function TransactionTable({ transactions, pagination, currency, onEdit, onDelete, onPageChange }) {
  if (!transactions) return <p className="text-muted">Loading...</p>;
  if (transactions.length === 0) return <div className="card"><p className="empty-text">No transactions match your filters.</p></div>;

  return (
    <div className="card table-card">
      <div className="table-scroll">
        <table className="data-table">
          <thead>
            <tr><th>Date</th><th>Category</th><th>Description</th><th className="text-right">Amount</th><th /></tr>
          </thead>
          <tbody>
            {transactions.map((tx) => (
              <tr key={tx.id}>
                <td className="nowrap">{formatDate(tx.date)}</td>
                <td><span className="cat-pill" style={{ background: `${tx.category_color}22`, color: tx.category_color }}>{tx.category_icon} {tx.category_name}</span></td>
                <td>{tx.description || '—'}</td>
                <td className={`text-right nowrap amount-${tx.type}`}>{tx.type === 'income' ? '+' : '-'}{formatCurrency(tx.amount, currency)}</td>
                <td className="text-right nowrap">
                  <Button variant="secondary" className="btn-sm" onClick={() => onEdit(tx)}>Edit</Button>{' '}
                  <Button variant="danger" className="btn-sm" onClick={() => onDelete(tx)}>Delete</Button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="pagination-bar">
        <small className="text-muted">Page {pagination.page} of {pagination.totalPages} ({pagination.total} records)</small>
        <div>
          <Button variant="secondary" className="btn-sm" disabled={pagination.page <= 1} onClick={() => onPageChange(pagination.page - 1)}>← Previous</Button>{' '}
          <Button variant="secondary" className="btn-sm" disabled={pagination.page >= pagination.totalPages} onClick={() => onPageChange(pagination.page + 1)}>Next →</Button>
        </div>
      </div>
    </div>
  );
}

export default TransactionTable;
