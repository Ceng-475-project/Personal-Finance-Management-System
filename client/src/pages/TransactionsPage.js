/**
 * TransactionsPage.js – gelir / gider kayıtları sayfası.
 *
 *  Listele  : GET    /transactions?page=..&search=..
 *  Ekle     : POST   /transactions
 *  Güncelle : PUT    /transactions/:id
 *  Sil      : DELETE /transactions/:id
 *
 * Sunucu tarafı: server/src/routes/transactionRoutes.js
 */
import React, { useState, useEffect } from 'react';
import api from '../api/apiClient';
import Button from '../components/UI/Button';
import Icon from '../components/UI/Icon';
import StatCard from '../components/UI/StatCard';
import FilterBar from '../components/Transactions/FilterBar';
import TransactionTable from '../components/Transactions/TransactionTable';
import MonthSelect, { getMonthRange, getLastMonths } from '../components/Transactions/MonthSelect';
import TransactionFormModal from '../components/Transactions/TransactionFormModal';
import CategoryManagerModal from '../components/Transactions/CategoryManagerModal';
import ConfirmModal from '../components/UI/ConfirmModal';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { formatCurrency } from '../utils/formatters';
import './TransactionsPage.css';

const MONTHS = getLastMonths(); // ay listesi, ilk sıradaki bu ay

// Filtrelerin başlangıç değerleri: sayfa bu ayın kayıtlarıyla açılır
const DEFAULT_FILTERS = { search: '', type: '', categoryId: '', ...getMonthRange(MONTHS[0].value), sort: 'date_desc' };

const TransactionsPage = () => {
  const { user } = useAuth();
  const toast = useToast();

  const [categories, setCategories] = useState([]);
  const [transactions, setTransactions] = useState(null); // null = henüz yükleniyor
  const [totals, setTotals] = useState({ income: 0, expense: 0, net: 0 }); // filtrelenmiş toplamlar
  const [pagination, setPagination] = useState({ page: 1, total: 0, totalPages: 1 });
  const [filters, setFilters] = useState(DEFAULT_FILTERS);
  const [page, setPage] = useState(1); // açık olan tablo sayfası

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingTransaction, setEditingTransaction] = useState(null);
  const [isCategoriesOpen, setIsCategoriesOpen] = useState(false);
  const [deletingTransaction, setDeletingTransaction] = useState(null);

  // ---------- KATEGORİLERİ GETİR (GET) ----------
  const loadCategories = () => {
    api
      .get('/categories')
      .then((data) => setCategories(data.categories))
      .catch((error) => toast.error(error.message));
  };

  // ---------- İŞLEMLERİ LİSTELE (GET) ----------
  const loadTransactions = () => {
    // Sunucuya sadece dolu olan filtreler gönderilir
    const query = new URLSearchParams({ page: page, limit: 15 });
    Object.keys(filters).forEach((key) => {
      if (filters[key]) query.append(key, filters[key]);
    });

    api
      .get(`/transactions?${query}`)
      .then((data) => {
        // Son sayfadaki tek kayıt silindiyse bir önceki sayfaya dönülür
        if (page > data.pagination.totalPages) {
          setPage(data.pagination.totalPages);
          return;
        }
        setTransactions(data.transactions);
        setTotals(data.totals);
        setPagination(data.pagination);
      })
      .catch((error) => toast.error(error.message));
  };

  // Kategoriler sayfa açılınca bir kez yüklenir
  useEffect(() => {
    loadCategories();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // İşlemler, sayfa numarası veya filtre her değiştiğinde yeniden yüklenir
  useEffect(() => {
    loadTransactions();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page, filters]);

  // change: sadece değişen alan, örn. { type: 'income' }
  const filterChangeHandler = (change) => {
    setFilters((prevFilters) => ({ ...prevFilters, ...change }));
    setPage(1); // filtre değişince ilk sayfaya dönülür
  };

  const openFormHandler = (transaction = null) => {
    setEditingTransaction(transaction);
    setIsFormOpen(true);
  };

  // ---------- EKLE (POST) veya GÜNCELLE (PUT) ----------
  const saveTransactionHandler = (transactionData) => {
    const request = editingTransaction
      ? api.put(`/transactions/${editingTransaction.id}`, transactionData)
      : api.post('/transactions', transactionData);

    return request
      .then((data) => {
        toast.success(editingTransaction ? 'Transaction updated.' : 'Transaction added.');
        // Sunucudan gelen bütçe uyarıları (%80 / %100) gösterilir
        if (data.alerts) data.alerts.forEach((message) => toast.warning(message));
        setIsFormOpen(false);
        loadTransactions();
      })
      .catch((error) => toast.error(error.message));
  };

  // ---------- SİL (DELETE) ----------
  const deleteTransactionHandler = () => {
    api
      .delete(`/transactions/${deletingTransaction.id}`)
      .then(() => {
        toast.success('Transaction deleted.');
        loadTransactions();
      })
      .catch((error) => toast.error(error.message))
      .finally(() => setDeletingTransaction(null));
  };

  // Kategori eklenip silinince iki liste de yenilenir
  const refreshHandler = () => {
    loadCategories();
    loadTransactions();
  };

  const money = (value) => formatCurrency(value, user.currency);

  // Tarih filtrelerine bakarak hangi ayın seçili olduğunu bul
  let selectedMonth = 'custom';
  if (!filters.startDate && !filters.endDate) selectedMonth = 'all';
  MONTHS.forEach((month) => {
    const range = getMonthRange(month.value);
    if (filters.startDate === range.startDate && filters.endDate === range.endDate) selectedMonth = month.value;
  });
  const found = MONTHS.find((month) => month.value === selectedMonth);
  let periodName = found ? found.label : 'Selected dates';
  if (selectedMonth === 'all') periodName = 'All time';

  return (
    <div className="stack transactions-page">
      <div className="page-header">
        <div>
          <h2>Transactions</h2>
          <p className="text-muted">Track, filter and manage all your income and expenses.</p>
        </div>
        <div className="header-actions">
          <Button variant="secondary" onClick={() => setIsCategoriesOpen(true)}>
            <Icon name="tag" size={16} /> Manage categories
          </Button>
          <Button onClick={() => openFormHandler()}>
            <Icon name="plus" size={16} /> Add transaction
          </Button>
        </div>
      </div>

      <MonthSelect months={MONTHS} value={selectedMonth} onChange={filterChangeHandler} />

      <section className="stat-grid three">
        <StatCard title={`Income · ${periodName}`} value={money(totals.income)} icon="up" variant="success" />
        <StatCard title={`Expense · ${periodName}`} value={money(totals.expense)} icon="down" variant="danger" />
        <StatCard title={`Net · ${periodName}`} value={money(totals.net)} icon="wallet" variant={totals.net >= 0 ? 'primary' : 'warning'} />
      </section>

      <FilterBar filters={filters} categories={categories} onChange={filterChangeHandler} onReset={() => filterChangeHandler(DEFAULT_FILTERS)} />

      <TransactionTable
        transactions={transactions}
        pagination={pagination}
        currency={user.currency}
        onEdit={openFormHandler}
        onDelete={setDeletingTransaction}
        onPageChange={setPage}
      />

      <TransactionFormModal open={isFormOpen} initialData={editingTransaction} categories={categories} onSave={saveTransactionHandler} onClose={() => setIsFormOpen(false)} />
      <CategoryManagerModal open={isCategoriesOpen} categories={categories} onRefresh={refreshHandler} onClose={() => setIsCategoriesOpen(false)} />
      <ConfirmModal
        open={Boolean(deletingTransaction)}
        danger
        title="Delete transaction?"
        message="This action cannot be undone."
        confirmText="Delete"
        onConfirm={deleteTransactionHandler}
        onCancel={() => setDeletingTransaction(null)}
      />
    </div>
  );
};

export default TransactionsPage;
