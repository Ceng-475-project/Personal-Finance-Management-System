/**
 * Add / edit transaction dialog.
 * Props: open, initialData (null when adding), categories, onSave(payload), onClose()
 */
import { useEffect, useState } from 'react';
import Modal from './Modal.jsx';
import Button from './Button.jsx';
import FormInput from './FormInput.jsx';

const EMPTY = { type: 'expense', category_id: '', amount: '', date: '', description: '' };
const today = () => new Date().toLocaleDateString('en-CA'); // YYYY-MM-DD in local time

function TransactionFormModal({ open, initialData, categories, onSave, onClose }) {
  const [form, setForm] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);

  // Fill the form every time the dialog opens
  useEffect(() => {
    if (!open) return;
    setForm(initialData ? { ...initialData, category_id: String(initialData.category_id), amount: String(initialData.amount) } : { ...EMPTY, date: today() });
    setErrors({});
  }, [open, initialData]);

  const set = (field, value) => {
    setForm((f) => ({ ...f, [field]: value }));
    setErrors((e) => ({ ...e, [field]: null }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const next = {};
    if (!(Number(form.amount) > 0)) next.amount = 'Amount must be greater than 0';
    if (!form.category_id) next.category_id = 'Please select a category';
    if (!form.date) next.date = 'Please choose a date';
    setErrors(next);
    if (Object.keys(next).length) return;

    setSaving(true);
    await onSave({ ...form, category_id: Number(form.category_id), amount: Number(form.amount) });
    setSaving(false);
  };

  return (
    <Modal open={open} wide title={initialData ? 'Edit Transaction' : 'New Transaction'} onClose={onClose}>
      <form onSubmit={handleSubmit} noValidate>
        {/* Income / expense switch: changing it also resets the category */}
        <div className="type-toggle">
          {['expense', 'income'].map((type) => (
            <button
              key={type}
              type="button"
              className={form.type === type ? `type-btn active-${type}` : 'type-btn'}
              onClick={() => setForm((f) => ({ ...f, type, category_id: '' }))}
            >
              {type === 'expense' ? '📉 Expense' : '📈 Income'}
            </button>
          ))}
        </div>

        <div className="form-row">
          <FormInput label="Amount" name="amount" type="number" step="0.01" min="0" value={form.amount} onChange={(e) => set('amount', e.target.value)} error={errors.amount} autoFocus />
          <FormInput label="Date" name="date" type="date" value={form.date} onChange={(e) => set('date', e.target.value)} error={errors.date} />
        </div>

        <div className={`form-group ${errors.category_id ? 'has-error' : ''}`}>
          <label htmlFor="category_id">Category</label>
          <select id="category_id" value={form.category_id} onChange={(e) => set('category_id', e.target.value)}>
            <option value="">Select a category</option>
            {categories.filter((c) => c.type === form.type).map((c) => <option key={c.id} value={c.id}>{c.icon} {c.name}</option>)}
          </select>
          {errors.category_id && <small className="form-error">{errors.category_id}</small>}
        </div>

        <FormInput label="Description" name="description" maxLength={200} placeholder="e.g. Weekly groceries" value={form.description} onChange={(e) => set('description', e.target.value)} />

        <div className="modal-actions">
          <Button type="button" variant="secondary" onClick={onClose}>Cancel</Button>
          <Button type="submit" loading={saving}>{initialData ? 'Save' : 'Create'}</Button>
        </div>
      </form>
    </Modal>
  );
}

export default TransactionFormModal;
