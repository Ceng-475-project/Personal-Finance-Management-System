/**
 * TransactionFormModal.jsx – işlem ekleme / düzenleme penceresi.
 * PROPS: open, initialData (yeni kayıtta null), categories, onSave(bilgi) (Promise döner), onClose()
 */
import React, { useState, useEffect } from 'react';
import Modal from './Modal.jsx';
import Button from './Button.jsx';
import FormInput from './FormInput.jsx';

// Bugünün tarihi, yerel saatle YYYY-AA-GG biçiminde
const getToday = () => new Date().toLocaleDateString('en-CA');

const TransactionFormModal = (props) => {
  const [enteredType, setEnteredType] = useState('expense'); // gider mi gelir mi
  const [enteredCategory, setEnteredCategory] = useState('');
  const [enteredAmount, setEnteredAmount] = useState('');
  const [enteredDate, setEnteredDate] = useState('');
  const [enteredDescription, setEnteredDescription] = useState('');
  const [errors, setErrors] = useState({});
  const [isSaving, setIsSaving] = useState(false);

  // Pencere her açıldığında form doldurulur
  useEffect(() => {
    if (!props.open) return;
    const data = props.initialData; // düzenlemede eski kayıt, yenide null
    setEnteredType(data ? data.type : 'expense');
    setEnteredCategory(data ? String(data.category_id) : '');
    setEnteredAmount(data ? String(data.amount) : '');
    setEnteredDate(data ? data.date : getToday());
    setEnteredDescription(data ? data.description : '');
    setErrors({});
  }, [props.open, props.initialData]);

  // Gelir / gider değişince seçili kategori sıfırlanır
  const typeChangeHandler = (type) => {
    setEnteredType(type);
    setEnteredCategory('');
  };
  const categoryChangeHandler = (event) => setEnteredCategory(event.target.value);
  const amountChangeHandler = (event) => setEnteredAmount(event.target.value);
  const dateChangeHandler = (event) => setEnteredDate(event.target.value);
  const descriptionChangeHandler = (event) => setEnteredDescription(event.target.value);

  const submitHandler = (event) => {
    event.preventDefault();

    const newErrors = {};
    if (!(Number(enteredAmount) > 0)) newErrors.amount = 'Amount must be greater than 0';
    if (!enteredCategory) newErrors.category = 'Please select a category';
    if (!enteredDate) newErrors.date = 'Please choose a date';
    setErrors(newErrors);
    if (Object.keys(newErrors).length > 0) return;

    const transactionData = {
      type: enteredType,
      category_id: Number(enteredCategory),
      amount: Number(enteredAmount),
      date: enteredDate,
      description: enteredDescription,
    };

    setIsSaving(true);
    props.onSave(transactionData).finally(() => setIsSaving(false));
  };

  // Sadece seçili türe ait kategoriler gösterilir
  const categoryOptions = props.categories.filter((category) => category.type === enteredType);

  return (
    <Modal open={props.open} wide title={props.initialData ? 'Edit Transaction' : 'New Transaction'} onClose={props.onClose}>
      <form onSubmit={submitHandler} noValidate>
        <div className="type-toggle">
          {['expense', 'income'].map((type) => (
            <button
              key={type}
              type="button"
              className={enteredType === type ? `type-btn active-${type}` : 'type-btn'}
              onClick={() => typeChangeHandler(type)}
            >
              {type === 'expense' ? 'Expense' : 'Income'}
            </button>
          ))}
        </div>

        <div className="form-row">
          <FormInput label="Amount" name="amount" type="number" step="0.01" min="0" value={enteredAmount} onChange={amountChangeHandler} error={errors.amount} autoFocus />
          <FormInput label="Date" name="date" type="date" value={enteredDate} onChange={dateChangeHandler} error={errors.date} />
        </div>

        <div className={`form-group ${errors.category ? 'has-error' : ''}`}>
          <label htmlFor="category_id">Category</label>
          <select id="category_id" value={enteredCategory} onChange={categoryChangeHandler}>
            <option value="">Select a category</option>
            {categoryOptions.map((category) => (
              <option key={category.id} value={category.id}>{category.icon} {category.name}</option>
            ))}
          </select>
          {errors.category && <small className="form-error">{errors.category}</small>}
        </div>

        <FormInput label="Description" name="description" maxLength={200} placeholder="e.g. Weekly groceries" value={enteredDescription} onChange={descriptionChangeHandler} />

        <div className="modal-actions">
          <Button type="button" variant="secondary" onClick={props.onClose}>Cancel</Button>
          <Button type="submit" loading={isSaving}>{props.initialData ? 'Save' : 'Create'}</Button>
        </div>
      </form>
    </Modal>
  );
};

export default TransactionFormModal;
