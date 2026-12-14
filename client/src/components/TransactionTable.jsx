/**
 * Paginated table of income and expense records.
 * Props: transactions, pagination, loading, currency, onEdit(tx), onDelete(tx), onPageChange(page)
 */
import Button from './Button.jsx';
import { useLanguage } from '../context/LanguageContext.jsx';
import { formatCurrency, formatDate } from '../utils/format.js';

function TransactionTable({ transactions, pagination, loading, currency, onEdit, onDelete, onPageChange }) {
  const { t, language } = useLanguage();

  if (loading) {
    return (
      <div className="card">
        <p className="empty-text">{t('common.loading')}</p>
      </div>
    );
  }

  if (transactions.length === 0) {
    return (
      <div className="card">
        <p className="empty-text">{t('transactions.empty')}</p>
      </div>
    );
  }

  return (
    <div className="card table-card">
      <div className="table-scroll">
        <table className="data-table">
          <thead>
            <tr>
              <th>{t('transactions.date')}</th>
              <th>{t('transactions.category')}</th>
              <th>{t('transactions.description')}</th>
              <th className="text-right">{t('transactions.amount')}</th>
              <th className="text-right">{t('transactions.actions')}</th>
            </tr>
          </thead>
          <tbody>
            {transactions.map((tx) => (
              <tr key={tx.id}>
                <td className="nowrap">{formatDate(tx.date, language)}</td>
                <td>
                  <span className="tx-category">
                    <span
                      className="cat-pill"
                      style={{ background: `${tx.category_color}22`, color: tx.category_color }}
                    >
                      {tx.category_icon} {tx.category_name}
                    </span>
                  </span>
                </td>
                <td className="tx-desc">{tx.description || '—'}</td>
                <td className={`text-right nowrap item-amount amount-${tx.type}`}>
                  {tx.type === 'income' ? '+' : '-'}
                  {formatCurrency(tx.amount, currency, language)}
                </td>
                <td className="text-right nowrap">
                  <div className="row-actions">
                    <button
                      type="button"
                      className="btn btn-secondary btn-sm"
                      onClick={() => onEdit(tx)}
                    >
                      {t('transactions.edit')}
                    </button>
                    <button
                      type="button"
                      className="btn btn-danger btn-sm"
                      onClick={() => onDelete(tx)}
                    >
                      {t('transactions.delete')}
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="pagination-bar">
        <small className="text-muted">
          {t('transactions.pageInfo', {
            page: pagination.page,
            totalPages: pagination.totalPages,
            total: pagination.total,
          })}
        </small>
        <div className="pagination-buttons">
          <Button
            variant="secondary"
            className="btn-sm"
            disabled={pagination.page <= 1}
            onClick={() => onPageChange(pagination.page - 1)}
          >
            ← {t('transactions.prev')}
          </Button>
          <Button
            variant="secondary"
            className="btn-sm"
            disabled={pagination.page >= pagination.totalPages}
            onClick={() => onPageChange(pagination.page + 1)}
          >
            {t('transactions.next')} →
          </Button>
        </div>
      </div>
    </div>
  );
}

export default TransactionTable;
