/** Search / filter / sort controls. Props: filters, categories, onChange(patch), onReset() */
import Button from './Button.jsx';

function FilterBar({ filters, categories, onChange, onReset }) {
  // When a type is selected only show categories of that type
  const categoryOptions = categories.filter((c) => !filters.type || c.type === filters.type);

  return (
    <section className="card filters">
      <input type="search" placeholder="Search description or category..." value={filters.search} onChange={(e) => onChange({ search: e.target.value })} />
      <select value={filters.type} onChange={(e) => onChange({ type: e.target.value, categoryId: '' })}>
        <option value="">All types</option>
        <option value="income">Income</option>
        <option value="expense">Expense</option>
      </select>
      <select value={filters.categoryId} onChange={(e) => onChange({ categoryId: e.target.value })}>
        <option value="">All categories</option>
        {categoryOptions.map((c) => <option key={c.id} value={c.id}>{c.icon} {c.name}</option>)}
      </select>
      <input type="date" title="From" value={filters.startDate} onChange={(e) => onChange({ startDate: e.target.value })} />
      <input type="date" title="To" value={filters.endDate} onChange={(e) => onChange({ endDate: e.target.value })} />
      <select value={filters.sort} onChange={(e) => onChange({ sort: e.target.value })}>
        <option value="date_desc">Newest first</option>
        <option value="date_asc">Oldest first</option>
        <option value="amount_desc">Highest amount</option>
        <option value="amount_asc">Lowest amount</option>
      </select>
      <Button variant="secondary" className="btn-sm" onClick={onReset}>Reset</Button>
    </section>
  );
}

export default FilterBar;
