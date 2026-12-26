/**
 * GoalsPage.js – Hedefler sayfası.
 *
 *  Listele  : GET    /goals
 *  Ekle     : POST   /goals
 *  Güncelle : PUT    /goals/:id
 *  Sil      : DELETE /goals/:id
 *  Para ekle: POST   /goals/:id/contributions
 *
 * Sunucu tarafı: server/src/routes/goalRoutes.js
 */
import React, { useState, useEffect } from 'react';
import api from '../api/apiClient'; // istek fonksiyonları
import Button from '../components/UI/Button';
import Icon from '../components/UI/Icon';
import StatCard from '../components/UI/StatCard'; // üstteki özet kartı
import GoalCard from '../components/Goals/GoalCard'; // tek bir hedefin kartı
import GoalFormModal from '../components/Goals/GoalFormModal'; // ekle / düzenle penceresi
import ContributionModal from '../components/Goals/ContributionModal'; // para ekleme penceresi
import ConfirmModal from '../components/UI/ConfirmModal'; // "emin misin?" penceresi
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { formatCurrency } from '../utils/formatters';
import './BudgetsPage.css'; // hedef kartları bütçe kartlarıyla aynı görünümü kullanır
import './GoalsPage.css';

const GoalsPage = () => {
  const { user } = useAuth(); // giriş yapan kullanıcı (para birimi için)
  const toast = useToast(); // sağ üstteki bildirim kutuları

  // STATE: değeri değişince ekran yeniden çizilir
  const [goals, setGoals] = useState(null); // hedef listesi; null = henüz yükleniyor
  const [isFormOpen, setIsFormOpen] = useState(false); // ekle/düzenle penceresi açık mı
  const [editingGoal, setEditingGoal] = useState(null); // düzenlenen hedef; null = yeni kayıt
  const [contributingGoal, setContributingGoal] = useState(null); // para eklenecek hedef
  const [deletingGoal, setDeletingGoal] = useState(null); // silinmek istenen hedef

  // ---------- LİSTELE (GET) ----------
  const loadGoals = () => {
    api
      .get('/goals') // istek gönderilir, Promise döner
      .then((data) => setGoals(data.goals)) // cevap gelince liste state'e yazılır
      .catch((error) => toast.error(error.message)); // hata olursa kullanıcı uyarılır
  };

  // useEffect + boş dizi []: sayfa ilk açıldığında bir kez çalışır
  useEffect(() => {
    loadGoals();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // goal verilirse düzenleme, verilmezse yeni kayıt penceresi açılır
  const openFormHandler = (goal = null) => {
    setEditingGoal(goal);
    setIsFormOpen(true);
  };

  // ---------- EKLE (POST) veya GÜNCELLE (PUT) ----------
  // goalData, GoalFormModal'dan gelir
  const saveGoalHandler = (goalData) => {
    // Düzenlenen hedef varsa PUT, yoksa POST
    const request = editingGoal ? api.put(`/goals/${editingGoal.id}`, goalData) : api.post('/goals', goalData);

    // return: pencere, işlem bitince butonu tekrar açabilsin
    return request
      .then(() => {
        toast.success(editingGoal ? 'Goal updated.' : 'Goal created.');
        setIsFormOpen(false); // pencereyi kapat
        loadGoals(); // listeyi sunucudan yeniden çek
      })
      .catch((error) => toast.error(error.message));
  };

  // ---------- HEDEFE PARA EKLE (POST) ----------
  const addMoneyHandler = (goalId, contribution) => {
    return api
      .post(`/goals/${goalId}/contributions`, contribution)
      .then((data) => {
        toast.success('Contribution added.');
        if (data.milestone) toast.info(data.milestone); // %25, %50... aşamasına gelindiyse
        setContributingGoal(null);
        loadGoals();
      })
      .catch((error) => toast.error(error.message));
  };

  // ---------- SİL (DELETE) ----------
  const deleteGoalHandler = () => {
    api
      .delete(`/goals/${deletingGoal.id}`)
      .then(() => {
        toast.success('Goal deleted.');
        loadGoals();
      })
      .catch((error) => toast.error(error.message))
      .finally(() => setDeletingGoal(null)); // başarılı da olsa hata da olsa pencere kapanır
  };

  // Veri gelmeden aşağıdaki hesaplar yapılamaz
  if (!goals) return <p className="text-muted">Loading...</p>;

  // Biriken ve hedeflenen toplam: her hedef tek tek eklenir
  let totalSaved = 0;
  let totalTarget = 0;
  goals.forEach((goal) => {
    totalSaved += goal.current_amount;
    totalTarget += goal.target_amount;
  });
  // filter: şarta uyanları seçer
  const completedCount = goals.filter((goal) => goal.status === 'completed').length;

  return (
    <div className="stack goals-page">
      {/* Başlık ve "yeni hedef" butonu */}
      <div className="page-header">
        <div>
          <h2>Financial Goals</h2>
          <p className="text-muted">Set saving targets, add contributions and track how much to save each month.</p>
        </div>
        <Button onClick={() => openFormHandler()}>
          <Icon name="plus" size={16} /> New goal
        </Button>
      </div>

      {/* Özet kartları: değerler props ile gönderilir */}
      <section className="stat-grid three">
        <StatCard title="Total Saved" value={formatCurrency(totalSaved, user.currency)} icon="up" variant="success" />
        <StatCard title="Total Target" value={formatCurrency(totalTarget, user.currency)} icon="goals" />
        <StatCard title="Completed" value={`${completedCount} / ${goals.length}`} icon="check" />
      </section>

      {/* Hedef yoksa bilgi mesajı, varsa kartlar */}
      {goals.length === 0 ? (
        <div className="card empty-state">
          <p className="text-muted">No financial goals yet. Create your first saving target!</p>
          <Button onClick={() => openFormHandler()}>Create a goal</Button>
        </div>
      ) : (
        <section className="budget-grid">
          {/* map: her hedef için bir GoalCard üretir; key her kartı ayırt eder */}
          {goals.map((goal) => (
            <GoalCard
              key={goal.id}
              goal={goal}
              currency={user.currency}
              onContribute={setContributingGoal}
              onEdit={openFormHandler}
              onDelete={setDeletingGoal}
            />
          ))}
        </section>
      )}

      {/* Pencereler: açık değillerse ekranda görünmezler */}
      <GoalFormModal open={isFormOpen} initialData={editingGoal} onSave={saveGoalHandler} onClose={() => setIsFormOpen(false)} />
      <ContributionModal goal={contributingGoal} onSave={addMoneyHandler} onClose={() => setContributingGoal(null)} />
      <ConfirmModal
        open={Boolean(deletingGoal)}
        danger
        title="Delete goal?"
        message={`Delete "${deletingGoal ? deletingGoal.title : ''}" and its contribution history?`}
        confirmText="Delete"
        onConfirm={deleteGoalHandler}
        onCancel={() => setDeletingGoal(null)}
      />
    </div>
  );
};

export default GoalsPage;
