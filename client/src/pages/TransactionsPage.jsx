/**
 * Transactions page: filtered totals, filter bar, paginated table,
 * add/edit dialog, category manager and delete confirmation.
 */
import { useCallback, useEffect, useState } from 'react';
import api from '../api/apiClient.js';
import Button from '../components/Button.jsx';
import StatCard from '../components/StatCard.jsx';
import FilterBar from '../components/FilterBar.jsx';
import TransactionTable from '../components/TransactionTable.jsx';
import TransactionFormModal from '../components/TransactionFormModal.jsx';
import CategoryManagerModal from '../components/CategoryManagerModal.jsx';
import ConfirmModal from '../components/ConfirmModal.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { formatCurrency } from '../utils/formatters.js';

const DEFAULT_FILTERS = { search: '', type: '', categoryId: '', startDate: '', endDate: '', sort: 'date_desc' };

function TransactionsPage() {
  const { user } = useAuth();
  const toast = useToast();

  const [categories, setCategories] = useState([]);
  const [transactions, setTransactions] = useState(null); // null = still loading
  const [totals, setTotals] = useState({ income: 0, expense: 0, net: 0 });
  const [pagination, setPagination] = useState({ page: 1, total: 0, totalPages: 1 });
  const [filters, setFilters] = useState(DEFAULT_FILTERS);
  const [page, setPage] = useState(1);

  const [formOpen, setFormOpen] = useState(false);
  const [editingTx, setEditingTx] = useState(null);
  const [categoriesOpen, setCategoriesOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const loadCategories = useCallback(() => {
    api.get('/categories').then((data) => setCategories(data.categories)).catch((err) => toast.error(err.message));
  }, [toast]);

  const loadTransactions = useCallback(() => {
    // send only the filters that have a value
    const active = Object.fromEntries(Object.entries(filters).filter(([, value]) => value));
    api
      .get(`/transactions?${new URLSearchParams({ page, limit: 15, ...active })}`)
      .then((data) => {
        setTransactions(data.transactions);
        setTotals(data.totals);
        setPagination(data.pagination);
      })
      .catch((err) => toast.error(err.message));
  }, [page, filters, toast]);

  useEffect(loadCategories, [loadCategories]);
  useEffect(loadTransactions, [loadTransactions]);

  const changeFilters = (patch) => {
    setFilters((f) => ({ ...f, ...patch }));
    setPage(1); // go back to the first page when a filter changes
  };

  const openForm = (tx = null) => {
    setEditingTx(tx);
    setFormOpen(true);
  };

  const handleSave = async (payload) => {
    try {
      const res = editingTx
        ? await api.put(`/transactions/${editingTx.id}`, payload)
        : await api.post('/transactions', payload);
      toast.success(editingTx ? 'Transaction updated.' : 'Transaction added.');
      // show budget warnings (80% / 100%) returned by the server
      res.alerts?.forEach((msg) => toast.warning(msg));
      setFormOpen(false);
      loadTransactions();
    } catch (err) {
      toast.error(err.message);
    }
  };

  const handleDelete = async () => {
    try {
      await api.delete(`/transactions/${deleteTarget.id}`);
      toast.success('Transaction deleted.');
      loadTransactions();
    } catch (err) {
      toast.error(err.message);
    }
    setDeleteTarget(null);
  };

  const money = (value) => formatCurrency(value, user.currency);

  return (
    <div className="stack">
      <div className="page-header">
        <div>
          <h2>Transactions</h2>
          <p className="text-muted">Track, filter and manage all your income and expenses.</p>
        </div>
        <div>
          <Button variant="secondary" onClick={() => setCategoriesOpen(true)}>🏷️ Categories</Button>{' '}
          <Button onClick={() => openForm()}>+ Add Transaction</Button>
        </div>
      </div>

      <section className="stat-grid three">
        <StatCard title="Filtered Income" value={money(totals.income)} icon="📈" variant="success" />
        <StatCard title="Filtered Expense" value={money(totals.expense)} icon="📉" variant="danger" />
        <StatCard title="Filtered Net" value={money(totals.net)} icon="💰" variant={totals.net >= 0 ? 'primary' : 'warning'} />
      </section>

      <FilterBar filters={filters} categories={categories} onChange={changeFilters} onReset={() => changeFilters(DEFAULT_FILTERS)} />

      <TransactionTable
        transactions={transactions}
        pagination={pagination}
        currency={user.currency}
        onEdit={openForm}
        onDelete={setDeleteTarget}
        onPageChange={setPage}
      />

      <TransactionFormModal open={formOpen} initialData={editingTx} categories={categories} onSave={handleSave} onClose={() => setFormOpen(false)} />
      <CategoryManagerModal
        open={categoriesOpen}
        categories={categories}
        onRefresh={() => { loadCategories(); loadTransactions(); }}
        onClose={() => setCategoriesOpen(false)}
      />
      <ConfirmModal
        open={Boolean(deleteTarget)}
        danger
        title="Delete transaction?"
        message="This action cannot be undone."
        confirmText="Delete"
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}

export default TransactionsPage;
