/**
 * ContributionModal.js – var olan bir hedefe para ekleme penceresi.
 *
 * PROPS:
 *   goal    : para eklenecek hedef (null ise pencere kapalı)
 *   onSave  : (hedef id, bilgi) ile sunucuya kaydeder (Promise döner)
 *   onClose : pencereyi kapatır
 */
import React, { useState, useEffect } from 'react';
import Modal from '../UI/Modal';
import Button from '../UI/Button';
import FormInput from '../UI/FormInput';

const ContributionModal = (props) => {
  const [enteredAmount, setEnteredAmount] = useState(''); // yazılan tutar
  const [enteredNote, setEnteredNote] = useState(''); // isteğe bağlı not
  const [error, setError] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  // Başka bir hedef için açıldığında eski yazılanlar temizlenir
  useEffect(() => {
    setEnteredAmount('');
    setEnteredNote('');
    setError('');
  }, [props.goal]);

  const amountChangeHandler = (event) => {
    setEnteredAmount(event.target.value);
    setError(''); // yazmaya başlayınca hata silinir
  };
  const noteChangeHandler = (event) => setEnteredNote(event.target.value);

  const submitHandler = (event) => {
    event.preventDefault();
    if (!(Number(enteredAmount) > 0)) {
      setError('Amount must be greater than 0');
      return;
    }
    setIsSaving(true);
    props
      .onSave(props.goal.id, { amount: Number(enteredAmount), note: enteredNote.trim() })
      .finally(() => setIsSaving(false));
  };

  return (
    <Modal open={Boolean(props.goal)} title={`Add Saving to "${props.goal ? props.goal.title : ''}"`} onClose={props.onClose}>
      <form onSubmit={submitHandler} noValidate>
        <FormInput label="Amount" name="amount" type="number" step="0.01" min="0" value={enteredAmount} onChange={amountChangeHandler} error={error} autoFocus />
        <FormInput label="Note (optional)" name="note" maxLength={120} placeholder="e.g. Monthly deposit" value={enteredNote} onChange={noteChangeHandler} />
        <div className="modal-actions">
          <Button type="button" variant="secondary" onClick={props.onClose}>Cancel</Button>
          <Button type="submit" loading={isSaving}>Add Saving</Button>
        </div>
      </form>
    </Modal>
  );
};

export default ContributionModal;
