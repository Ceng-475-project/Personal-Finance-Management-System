/**
 * BudgetFormModal.jsx – bütçe ekleme / düzenleme penceresi.
 * PROPS: open, initialData (yeni kayıtta null), categories, onSave(bilgi) (Promise döner), onClose()
 */
import React, { useState, useEffect } from 'react';
import Modal from './Modal.jsx';
import Button from './Button.jsx';
import FormInput from './FormInput.jsx';

const BudgetFormModal = (props) => {
  const [enteredCategory, setEnteredCategory] = useState('');
  const [enteredPeriod, setEnteredPeriod] = useState('monthly');
  const [enteredAmount, setEnteredAmount] = useState('');
  const [errors, setErrors] = useState({});
  const [isSaving, setIsSaving] = useState(false);

  // Pencere her açıldığında form doldurulur
  useEffect(() => {
    if (!props.open) return;
    const data = props.initialData;
    setEnteredCategory(data ? String(data.category_id) : '');
    setEnteredPeriod(data ? data.period : 'monthly');
    setEnteredAmount(data ? String(data.amount) : '');
    setErrors({});
  }, [props.open, props.initialData]);

  const categoryChangeHandler = (event) => setEnteredCategory(event.target.value);
  const periodChangeHandler = (event) => setEnteredPeriod(event.target.value);
  const amountChangeHandler = (event) => setEnteredAmount(event.target.value);

  const submitHandler = (event) => {
    event.preventDefault();

    const newErrors = {};
    if (!props.initialData && !enteredCategory) newErrors.category = 'Please select an expense category';
    if (!(Number(enteredAmount) > 0)) newErrors.amount = 'Budget amount must be greater than 0';
    setErrors(newErrors);
    if (Object.keys(newErrors).length > 0) return;

    setIsSaving(true);
    props
      .onSave({ category_id: Number(enteredCategory), period: enteredPeriod, amount: Number(enteredAmount) })
      .finally(() => setIsSaving(false));
  };

  return (
    <Modal open={props.open} title={props.initialData ? `Edit ${props.initialData.category_name} Budget` : 'New Budget'} onClose={props.onClose}>
      <form onSubmit={submitHandler} noValidate>
        {/* Kategori sadece yeni bütçede seçilir */}
        {!props.initialData && (
          <div className={`form-group ${errors.category ? 'has-error' : ''}`}>
            <label htmlFor="budget-category">Expense Category</label>
            <select id="budget-category" value={enteredCategory} onChange={categoryChangeHandler}>
              <option value="">Select a category</option>
              {props.categories.map((category) => (
                <option key={category.id} value={category.id}>{category.icon} {category.name}</option>
              ))}
            </select>
            {errors.category && <small className="form-error">{errors.category}</small>}
          </div>
        )}

        <div className="form-row">
          <div className="form-group">
            <label htmlFor="budget-period">Period</label>
            <select id="budget-period" value={enteredPeriod} onChange={periodChangeHandler}>
              <option value="monthly">Monthly</option>
              <option value="yearly">Yearly</option>
            </select>
          </div>
          <FormInput label="Limit Amount" name="amount" type="number" step="0.01" min="0" value={enteredAmount} onChange={amountChangeHandler} error={errors.amount} autoFocus={Boolean(props.initialData)} />
        </div>

        <div className="modal-actions">
          <Button type="button" variant="secondary" onClick={props.onClose}>Cancel</Button>
          <Button type="submit" loading={isSaving}>{props.initialData ? 'Save' : 'Create'}</Button>
        </div>
      </form>
    </Modal>
  );
};

export default BudgetFormModal;
