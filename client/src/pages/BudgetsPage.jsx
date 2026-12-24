/**
 * Bütçe sayfası: özet kartları, aylık/yıllık filtre, bütçe kartları,
 * ekle/düzenle penceresi ve silme onayı.
 */
import { useCallback, useEffect, useState } from 'react';
import api from '../api/apiClient.js';
import Button from '../components/Button.jsx';
import Icon from '../components/Icon.jsx';
import StatCard from '../components/StatCard.jsx';
import BudgetCard from '../components/BudgetCard.jsx';
import BudgetFormModal from '../components/BudgetFormModal.jsx';
import ConfirmModal from '../components/ConfirmModal.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { formatCurrency } from '../utils/formatters.js';

/**
 * Yıllık görünüm: yıllık bütçeler olduğu gibi, aylık bütçeler ise 12 ile çarpılıp
 * o yılın toplam harcamasıyla karşılaştırılır. Aynı kategoride ayrıca yıllık bütçe
 * varsa aylık olan eklenmez (iki kez sayılmasın).
 */
function toYearlyView(budgets) {
  const yearly = budgets.filter((b) => b.period === 'yearly');
  const covered = new Set(yearly.map((b) => b.category_id));
  const fromMonthly = budgets
    .filter((b) => b.period === 'monthly' && !covered.has(b.category_id))
    .map((b) => ({
      ...b,
      period: 'yearly',
      amount: b.amount * 12,
      spent: b.year_spent,
      percent: Math.round((b.year_spent / (b.amount * 12)) * 100),
      monthlyAmount: b.amount, // kartta "× 12" bilgisini göstermek için
      source: b, // veritabanındaki asıl aylık bütçe
    }));
  return [...yearly, ...fromMonthly];
}

function BudgetsPage() {
  const { user } = useAuth();
  const toast = useToast();

  const [budgets, setBudgets] = useState(null); // null = yükleniyor
  const [threshold, setThreshold] = useState(80);
  const [categories, setCategories] = useState([]);
  const [periodFilter, setPeriodFilter] = useState('monthly');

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

  // Seçili döneme göre bütçeler ve toplamları
  const visible = periodFilter === 'monthly' ? budgets.filter((b) => b.period === 'monthly') : toYearlyView(budgets);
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
        <div className="header-actions">
          {/* Dönem filtresi */}
          <div className="period-tabs">
            {['monthly', 'yearly'].map((p) => (
              <button key={p} className={`tab-btn ${periodFilter === p ? 'active' : ''}`} onClick={() => setPeriodFilter(p)}>
                {p[0].toUpperCase() + p.slice(1)}
              </button>
            ))}
          </div>
          <Button onClick={() => openForm()}><Icon name="plus" size={16} /> Add budget</Button>
        </div>
      </div>

      <section className="stat-grid three">
        <StatCard title="Total Budgeted" value={money(totalLimit)} icon="goals" />
        <StatCard title="Total Spent" value={money(totalSpent)} icon="down" variant={totalSpent > totalLimit ? 'danger' : 'success'} />
        <StatCard title="Left to Spend" value={money(totalLimit - totalSpent)} subtitle={`${alertsCount} of ${visible.length} budget(s) at ${threshold}%+`} icon="wallet" variant={alertsCount > 0 ? 'warning' : 'primary'} />
      </section>

      {visible.length === 0 ? (
        <div className="card empty-state">
          <p className="text-muted">No budgets set for this period yet.</p>
          <Button onClick={() => openForm()}>Create your first budget</Button>
        </div>
      ) : (
        <section className="budget-grid">
          {/* Düzenle/sil her zaman gerçek kayıt (source) üzerinde çalışır, 12 ile çarpılmış kopyada değil */}
          {visible.map((b) => (
            <BudgetCard key={b.id} budget={b} threshold={threshold} currency={user.currency} onEdit={() => openForm(b.source || b)} onDelete={() => setDeleteTarget(b.source || b)} />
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
