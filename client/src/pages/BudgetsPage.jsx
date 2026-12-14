/**
 * Budgets page: summary stats, period filter, budget progress cards,
 * add/edit dialog and delete confirmation.
 */
import { useCallback, useEffect, useState } from 'react';
import api from '../api/apiClient.js';
import Button from '../components/Button.jsx';
import StatCard from '../components/StatCard.jsx';
import BudgetCard from '../components/BudgetCard.jsx';
import BudgetFormModal from '../components/BudgetFormModal.jsx';
import ConfirmModal from '../components/ConfirmModal.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { formatCurrency } from '../utils/formatters.js';

function BudgetsPage() {
  const { user } = useAuth();
  const toast = useToast();

  const [budgets, setBudgets] = useState(null); // null = loading
  const [threshold, setThreshold] = useState(80);
  const [categories, setCategories] = useState([]);
  const [periodFilter, setPeriodFilter] = useState('all');

  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const loadBudgets = useCallback(() => {
    api
      .get('/budgets')
      .then((data) => {
        setBudgets(data.budgets);
        setThreshold(data.warningThreshold);
      })
      .catch((err) => toast.error(err.message));
  }, [toast]);

  useEffect(loadBudgets, [loadBudgets]);

  useEffect(() => {
    api
      .get('/categories')
      .then((data) => setCategories(data.categories.filter((c) => c.type === 'expense')))
      .catch((err) => toast.error(err.message));
  }, [toast]);

  const openForm = (budget = null) => {
    setEditing(budget);
    setFormOpen(true);
  };

  const handleSave = async (payload) => {
    try {
      if (editing) await api.put(`/budgets/${editing.id}`, payload);
      else await api.post('/budgets', payload);
      toast.success(editing ? 'Budget updated.' : 'Budget created.');
      setFormOpen(false);
      loadBudgets();
    } catch (err) {
      toast.error(err.message);
    }
  };

  const handleDelete = async () => {
    try {
      await api.delete(`/budgets/${deleteTarget.id}`);
      toast.success('Budget deleted.');
      loadBudgets();
    } catch (err) {
      toast.error(err.message);
    }
    setDeleteTarget(null);
  };

  if (!budgets) return <p className="text-muted">Loading...</p>;

  const visible = periodFilter === 'all' ? budgets : budgets.filter((b) => b.period === periodFilter);
  const totalLimit = visible.reduce((sum, b) => sum + b.amount, 0);
  const totalSpent = visible.reduce((sum, b) => sum + b.spent, 0);
  const alertsCount = visible.filter((b) => b.percent >= threshold).length;
  const money = (v) => formatCurrency(v, user.currency);

  return (
    <div className="stack">
      <div className="page-header">
        <div>
          <h2>Budgets</h2>
          <p className="text-muted">Set monthly or yearly spending limits per category and track your progress.</p>
        </div>
        <Button onClick={() => openForm()}>+ Add Budget</Button>
      </div>

      <section className="stat-grid three">
        <StatCard title="Total Budgeted" value={money(totalLimit)} icon="🎯" />
        <StatCard title="Total Spent" value={money(totalSpent)} icon="💸" variant={totalSpent > totalLimit ? 'danger' : 'success'} />
        <StatCard title={`Alerts (${threshold}%+)`} value={alertsCount} subtitle={`${visible.length} active budget(s)`} icon="⚠️" variant={alertsCount > 0 ? 'warning' : 'primary'} />
      </section>

      <div className="period-tabs">
        {['all', 'monthly', 'yearly'].map((p) => (
          <button key={p} className={`tab-btn ${periodFilter === p ? 'active' : ''}`} onClick={() => setPeriodFilter(p)}>
            {p[0].toUpperCase() + p.slice(1)}
          </button>
        ))}
      </div>

      {visible.length === 0 ? (
        <div className="card empty-state">
          <p className="text-muted">No budgets set for this period yet.</p>
          <Button onClick={() => openForm()}>Create your first budget</Button>
        </div>
      ) : (
        <section className="budget-grid">
          {visible.map((b) => (
            <BudgetCard key={b.id} budget={b} threshold={threshold} currency={user.currency} onEdit={openForm} onDelete={setDeleteTarget} />
          ))}
        </section>
      )}

      <BudgetFormModal open={formOpen} initialData={editing} categories={categories} onSave={handleSave} onClose={() => setFormOpen(false)} />

      <ConfirmModal
        open={Boolean(deleteTarget)}
        danger
        title="Delete budget?"
        message={`Remove the ${deleteTarget?.period} budget for "${deleteTarget?.category_name}"?`}
        confirmText="Delete"
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}

export default BudgetsPage;
