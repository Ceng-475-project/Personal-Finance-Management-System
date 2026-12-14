/**
 * Add / edit budget dialog.
 * Props: open, initialData (null when creating), categories (expense categories), onSave(payload), onClose()
 */
import { useEffect, useState } from 'react';
import Modal from './Modal.jsx';
import Button from './Button.jsx';
import FormInput from './FormInput.jsx';

function BudgetFormModal({ open, initialData, categories, onSave, onClose }) {
  const [form, setForm] = useState({ category_id: '', period: 'monthly', amount: '' });
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!open) return;
    setForm(
      initialData
        ? { category_id: String(initialData.category_id), period: initialData.period, amount: String(initialData.amount) }
        : { category_id: '', period: 'monthly', amount: '' }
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
    if (!initialData && !form.category_id) next.category_id = 'Please select an expense category';
    if (!(Number(form.amount) > 0)) next.amount = 'Budget amount must be greater than 0';
    setErrors(next);
    if (Object.keys(next).length) return;

    setSaving(true);
    await onSave({
      category_id: Number(form.category_id),
      period: form.period,
      amount: Number(form.amount),
    });
    setSaving(false);
  };

  return (
    <Modal open={open} title={initialData ? `Edit ${initialData.category_name} Budget` : 'New Budget'} onClose={onClose}>
      <form onSubmit={handleSubmit} noValidate>
        {!initialData && (
          <div className={`form-group ${errors.category_id ? 'has-error' : ''}`}>
            <label htmlFor="budget-category">Expense Category</label>
            <select id="budget-category" value={form.category_id} onChange={(e) => set('category_id', e.target.value)}>
              <option value="">Select a category</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>{c.icon} {c.name}</option>
              ))}
            </select>
            {errors.category_id && <small className="form-error">{errors.category_id}</small>}
          </div>
        )}

        <div className="form-row">
          <div className="form-group">
            <label htmlFor="budget-period">Period</label>
            <select id="budget-period" value={form.period} onChange={(e) => set('period', e.target.value)}>
              <option value="monthly">Monthly</option>
              <option value="yearly">Yearly</option>
            </select>
          </div>
          <FormInput
            label="Limit Amount"
            name="amount"
            type="number"
            step="0.01"
            min="0"
            value={form.amount}
            onChange={(e) => set('amount', e.target.value)}
            error={errors.amount}
            autoFocus={Boolean(initialData)}
          />
        </div>

        <div className="modal-actions">
          <Button type="button" variant="secondary" onClick={onClose}>Cancel</Button>
          <Button type="submit" loading={saving}>{initialData ? 'Save' : 'Create'}</Button>
        </div>
      </form>
    </Modal>
  );
}

export default BudgetFormModal;
