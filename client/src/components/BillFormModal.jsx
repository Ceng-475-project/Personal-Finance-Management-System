/**
 * Add / edit bill dialog.
 * Props: open, initialData (null when creating), categories (expense categories), onSave(payload), onClose()
 */
import { useEffect, useState } from 'react';
import Modal from './Modal.jsx';
import Button from './Button.jsx';
import FormInput from './FormInput.jsx';

const today = () => new Date().toLocaleDateString('en-CA');
const EMPTY = { title: '', amount: '', due_date: '', recurrence: 'monthly', category_id: '' };

function BillFormModal({ open, initialData, categories, onSave, onClose }) {
  const [form, setForm] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!open) return;
    setForm(
      initialData
        ? {
            title: initialData.title,
            amount: String(initialData.amount),
            due_date: initialData.due_date,
            recurrence: initialData.recurrence,
            category_id: initialData.category_id ? String(initialData.category_id) : '',
          }
        : { ...EMPTY, due_date: today() }
    );
    setErrors({});
  }, [open, initialData]);

  const set = (field, value) => {
    setForm((f) => ({ ...f, [field]: value }));
    setErrors((e) => ({ ...e, [field]: null }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const next = {};
    if (form.title.trim().length < 2) next.title = 'Title must be at least 2 characters';
    if (!(Number(form.amount) > 0)) next.amount = 'Amount must be greater than 0';
    if (!form.due_date) next.due_date = 'Please choose a due date';
    setErrors(next);
    if (Object.keys(next).length) return;

    setSaving(true);
    await onSave({
      title: form.title.trim(),
      amount: Number(form.amount),
      due_date: form.due_date,
      recurrence: form.recurrence,
      category_id: form.category_id ? Number(form.category_id) : null,
    });
    setSaving(false);
  };

  return (
    <Modal open={open} title={initialData ? 'Edit Bill' : 'New Bill'} onClose={onClose}>
      <form onSubmit={handleSubmit} noValidate>
        <FormInput label="Bill Title" name="title" maxLength={60} placeholder="e.g. Electricity bill" value={form.title} onChange={(e) => set('title', e.target.value)} error={errors.title} autoFocus />

        <div className="form-row">
          <FormInput label="Amount" name="amount" type="number" step="0.01" min="0" value={form.amount} onChange={(e) => set('amount', e.target.value)} error={errors.amount} />
          <FormInput label="Due Date" name="due_date" type="date" value={form.due_date} onChange={(e) => set('due_date', e.target.value)} error={errors.due_date} />
        </div>

        <div className="form-row">
          <div className="form-group">
            <label htmlFor="bill-recurrence">Recurrence</label>
            <select id="bill-recurrence" value={form.recurrence} onChange={(e) => set('recurrence', e.target.value)}>
              <option value="none">One-time</option>
              <option value="monthly">Monthly</option>
              <option value="yearly">Yearly</option>
            </select>
          </div>
          <div className="form-group">
            <label htmlFor="bill-category">Category (optional)</label>
            <select id="bill-category" value={form.category_id} onChange={(e) => set('category_id', e.target.value)}>
              <option value="">Default (Bills &amp; Utilities)</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>{c.icon} {c.name}</option>
              ))}
            </select>
          </div>
        </div>

        <div className="modal-actions">
          <Button type="button" variant="secondary" onClick={onClose}>Cancel</Button>
          <Button type="submit" loading={saving}>{initialData ? 'Save' : 'Create'}</Button>
        </div>
      </form>
    </Modal>
  );
}

export default BillFormModal;
