/**
 * Transactions management page:
 *  - Summary strip of filtered income / expense / net
 *  - FilterBar (search, type, category, date range, sorting)
 *  - Paginated TransactionTable with Edit & Delete
 *  - TransactionFormModal (add / edit) + CategoryManagerModal + ConfirmModal
 */
import { useCallback, useEffect, useState } from 'react';
import api from '../api/client.js';
import Button from '../components/Button.jsx';
import StatCard from '../components/StatCard.jsx';
import FilterBar from '../components/FilterBar.jsx';
import TransactionTable from '../components/TransactionTable.jsx';
import TransactionFormModal from '../components/TransactionFormModal.jsx';
import CategoryManagerModal from '../components/CategoryManagerModal.jsx';
import ConfirmModal from '../components/ConfirmModal.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { useLanguage } from '../context/LanguageContext.jsx';
import { formatCurrency } from '../utils/format.js';

const DEFAULT_FILTERS = {
  search: '',
  type: '',
  categoryId: '',
  startDate: '',
  endDate: '',
  sort: 'date_desc',
};

function TransactionsPage() {
  const { user } = useAuth();
  const toast = useToast();
  const { t, language } = useLanguage();

  const [categories, setCategories] = useState([]);
  const [transactions, setTransactions] = useState([]);
  const [totals, setTotals] = useState({ income: 0, expense: 0, net: 0 });
  const [pagination, setPagination] = useState({ page: 1, limit: 15, total: 0, totalPages: 1 });
  const [filters, setFilters] = useState(DEFAULT_FILTERS);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);

  const [formOpen, setFormOpen] = useState(false);
  const [editingTx, setEditingTx] = useState(null);
  const [categoryModalOpen, setCategoryModalOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const loadCategories = useCallback(async () => {
    try {
      const data = await api.get('/categories');
      setCategories(data.categories);
    } catch (err) {
      toast.error(err.message);
    }
  }, [toast]);

  const loadTransactions = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ page: String(page), limit: '15', sort: filters.sort });
      if (filters.type) params.set('type', filters.type);
      if (filters.categoryId) params.set('categoryId', filters.categoryId);
      if (filters.startDate) params.set('startDate', filters.startDate);
      if (filters.endDate) params.set('endDate', filters.endDate);
      if (filters.search.trim()) params.set('search', filters.search.trim());

      const data = await api.get(`/transactions?${params.toString()}`);
      setTransactions(data.transactions);
      setTotals(data.totals);
      setPagination(data.pagination);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  }, [page, filters, toast]);

  useEffect(() => {
    loadCategories();
  }, [loadCategories]);

  useEffect(() => {
    loadTransactions();
  }, [loadTransactions]);

  const handleFilterChange = (patch) => {
    setFilters((prev) => ({ ...prev, ...patch }));
    setPage(1); // always reset to first page when changing filters
  };

  const handleResetFilters = () => {
    setFilters(DEFAULT_FILTERS);
    setPage(1);
  };

  const openAddModal = () => {
    setEditingTx(null);
    setFormOpen(true);
  };

  const openEditModal = (tx) => {
    setEditingTx(tx);
    setFormOpen(true);
  };

  const handleSaveTransaction = async (payload) => {
    try {
      if (editingTx) {
        await api.put(`/transactions/${editingTx.id}`, payload);
        toast.success(t('transactions.updated'));
      } else {
        await api.post('/transactions', payload);
        toast.success(t('transactions.created'));
      }
      setFormOpen(false);
      setEditingTx(null);
      await Promise.all([loadTransactions(), loadCategories()]);
    } catch (err) {
      toast.error(err.message);
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    try {
      await api.delete(`/transactions/${deleteTarget.id}`);
      toast.success(t('transactions.deleted'));
      setDeleteTarget(null);
      await Promise.all([loadTransactions(), loadCategories()]);
    } catch (err) {
      toast.error(err.message);
      setDeleteTarget(null);
    }
  };

  const money = (val) => formatCurrency(val, user?.currency, language);

  return (
    <div className="transactions-page">
      <section className="page-header">
        <div>
          <h2>{t('nav.transactions')}</h2>
          <p className="text-muted">{t('transactions.subtitle')}</p>
        </div>
        <div className="page-actions">
          <Button variant="secondary" onClick={() => setCategoryModalOpen(true)}>
            🏷️ {t('transactions.manageCategories')}
          </Button>
          <Button onClick={openAddModal}>
            + {t('transactions.addNew')}
          </Button>
        </div>
      </section>

      {/* Filtered totals */}
      <section className="totals-grid">
        <StatCard
          title={t('transactions.filteredIncome')}
          value={money(totals.income)}
          icon="📈"
          variant="success"
        />
        <StatCard
          title={t('transactions.filteredExpense')}
          value={money(totals.expense)}
          icon="📉"
          variant="danger"
        />
        <StatCard
          title={t('transactions.filteredNet')}
          value={money(totals.net)}
          icon={totals.net >= 0 ? '💰' : '⚠️'}
          variant={totals.net >= 0 ? 'primary' : 'warning'}
        />
      </section>

      <FilterBar
        filters={filters}
        categories={categories}
        onChange={handleFilterChange}
        onReset={handleResetFilters}
      />

      <TransactionTable
        transactions={transactions}
        pagination={pagination}
        loading={loading}
        currency={user?.currency}
        onEdit={openEditModal}
        onDelete={setDeleteTarget}
        onPageChange={setPage}
      />

      <TransactionFormModal
        open={formOpen}
        initialData={editingTx}
        categories={categories}
        onSave={handleSaveTransaction}
        onClose={() => {
          setFormOpen(false);
          setEditingTx(null);
        }}
      />

      <CategoryManagerModal
        open={categoryModalOpen}
        categories={categories}
        onRefresh={async () => {
          await loadCategories();
          await loadTransactions();
        }}
        onClose={() => setCategoryModalOpen(false)}
      />

      <ConfirmModal
        open={Boolean(deleteTarget)}
        danger
        title={t('transactions.deleteConfirmTitle')}
        message={t('transactions.deleteConfirmText')}
        confirmText={t('transactions.delete')}
        onConfirm={confirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}

export default TransactionsPage;
