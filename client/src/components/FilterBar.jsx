/**
 * Filter & search controls for the Transactions page.
 * Props: filters, categories, onChange(patch), onReset()
 */
import Button from './Button.jsx';
import { useLanguage } from '../context/LanguageContext.jsx';

function FilterBar({ filters, categories, onChange, onReset }) {
  const { t } = useLanguage();

  // Narrow category dropdown when a specific type is selected.
  const visibleCategories = filters.type
    ? categories.filter((c) => c.type === filters.type)
    : categories;

  const hasActiveFilters = Boolean(
    filters.search ||
      filters.type ||
      filters.categoryId ||
      filters.startDate ||
      filters.endDate ||
      filters.sort !== 'date_desc'
  );

  return (
    <section className="card filter-bar">
      <div className="filter-grid">
        <input
          type="search"
          className="filter-control"
          placeholder={t('transactions.searchPlaceholder')}
          value={filters.search}
          onChange={(e) => onChange({ search: e.target.value })}
          aria-label={t('transactions.searchPlaceholder')}
        />

        <select
          className="filter-control"
          value={filters.type}
          onChange={(e) => onChange({ type: e.target.value, categoryId: '' })}
          aria-label={t('transactions.allTypes')}
        >
          <option value="">{t('transactions.allTypes')}</option>
          <option value="income">{t('transactions.income')}</option>
          <option value="expense">{t('transactions.expense')}</option>
        </select>

        <select
          className="filter-control"
          value={filters.categoryId}
          onChange={(e) => onChange({ categoryId: e.target.value })}
          aria-label={t('transactions.allCategories')}
        >
          <option value="">{t('transactions.allCategories')}</option>
          {visibleCategories.map((cat) => (
            <option key={cat.id} value={cat.id}>
              {cat.icon} {cat.name}
            </option>
          ))}
        </select>

        <input
          type="date"
          className="filter-control"
          value={filters.startDate}
          onChange={(e) => onChange({ startDate: e.target.value })}
          title={t('transactions.fromDate')}
          aria-label={t('transactions.fromDate')}
        />

        <input
          type="date"
          className="filter-control"
          value={filters.endDate}
          onChange={(e) => onChange({ endDate: e.target.value })}
          title={t('transactions.toDate')}
          aria-label={t('transactions.toDate')}
        />

        <select
          className="filter-control"
          value={filters.sort}
          onChange={(e) => onChange({ sort: e.target.value })}
          aria-label="Sort"
        >
          <option value="date_desc">{t('transactions.sortNewest')}</option>
          <option value="date_asc">{t('transactions.sortOldest')}</option>
          <option value="amount_desc">{t('transactions.sortAmountHigh')}</option>
          <option value="amount_asc">{t('transactions.sortAmountLow')}</option>
        </select>
      </div>

      {hasActiveFilters && (
        <div className="filter-actions">
          <Button variant="secondary" className="btn-sm" onClick={onReset}>
            {t('transactions.resetFilters')}
          </Button>
        </div>
      )}
    </section>
  );
}

export default FilterBar;
