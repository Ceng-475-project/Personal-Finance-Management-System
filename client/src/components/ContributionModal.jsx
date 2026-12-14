/**
 * Dialog for adding a saving contribution to an existing goal.
 * Props: goal (null when closed), onSave(goalId, payload), onClose()
 */
import { useEffect, useState } from 'react';
import Modal from './Modal.jsx';
import Button from './Button.jsx';
import FormInput from './FormInput.jsx';

function ContributionModal({ goal, onSave, onClose }) {
  const [amount, setAmount] = useState('');
  const [note, setNote] = useState('');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!goal) return;
    setAmount('');
    setNote('');
    setError('');
  }, [goal]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!(Number(amount) > 0)) return setError('Amount must be greater than 0');
    setSaving(true);
    await onSave(goal.id, { amount: Number(amount), note: note.trim() });
    setSaving(false);
  };

  return (
    <Modal open={Boolean(goal)} title={`Add Saving to "${goal?.title}"`} onClose={onClose}>
      <form onSubmit={handleSubmit} noValidate>
        <FormInput label="Amount" name="amount" type="number" step="0.01" min="0" value={amount} onChange={(e) => { setAmount(e.target.value); setError(''); }} error={error} autoFocus />
        <FormInput label="Note (optional)" name="note" maxLength={120} placeholder="e.g. Monthly deposit" value={note} onChange={(e) => setNote(e.target.value)} />
        <div className="modal-actions">
          <Button type="button" variant="secondary" onClick={onClose}>Cancel</Button>
          <Button type="submit" loading={saving}>Add Saving</Button>
        </div>
      </form>
    </Modal>
  );
}

export default ContributionModal;
