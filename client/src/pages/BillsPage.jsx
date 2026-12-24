/**
 * BillsPage.jsx – faturalar sayfası.
 *
 *  Listele  : GET    /bills
 *  Ekle     : POST   /bills
 *  Güncelle : PUT    /bills/:id
 *  Ödendi   : PATCH  /bills/:id/pay  (gider kaydı açar, tekrarlayan faturayı planlar)
 *  Sil      : DELETE /bills/:id
 */
import React, { useState, useEffect } from 'react';
import api from '../api/apiClient.js';
import Button from '../components/Button.jsx';
import Icon from '../components/Icon.jsx';
import StatCard from '../components/StatCard.jsx';
import BillFormModal from '../components/BillFormModal.jsx';
import ConfirmModal from '../components/ConfirmModal.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { daysUntil, formatCurrency, formatDate } from '../utils/formatters.js';

// Ödeme durumu ve kalan güne göre satırdaki etiket
const getBillStatus = (bill, reminderDays) => {
  if (bill.is_paid) return { className: 'pill-success', text: 'Paid' };
  const days = daysUntil(bill.due_date);
  if (days < 0) return { className: 'pill-danger', text: `Overdue (${-days}d)` };
  if (days === 0) return { className: 'pill-warning', text: 'Due today' };
  if (days <= reminderDays) return { className: 'pill-warning', text: `Due in ${days}d` };
  return { className: 'pill-neutral', text: 'Upcoming' };
};

const BillsPage = () => {
  const { user } = useAuth();
  const toast = useToast();

  const [bills, setBills] = useState(null); // null = yükleniyor
  const [reminderDays, setReminderDays] = useState(3); // kaç gün kala uyarılacak
  const [categories, setCategories] = useState([]);
  const [activeTab, setActiveTab] = useState('unpaid');

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingBill, setEditingBill] = useState(null);
  const [deletingBill, setDeletingBill] = useState(null);

  // ---------- LİSTELE (GET) ----------
  const loadBills = () => {
    api
      .get('/bills')
      .then((data) => {
        setBills(data.bills);
        setReminderDays(data.reminderDays);
      })
      .catch((error) => toast.error(error.message));
  };

  useEffect(() => {
    loadBills();

    api
      .get('/categories')
      .then((data) => setCategories(data.categories.filter((category) => category.type === 'expense')))
      .catch((error) => toast.error(error.message));
  }, []);

  const openFormHandler = (bill = null) => {
    setEditingBill(bill);
    setIsFormOpen(true);
  };

  // ---------- EKLE (POST) veya GÜNCELLE (PUT) ----------
  const saveBillHandler = (billData) => {
    const request = editingBill ? api.put(`/bills/${editingBill.id}`, billData) : api.post('/bills', billData);

    return request
      .then(() => {
        toast.success(editingBill ? 'Bill updated.' : 'Bill added.');
        setIsFormOpen(false);
        loadBills();
      })
      .catch((error) => toast.error(error.message));
  };

  // ---------- ÖDENDİ İŞARETLE (PATCH) ----------
  const markPaidHandler = (bill) => {
    api
      .patch(`/bills/${bill.id}/pay`)
      .then((data) => {
        toast.success(`"${bill.title}" marked as paid and recorded as an expense.`);
        if (data.nextBill) toast.info(`Next ${bill.recurrence} bill scheduled for ${formatDate(data.nextBill.due_date)}.`);
        if (data.alerts) data.alerts.forEach((message) => toast.warning(message));
        loadBills();
      })
      .catch((error) => toast.error(error.message));
  };

  // ---------- SİL (DELETE) ----------
  const deleteBillHandler = () => {
    api
      .delete(`/bills/${deletingBill.id}`)
      .then(() => {
        toast.success('Bill deleted.');
        loadBills();
      })
      .catch((error) => toast.error(error.message))
      .finally(() => setDeletingBill(null));
  };

  if (!bills) return <p className="text-muted">Loading...</p>;

  // Özet kartları ve sekme filtresi için hesaplar
  const unpaidBills = bills.filter((bill) => !bill.is_paid);
  const paidBills = bills.filter((bill) => bill.is_paid);
  const dueSoonCount = unpaidBills.filter((bill) => daysUntil(bill.due_date) <= reminderDays).length;
  // Ödenmemiş faturaların toplamı: her faturanın tutarı tek tek eklenir
  let unpaidTotal = 0;
  unpaidBills.forEach((bill) => {
    unpaidTotal += bill.amount;
  });

  let visibleBills = bills; // "all" sekmesi
  if (activeTab === 'unpaid') visibleBills = unpaidBills;
  if (activeTab === 'paid') visibleBills = paidBills;

  const money = (value) => formatCurrency(value, user.currency);

  return (
    <div className="stack">
      <div className="page-header">
        <div>
          <h2>Bills</h2>
          <p className="text-muted">Track upcoming bills, mark them paid and auto-schedule recurring payments.</p>
        </div>
        <Button onClick={() => openFormHandler()}>
          <Icon name="plus" size={16} /> Add bill
        </Button>
      </div>

      <section className="stat-grid three">
        <StatCard title="Unpaid Total" value={money(unpaidTotal)} subtitle={`${unpaidBills.length} unpaid bill(s)`} icon="wallet" variant="danger" />
        <StatCard title={`Due Soon (≤${reminderDays}d)`} value={dueSoonCount} subtitle="Overdue or approaching" icon="warning" variant={dueSoonCount > 0 ? 'warning' : 'primary'} />
        <StatCard title="Paid Bills" value={paidBills.length} icon="check" variant="success" />
      </section>

      <div className="period-tabs">
        <button className={`tab-btn ${activeTab === 'unpaid' ? 'active' : ''}`} onClick={() => setActiveTab('unpaid')}>Unpaid</button>
        <button className={`tab-btn ${activeTab === 'paid' ? 'active' : ''}`} onClick={() => setActiveTab('paid')}>Paid</button>
        <button className={`tab-btn ${activeTab === 'all' ? 'active' : ''}`} onClick={() => setActiveTab('all')}>All</button>
      </div>

      {visibleBills.length === 0 ? (
        <div className="card empty-state">
          <p className="text-muted">No bills in this list.</p>
        </div>
      ) : (
        <div className="card table-card">
          <div className="table-scroll">
            <table className="data-table">
              <thead>
                <tr><th>Bill</th><th>Due Date</th><th>Recurrence</th><th>Status</th><th className="text-right">Amount</th><th className="text-right">Actions</th></tr>
              </thead>
              <tbody>
                {visibleBills.map((bill) => {
                  const status = getBillStatus(bill, reminderDays);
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
                            <Button variant="secondary" className="btn-sm" onClick={() => markPaidHandler(bill)}><Icon name="check" size={14} /> Mark paid</Button>{' '}
                            <button className="icon-btn" title="Edit" aria-label="Edit bill" onClick={() => openFormHandler(bill)}><Icon name="edit" size={16} /></button>
                          </>
                        )}
                        <button className="icon-btn danger" title="Delete" aria-label="Delete bill" onClick={() => setDeletingBill(bill)}><Icon name="trash" size={16} /></button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <BillFormModal open={isFormOpen} initialData={editingBill} categories={categories} onSave={saveBillHandler} onClose={() => setIsFormOpen(false)} />
      <ConfirmModal
        open={Boolean(deletingBill)}
        danger
        title="Delete bill?"
        message={`Are you sure you want to delete "${deletingBill ? deletingBill.title : ''}"?`}
        confirmText="Delete"
        onConfirm={deleteBillHandler}
        onCancel={() => setDeletingBill(null)}
      />
    </div>
  );
};

export default BillsPage;
