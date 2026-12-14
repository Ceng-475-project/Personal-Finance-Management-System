/**
 * Bills page: summary cards, unpaid/paid filter tabs, overdue & due-soon badges,
 * mark-paid action (records expense + schedules next recurring bill), and CRUD dialogs.
 */
import { useCallback, useEffect, useState } from 'react';
import api from '../api/apiClient.js';
import Button from '../components/Button.jsx';
import StatCard from '../components/StatCard.jsx';
import BillFormModal from '../components/BillFormModal.jsx';
import ConfirmModal from '../components/ConfirmModal.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { daysUntil, formatCurrency, formatDate } from '../utils/formatters.js';

/** Status badge for a bill row based on paid state and remaining days. */
function billStatus(bill, reminderDays) {
  if (bill.is_paid) return { className: 'pill-success', text: 'Paid' };
  const days = daysUntil(bill.due_date);
  if (days < 0) return { className: 'pill-danger', text: `Overdue (${-days}d)` };
  if (days === 0) return { className: 'pill-warning', text: 'Due today' };
  if (days <= reminderDays) return { className: 'pill-warning', text: `Due in ${days}d` };
  return { className: 'pill-neutral', text: 'Upcoming' };
}

function BillsPage() {
  const { user } = useAuth();
  const toast = useToast();

  const [bills, setBills] = useState(null); // null = loading
  const [reminderDays, setReminderDays] = useState(3);
  const [categories, setCategories] = useState([]);
  const [tab, setTab] = useState('unpaid');

  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const loadBills = useCallback(() => {
    api
      .get('/bills')
      .then((data) => {
        setBills(data.bills);
        setReminderDays(data.reminderDays);
      })
      .catch((err) => toast.error(err.message));
  }, [toast]);

  useEffect(loadBills, [loadBills]);
  useEffect(() => {
    api
      .get('/categories')
      .then((data) => setCategories(data.categories.filter((c) => c.type === 'expense')))
      .catch((err) => toast.error(err.message));
  }, [toast]);

  const openForm = (bill = null) => {
    setEditing(bill);
    setFormOpen(true);
  };

  const handleSave = async (payload) => {
    try {
      if (editing) await api.put(`/bills/${editing.id}`, payload);
      else await api.post('/bills', payload);
      toast.success(editing ? 'Bill updated.' : 'Bill added.');
      setFormOpen(false);
      loadBills();
    } catch (err) {
      toast.error(err.message);
    }
  };

  const handleMarkPaid = async (bill) => {
    try {
      const res = await api.patch(`/bills/${bill.id}/pay`);
      toast.success(`"${bill.title}" marked as paid and recorded as an expense.`);
      if (res.nextBill) toast.info(`Next ${bill.recurrence} bill scheduled for ${formatDate(res.nextBill.due_date)}.`);
      res.alerts?.forEach((msg) => toast.warning(msg));
      loadBills();
    } catch (err) {
      toast.error(err.message);
    }
  };

  const handleDelete = async () => {
    try {
      await api.delete(`/bills/${deleteTarget.id}`);
      toast.success('Bill deleted.');
      loadBills();
    } catch (err) {
      toast.error(err.message);
    }
    setDeleteTarget(null);
  };

  if (!bills) return <p className="text-muted">Loading...</p>;

  const unpaid = bills.filter((b) => !b.is_paid);
  const dueSoonCount = unpaid.filter((b) => daysUntil(b.due_date) <= reminderDays).length;
  const unpaidTotal = unpaid.reduce((sum, b) => sum + b.amount, 0);
  const visible = tab === 'all' ? bills : tab === 'unpaid' ? unpaid : bills.filter((b) => b.is_paid);
  const money = (v) => formatCurrency(v, user.currency);

  return (
    <div className="stack">
      <div className="page-header">
        <div>
          <h2>Bills</h2>
          <p className="text-muted">Track upcoming bills, mark them paid and auto-schedule recurring payments.</p>
        </div>
        <Button onClick={() => openForm()}>+ Add Bill</Button>
      </div>

      <section className="stat-grid three">
        <StatCard title="Unpaid Total" value={money(unpaidTotal)} subtitle={`${unpaid.length} unpaid bill(s)`} icon="🧾" variant="danger" />
        <StatCard title={`Due Soon (≤${reminderDays}d)`} value={dueSoonCount} subtitle="Overdue or approaching" icon="⚠️" variant={dueSoonCount > 0 ? 'warning' : 'primary'} />
        <StatCard title="Paid Bills" value={bills.length - unpaid.length} icon="✅" variant="success" />
      </section>

      <div className="period-tabs">
        {['unpaid', 'paid', 'all'].map((key) => (
          <button key={key} className={`tab-btn ${tab === key ? 'active' : ''}`} onClick={() => setTab(key)}>
            {key[0].toUpperCase() + key.slice(1)}
          </button>
        ))}
      </div>

      {visible.length === 0 ? (
        <div className="card empty-state">
          <p className="text-muted">No bills in this list.</p>
        </div>
      ) : (
        <div className="card table-card">
          <div className="table-scroll">
            <table className="data-table">
              <thead>
                <tr><th>Bill</th><th>Due Date</th><th>Recurrence</th><th>Status</th><th className="text-right">Amount</th><th /></tr>
              </thead>
              <tbody>
                {visible.map((bill) => {
                  const status = billStatus(bill, reminderDays);
                  return (
                    <tr key={bill.id}>
                      <td><strong>{bill.category_icon || '🧾'} {bill.title}</strong></td>
                      <td className="nowrap">{formatDate(bill.due_date)}</td>
                      <td><span className="pill pill-neutral">{bill.recurrence}</span></td>
                      <td><span className={`pill ${status.className}`}>{status.text}</span></td>
                      <td className="text-right nowrap"><strong>{money(bill.amount)}</strong></td>
                      <td className="text-right nowrap">
                        {!bill.is_paid && (
                          <>
                            <Button className="btn-sm" onClick={() => handleMarkPaid(bill)}>Mark Paid</Button>{' '}
                            <Button variant="secondary" className="btn-sm" onClick={() => openForm(bill)}>Edit</Button>{' '}
                          </>
                        )}
                        <Button variant="danger" className="btn-sm" onClick={() => setDeleteTarget(bill)}>Delete</Button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <BillFormModal open={formOpen} initialData={editing} categories={categories} onSave={handleSave} onClose={() => setFormOpen(false)} />

      <ConfirmModal
        open={Boolean(deleteTarget)}
        danger
        title="Delete bill?"
        message={`Are you sure you want to delete "${deleteTarget?.title}"?`}
        confirmText="Delete"
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}

export default BillsPage;
