/**
 * FilterBar.jsx – arama, filtreleme ve sıralama alanları.
 * PROPS: filters (seçili değerler), categories, onChange(degisiklik), onReset()
 */
import React from 'react';
import Button from './Button.jsx';

const FilterBar = (props) => {
  const filters = props.filters;
  // Tür seçiliyse sadece o türün kategorileri listelenir
  const categoryOptions = props.categories.filter((category) => !filters.type || category.type === filters.type);

  // Her alan değişince üst bileşene sadece değişen bilgi gönderilir
  const searchChangeHandler = (event) => props.onChange({ search: event.target.value });
  const typeChangeHandler = (event) => props.onChange({ type: event.target.value, categoryId: '' });
  const categoryChangeHandler = (event) => props.onChange({ categoryId: event.target.value });
  const startChangeHandler = (event) => props.onChange({ startDate: event.target.value });
  const endChangeHandler = (event) => props.onChange({ endDate: event.target.value });
  const sortChangeHandler = (event) => props.onChange({ sort: event.target.value });

  return (
    <section className="card filters">
      <input type="search" placeholder="Search description or category..." value={filters.search} onChange={searchChangeHandler} />
      <select value={filters.type} onChange={typeChangeHandler}>
        <option value="">All types</option>
        <option value="income">Income</option>
        <option value="expense">Expense</option>
      </select>
      <select value={filters.categoryId} onChange={categoryChangeHandler}>
        <option value="">All categories</option>
        {categoryOptions.map((category) => (
          <option key={category.id} value={category.id}>{category.icon} {category.name}</option>
        ))}
      </select>
      <input type="date" title="From" value={filters.startDate} onChange={startChangeHandler} />
      <input type="date" title="To" value={filters.endDate} onChange={endChangeHandler} />
      <select value={filters.sort} onChange={sortChangeHandler}>
        <option value="date_desc">Newest first</option>
        <option value="date_asc">Oldest first</option>
        <option value="amount_desc">Highest amount</option>
        <option value="amount_asc">Lowest amount</option>
      </select>
      <Button variant="secondary" className="btn-sm" onClick={props.onReset}>Reset</Button>
    </section>
  );
};

export default FilterBar;
