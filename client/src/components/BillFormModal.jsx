/**
 * BillFormModal.jsx – fatura ekleme / düzenleme penceresi.
 * PROPS: open, initialData (yeni kayıtta null), categories, onSave(bilgi) (Promise döner), onClose()
 */
import React, { useState, useEffect } from 'react';
import Modal from './Modal.jsx';
import Button from './Button.jsx';
import FormInput from './FormInput.jsx';

const getToday = () => new Date().toLocaleDateString('en-CA'); // YYYY-AA-GG

const BillFormModal = (props) => {
  const [enteredTitle, setEnteredTitle] = useState('');
  const [enteredAmount, setEnteredAmount] = useState('');
  const [enteredDueDate, setEnteredDueDate] = useState('');
  const [enteredRecurrence, setEnteredRecurrence] = useState('monthly'); // tekrar sıklığı
  const [enteredCategory, setEnteredCategory] = useState('');
  const [errors, setErrors] = useState({});
  const [isSaving, setIsSaving] = useState(false);

  // Pencere her açıldığında form doldurulur
  useEffect(() => {
    if (!props.open) return;
    const data = props.initialData;
    setEnteredTitle(data ? data.title : '');
    setEnteredAmount(data ? String(data.amount) : '');
    setEnteredDueDate(data ? data.due_date : getToday());
    setEnteredRecurrence(data ? data.recurrence : 'monthly');
    setEnteredCategory(data && data.category_id ? String(data.category_id) : '');
    setErrors({});
  }, [props.open, props.initialData]);

  const titleChangeHandler = (event) => setEnteredTitle(event.target.value);
  const amountChangeHandler = (event) => setEnteredAmount(event.target.value);
  const dueDateChangeHandler = (event) => setEnteredDueDate(event.target.value);
  const recurrenceChangeHandler = (event) => setEnteredRecurrence(event.target.value);
  const categoryChangeHandler = (event) => setEnteredCategory(event.target.value);

  const submitHandler = (event) => {
    event.preventDefault();

    const newErrors = {};
    if (enteredTitle.trim().length < 2) newErrors.title = 'Title must be at least 2 characters';
    if (!(Number(enteredAmount) > 0)) newErrors.amount = 'Amount must be greater than 0';
    if (!enteredDueDate) newErrors.dueDate = 'Please choose a due date';
    setErrors(newErrors);
    if (Object.keys(newErrors).length > 0) return;

    const billData = {
      title: enteredTitle.trim(),
      amount: Number(enteredAmount),
      due_date: enteredDueDate,
      recurrence: enteredRecurrence,
      category_id: enteredCategory ? Number(enteredCategory) : null,
    };

    setIsSaving(true);
    props.onSave(billData).finally(() => setIsSaving(false));
  };

  return (
    <Modal open={props.open} title={props.initialData ? 'Edit Bill' : 'New Bill'} onClose={props.onClose}>
      <form onSubmit={submitHandler} noValidate>
        <FormInput label="Bill Title" name="title" maxLength={60} placeholder="e.g. Electricity bill" value={enteredTitle} onChange={titleChangeHandler} error={errors.title} autoFocus />

        <div className="form-row">
          <FormInput label="Amount" name="amount" type="number" step="0.01" min="0" value={enteredAmount} onChange={amountChangeHandler} error={errors.amount} />
          <FormInput label="Due Date" name="due_date" type="date" value={enteredDueDate} onChange={dueDateChangeHandler} error={errors.dueDate} />
        </div>

        <div className="form-row">
          <div className="form-group">
            <label htmlFor="bill-recurrence">Recurrence</label>
            <select id="bill-recurrence" value={enteredRecurrence} onChange={recurrenceChangeHandler}>
              <option value="none">One-time</option>
              <option value="monthly">Monthly</option>
              <option value="yearly">Yearly</option>
            </select>
          </div>
          <div className="form-group">
            <label htmlFor="bill-category">Category (optional)</label>
            <select id="bill-category" value={enteredCategory} onChange={categoryChangeHandler}>
              <option value="">Default (Bills &amp; Utilities)</option>
              {props.categories.map((category) => (
                <option key={category.id} value={category.id}>{category.icon} {category.name}</option>
              ))}
            </select>
          </div>
        </div>

        <div className="modal-actions">
          <Button type="button" variant="secondary" onClick={props.onClose}>Cancel</Button>
          <Button type="submit" loading={isSaving}>{props.initialData ? 'Save' : 'Create'}</Button>
        </div>
      </form>
    </Modal>
  );
};

export default BillFormModal;
