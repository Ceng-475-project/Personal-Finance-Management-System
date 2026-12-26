/**
 * BudgetsPage.js – bütçe sayfası.
 *
 *  Listele  : GET    /budgets
 *  Ekle     : POST   /budgets
 *  Güncelle : PUT    /budgets/:id
 *  Sil      : DELETE /budgets/:id
 */
import React, { useState, useEffect } from 'react';
import api from '../api/apiClient';
import Button from '../components/UI/Button';
import Icon from '../components/UI/Icon';
import StatCard from '../components/UI/StatCard';
import BudgetCard from '../components/Budgets/BudgetCard';
import BudgetFormModal from '../components/Budgets/BudgetFormModal';
import ConfirmModal from '../components/UI/ConfirmModal';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { formatCurrency } from '../utils/formatters';
import './BudgetsPage.css';

/**
 * Yıllık görünüm: yıllık bütçeler olduğu gibi, aylık bütçeler ise 12 ile çarpılıp
 * o yılın toplam harcamasıyla karşılaştırılır. Aynı kategoride ayrıca yıllık bütçe
 * varsa aylık olan eklenmez (iki kez sayılmasın).
 */
const toYearlyView = (budgets) => {
  const yearly = budgets.filter((budget) => budget.period === 'yearly');
  const coveredIds = yearly.map((budget) => budget.category_id); // yıllık bütçesi olan kategoriler

  const fromMonthly = budgets
    .filter((budget) => budget.period === 'monthly' && !coveredIds.includes(budget.category_id))
    .map((budget) => ({
      ...budget, // eski alanlar kopyalanır, aşağıdakiler değiştirilir
      period: 'yearly',
      amount: budget.amount * 12,
      spent: budget.year_spent,
      percent: Math.round((budget.year_spent / (budget.amount * 12)) * 100),
      monthlyAmount: budget.amount, // kartta "× 12" yazısı için
      source: budget, // veritabanındaki asıl aylık bütçe
    }));

  return [...yearly, ...fromMonthly];
};

const BudgetsPage = () => {
  const { user } = useAuth();
  const toast = useToast();

  const [budgets, setBudgets] = useState(null); // null = yükleniyor
  const [threshold, setThreshold] = useState(80); // uyarı yüzdesi (sunucudan gelir)
  const [categories, setCategories] = useState([]);
  const [periodFilter, setPeriodFilter] = useState('monthly');

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingBudget, setEditingBudget] = useState(null);
  const [deletingBudget, setDeletingBudget] = useState(null);

  // ---------- LİSTELE (GET) ----------
  const loadBudgets = () => {
    api
      .get('/budgets')
      .then((data) => {
        setBudgets(data.budgets);
        setThreshold(data.warningThreshold);
      })
      .catch((error) => toast.error(error.message));
  };

  useEffect(() => {
    loadBudgets();

    // Bütçe sadece gider kategorilerine konur
    api
      .get('/categories')
      .then((data) => setCategories(data.categories.filter((category) => category.type === 'expense')))
      .catch((error) => toast.error(error.message));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const openFormHandler = (budget = null) => {
    setEditingBudget(budget);
    setIsFormOpen(true);
  };

  // ---------- EKLE (POST) veya GÜNCELLE (PUT) ----------
  const saveBudgetHandler = (budgetData) => {
    const request = editingBudget ? api.put(`/budgets/${editingBudget.id}`, budgetData) : api.post('/budgets', budgetData);

    return request
      .then(() => {
        toast.success(editingBudget ? 'Budget updated.' : 'Budget created.');
        setIsFormOpen(false);
        loadBudgets();
      })
      .catch((error) => toast.error(error.message));
  };

  // ---------- SİL (DELETE) ----------
  const deleteBudgetHandler = () => {
    api
      .delete(`/budgets/${deletingBudget.id}`)
      .then(() => {
        toast.success('Budget deleted.');
        loadBudgets();
      })
      .catch((error) => toast.error(error.message))
      .finally(() => setDeletingBudget(null));
  };

  if (!budgets) return <p className="text-muted">Loading...</p>;

  // Seçili döneme göre bütçeler ve toplamları
  const visibleBudgets =
    periodFilter === 'monthly' ? budgets.filter((budget) => budget.period === 'monthly') : toYearlyView(budgets);
  // Toplam limit ve toplam harcama: her bütçe tek tek eklenir
  let totalLimit = 0;
  let totalSpent = 0;
  visibleBudgets.forEach((budget) => {
    totalLimit += budget.amount;
    totalSpent += budget.spent;
  });
  const alertCount = visibleBudgets.filter((budget) => budget.percent >= threshold).length;
  const money = (value) => formatCurrency(value, user.currency);

  return (
    <div className="stack budgets-page">
      <div className="page-header">
        <div>
          <h2>Budgets</h2>
          <p className="text-muted">Set monthly or yearly spending limits per category and track your progress.</p>
        </div>
        <div className="header-actions">
          {/* Aylık / yıllık sekmeleri */}
          <div className="period-tabs">
            <button className={`tab-btn ${periodFilter === 'monthly' ? 'active' : ''}`} onClick={() => setPeriodFilter('monthly')}>Monthly</button>
            <button className={`tab-btn ${periodFilter === 'yearly' ? 'active' : ''}`} onClick={() => setPeriodFilter('yearly')}>Yearly</button>
          </div>
          <Button onClick={() => openFormHandler()}>
            <Icon name="plus" size={16} /> Add budget
          </Button>
        </div>
      </div>

      <section className="stat-grid three">
        <StatCard title="Total Budgeted" value={money(totalLimit)} icon="goals" />
        <StatCard title="Total Spent" value={money(totalSpent)} icon="down" variant={totalSpent > totalLimit ? 'danger' : 'success'} />
        <StatCard title="Left to Spend" value={money(totalLimit - totalSpent)} subtitle={`${alertCount} of ${visibleBudgets.length} budget(s) at ${threshold}%+`} icon="wallet" variant={alertCount > 0 ? 'warning' : 'primary'} />
      </section>

      {visibleBudgets.length === 0 ? (
        <div className="card empty-state">
          <p className="text-muted">No budgets set for this period yet.</p>
          <Button onClick={() => openFormHandler()}>Create your first budget</Button>
        </div>
      ) : (
        <section className="budget-grid">
          {/* Düzenle / sil her zaman gerçek kayıt (source) üzerinde çalışır */}
          {visibleBudgets.map((budget) => (
            <BudgetCard
              key={budget.id}
              budget={budget}
              threshold={threshold}
              currency={user.currency}
              onEdit={() => openFormHandler(budget.source || budget)}
              onDelete={() => setDeletingBudget(budget.source || budget)}
            />
          ))}
        </section>
      )}

      <BudgetFormModal open={isFormOpen} initialData={editingBudget} categories={categories} onSave={saveBudgetHandler} onClose={() => setIsFormOpen(false)} />
      <ConfirmModal
        open={Boolean(deletingBudget)}
        danger
        title="Delete budget?"
        message={`Remove the ${deletingBudget ? deletingBudget.period : ''} budget for "${deletingBudget ? deletingBudget.category_name : ''}"?`}
        confirmText="Delete"
        onConfirm={deleteBudgetHandler}
        onCancel={() => setDeletingBudget(null)}
      />
    </div>
  );
};

export default BudgetsPage;
