/**
 * Add / edit financial goal dialog.
 * Props: open, initialData (null when creating), onSave(payload), onClose()
 */
import { useEffect, useState } from 'react';
import Modal from './Modal.jsx';
import Button from './Button.jsx';
import FormInput from './FormInput.jsx';

const EMPTY = { title: '', target_amount: '', deadline: '', icon: '🎯' };

function GoalFormModal({ open, initialData, onSave, onClose }) {
  const [form, setForm] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!open) return;
    setForm(
      initialData
        ? {
            title: initialData.title,
            target_amount: String(initialData.target_amount),
            deadline: initialData.deadline || '',
            icon: initialData.icon || '🎯',
          }
        : EMPTY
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
    if (!(Number(form.target_amount) > 0)) next.target_amount = 'Target amount must be greater than 0';
    setErrors(next);
    if (Object.keys(next).length) return;

    setSaving(true);
    await onSave({
      title: form.title.trim(),
      target_amount: Number(form.target_amount),
      deadline: form.deadline || null,
      icon: form.icon || '🎯',
    });
    setSaving(false);
  };

  return (
    <Modal open={open} title={initialData ? 'Edit Goal' : 'New Financial Goal'} onClose={onClose}>
      <form onSubmit={handleSubmit} noValidate>
        <div className="form-row">
          <FormInput label="Goal Title" name="title" maxLength={60} placeholder="e.g. Summer Vacation" value={form.title} onChange={(e) => set('title', e.target.value)} error={errors.title} autoFocus />
          <FormInput label="Icon (emoji)" name="icon" maxLength={2} value={form.icon} onChange={(e) => set('icon', e.target.value)} />
        </div>
        <div className="form-row">
          <FormInput label="Target Amount" name="target_amount" type="number" step="0.01" min="0" value={form.target_amount} onChange={(e) => set('target_amount', e.target.value)} error={errors.target_amount} />
          <FormInput label="Deadline (optional)" name="deadline" type="date" value={form.deadline} onChange={(e) => set('deadline', e.target.value)} />
        </div>
        <div className="modal-actions">
          <Button type="button" variant="secondary" onClick={onClose}>Cancel</Button>
          <Button type="submit" loading={saving}>{initialData ? 'Save' : 'Create'}</Button>
        </div>
      </form>
    </Modal>
  );
}

export default GoalFormModal;
