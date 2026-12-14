/**
 * Modal form for creating or editing a transaction.
 * Props: open, initialData (null when creating), categories, onSave(payload), onClose()
 */
import { useEffect, useState } from 'react';
import Button from './Button.jsx';
import { useLanguage } from '../context/LanguageContext.jsx';

function todayISO() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function TransactionFormModal({ open, initialData, categories, onSave, onClose }) {
  const { t } = useLanguage();
  const isEditing = Boolean(initialData);

  const [type, setType] = useState('expense');
  const [categoryId, setCategoryId] = useState('');
  const [amount, setAmount] = useState('');
  const [date, setDate] = useState(todayISO());
  const [description, setDescription] = useState('');
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  const matchingCategories = categories.filter((c) => c.type === type);

  // Sync form fields whenever the modal opens or switches record.
  useEffect(() => {
    if (!open) return;
    if (initialData) {
      setType(initialData.type);
      setCategoryId(String(initialData.category_id));
      setAmount(String(initialData.amount));
      setDate(initialData.date);
      setDescription(initialData.description || '');
    } else {
      setType('expense');
      const firstExpense = categories.find((c) => c.type === 'expense');
      setCategoryId(firstExpense ? String(firstExpense.id) : '');
      setAmount('');
      setDate(todayISO());
      setDescription('');
    }
    setErrors({});
  }, [open, initialData, categories]);

  // Close with Escape key
  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  const handleTypeChange = (nextType) => {
    setType(nextType);
    const first = categories.find((c) => c.type === nextType);
    setCategoryId(first ? String(first.id) : '');
    setErrors((prev) => ({ ...prev, categoryId: null }));
  };

  const validate = () => {
    const next = {};
    const num = Number(amount);
    if (!amount || !Number.isFinite(num) || num <= 0) {
      next.amount = t('transactions.amountError');
    }
    if (!categoryId) next.categoryId = t('transactions.categoryError');
    if (!date) next.date = t('transactions.dateError');
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;
    setSubmitting(true);
    try {
      await onSave({
        type,
        category_id: Number(categoryId),
        amount: Number(amount),
        date,
        description: description.trim(),
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal modal-wide" role="dialog" aria-modal="true" onClick={(e) => e.stopPropagation()}>
        <h3 className="modal-title">
          {isEditing ? t('transactions.editTitle') : t('transactions.addTitle')}
        </h3>

        <form onSubmit={handleSubmit} noValidate>
          {/* Income / Expense segmented switch */}
          <div className="type-toggle" role="group" aria-label="Transaction type">
            <button
              type="button"
              className={`type-btn ${type === 'expense' ? 'active-expense' : ''}`}
              onClick={() => handleTypeChange('expense')}
            >
              📉 {t('transactions.expense')}
            </button>
            <button
              type="button"
              className={`type-btn ${type === 'income' ? 'active-income' : ''}`}
              onClick={() => handleTypeChange('income')}
            >
              📈 {t('transactions.income')}
            </button>
          </div>

          <div className="form-row">
            <div className={`form-group ${errors.amount ? 'has-error' : ''}`}>
              <label htmlFor="tx-amount">{t('transactions.amount')}</label>
              <div className="input-wrapper">
                <input
                  id="tx-amount"
                  type="number"
                  step="0.01"
                  min="0.01"
                  placeholder="0.00"
                  value={amount}
                  onChange={(e) => {
                    setAmount(e.target.value);
                    setErrors((p) => ({ ...p, amount: null }));
                  }}
                  autoFocus
                />
              </div>
              {errors.amount && <small className="form-error">{errors.amount}</small>}
            </div>

            <div className={`form-group ${errors.date ? 'has-error' : ''}`}>
              <label htmlFor="tx-date">{t('transactions.date')}</label>
              <div className="input-wrapper">
                <input
                  id="tx-date"
                  type="date"
                  value={date}
                  onChange={(e) => {
                    setDate(e.target.value);
                    setErrors((p) => ({ ...p, date: null }));
                  }}
                />
              </div>
              {errors.date && <small className="form-error">{errors.date}</small>}
            </div>
          </div>

          <div className={`form-group ${errors.categoryId ? 'has-error' : ''}`}>
            <label htmlFor="tx-category">{t('transactions.category')}</label>
            <select
              id="tx-category"
              className="form-select"
              value={categoryId}
              onChange={(e) => {
                setCategoryId(e.target.value);
                setErrors((p) => ({ ...p, categoryId: null }));
              }}
            >
              <option value="">{t('transactions.selectCategory')}</option>
              {matchingCategories.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.icon} {cat.name}
                </option>
              ))}
            </select>
            {errors.categoryId && <small className="form-error">{errors.categoryId}</small>}
          </div>

          <div className="form-group">
            <label htmlFor="tx-desc">{t('transactions.description')}</label>
            <div className="input-wrapper">
              <input
                id="tx-desc"
                type="text"
                maxLength={200}
                placeholder={t('transactions.descriptionPlaceholder')}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
              />
            </div>
          </div>

          <div className="modal-actions">
            <Button type="button" variant="secondary" onClick={onClose}>
              {t('common.cancel')}
            </Button>
            <Button type="submit" loading={submitting}>
              {isEditing ? t('transactions.save') : t('transactions.create')}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default TransactionFormModal;
