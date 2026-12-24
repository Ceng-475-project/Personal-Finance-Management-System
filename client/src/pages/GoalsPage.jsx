/**
 * Hedefler sayfası: özet kartları, hedef kartları, ekle/düzenle penceresi,
 * para ekleme penceresi ve silme onayı.
 */
import { useCallback, useEffect, useState } from 'react';
import api from '../api/apiClient.js';
import Button from '../components/Button.jsx';
import Icon from '../components/Icon.jsx';
import StatCard from '../components/StatCard.jsx';
import GoalCard from '../components/GoalCard.jsx';
import GoalFormModal from '../components/GoalFormModal.jsx';
import ContributionModal from '../components/ContributionModal.jsx';
import ConfirmModal from '../components/ConfirmModal.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { formatCurrency } from '../utils/formatters.js';

function GoalsPage() {
  const { user } = useAuth();
  const toast = useToast();

  const [goals, setGoals] = useState(null); // null = yükleniyor
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [contributingTo, setContributingTo] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const loadGoals = useCallback(() => {
    api.get('/goals').then((data) => setGoals(data.goals)).catch((err) => toast.error(err.message));
  }, [toast]);

  useEffect(loadGoals, [loadGoals]);

  const openForm = (goal = null) => {
    setEditing(goal);
    setFormOpen(true);
  };

  const handleSave = async (payload) => {
    try {
      if (editing) await api.put(`/goals/${editing.id}`, payload);
      else await api.post('/goals', payload);
      toast.success(editing ? 'Goal updated.' : 'Goal created.');
      setFormOpen(false);
      loadGoals();
    } catch (err) {
      toast.error(err.message);
    }
  };

  const handleContribute = async (goalId, payload) => {
    try {
      const res = await api.post(`/goals/${goalId}/contributions`, payload);
      toast.success('Contribution added.');
      if (res.milestone) toast.info(res.milestone);
      setContributingTo(null);
      loadGoals();
    } catch (err) {
      toast.error(err.message);
    }
  };

  const handleDelete = async () => {
    try {
      await api.delete(`/goals/${deleteTarget.id}`);
      toast.success('Goal deleted.');
      loadGoals();
    } catch (err) {
      toast.error(err.message);
    }
    setDeleteTarget(null);
  };

  if (!goals) return <p className="text-muted">Loading...</p>;

  // Üstteki özet kartlarının hesapları
  const totalSaved = goals.reduce((s, g) => s + g.current_amount, 0);
  const totalTarget = goals.reduce((s, g) => s + g.target_amount, 0);
  const completedCount = goals.filter((g) => g.status === 'completed').length;
  const money = (v) => formatCurrency(v, user.currency);

  return (
    <div className="stack">
      <div className="page-header">
        <div>
          <h2>Financial Goals</h2>
          <p className="text-muted">Set saving targets, add contributions and track how much to save each month.</p>
        </div>
        <Button onClick={() => openForm()}><Icon name="plus" size={16} /> New goal</Button>
      </div>

      <section className="stat-grid three">
        <StatCard title="Total Saved" value={money(totalSaved)} icon="up" variant="success" />
        <StatCard title="Total Target" value={money(totalTarget)} icon="goals" />
        <StatCard title="Completed" value={`${completedCount} / ${goals.length}`} icon="check" variant="primary" />
      </section>

      {goals.length === 0 ? (
        <div className="card empty-state">
          <p className="text-muted">No financial goals yet. Create your first saving target!</p>
          <Button onClick={() => openForm()}>Create a goal</Button>
        </div>
      ) : (
        <section className="budget-grid">
          {goals.map((g) => (
            <GoalCard key={g.id} goal={g} currency={user.currency} onContribute={setContributingTo} onEdit={openForm} onDelete={setDeleteTarget} />
          ))}
        </section>
      )}

      <GoalFormModal open={formOpen} initialData={editing} onSave={handleSave} onClose={() => setFormOpen(false)} />
      <ContributionModal goal={contributingTo} onSave={handleContribute} onClose={() => setContributingTo(null)} />
      <ConfirmModal
        open={Boolean(deleteTarget)}
        danger
        title="Delete goal?"
        message={`Delete "${deleteTarget?.title}" and its contribution history?`}
        confirmText="Delete"
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}

export default GoalsPage;
