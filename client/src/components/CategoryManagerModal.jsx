/**
 * Modal for managing user custom categories (create, edit, delete)
 * alongside viewing the read-only system default categories.
 * Props: open, categories, onRefresh(), onClose()
 */
import { useEffect, useState } from 'react';
import api from '../api/client.js';
import Button from './Button.jsx';
import ConfirmModal from './ConfirmModal.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { useLanguage } from '../context/LanguageContext.jsx';

const ICON_PRESETS = ['☕', '🐶', '🎮', '🏋️', '🎵', '🧾', '🎁', '💡', '🚗', '🏖️', '📱', '💼'];

function CategoryManagerModal({ open, categories, onRefresh, onClose }) {
  const { t } = useLanguage();
  const toast = useToast();

  const [editing, setEditing] = useState(null);
  const [name, setName] = useState('');
  const [type, setType] = useState('expense');
  const [color, setColor] = useState('#6366f1');
  const [icon, setIcon] = useState('☕');
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);

  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => {
      if (e.key === 'Escape' && !deleteTarget) onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, deleteTarget, onClose]);

  if (!open) return null;

  const resetForm = () => {
    setEditing(null);
    setName('');
    setType('expense');
    setColor('#6366f1');
    setIcon('☕');
  };

  const startEdit = (cat) => {
    setEditing(cat);
    setName(cat.name);
    setType(cat.type);
    setColor(cat.color);
    setIcon(cat.icon);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (name.trim().length < 2) {
      return toast.warning(t('categories.nameError'));
    }
    setSaving(true);
    try {
      const payload = { name: name.trim(), type, color, icon };
      if (editing) {
        await api.put(`/categories/${editing.id}`, payload);
        toast.success(t('categories.updated'));
      } else {
        await api.post('/categories', payload);
        toast.success(t('categories.created'));
      }
      resetForm();
      await onRefresh();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSaving(false);
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    try {
      await api.delete(`/categories/${deleteTarget.id}`);
      toast.success(t('categories.deleted'));
      if (editing?.id === deleteTarget.id) resetForm();
      await onRefresh();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setDeleteTarget(null);
    }
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal modal-large" role="dialog" aria-modal="true" onClick={(e) => e.stopPropagation()}>
        <div className="card-header">
          <h3 className="modal-title">{t('categories.title')}</h3>
          <button type="button" className="icon-btn" onClick={onClose} aria-label="Close">×</button>
        </div>
        <p className="modal-message">{t('categories.subtitle')}</p>

        {/* Add / Edit custom category form */}
        <form className="category-form" onSubmit={handleSubmit}>
          <div className="category-form-row">
            <input
              type="text"
              className="filter-control"
              placeholder={t('categories.namePlaceholder')}
              value={name}
              onChange={(e) => setName(e.target.value)}
              maxLength={40}
            />
            <select
              className="filter-control"
              value={type}
              onChange={(e) => setType(e.target.value)}
            >
              <option value="expense">{t('transactions.expense')}</option>
              <option value="income">{t('transactions.income')}</option>
            </select>
            <input
              type="color"
              className="color-picker"
              value={color}
              onChange={(e) => setColor(e.target.value)}
              title={t('categories.color')}
            />
          </div>

          <div className="icon-presets">
            {ICON_PRESETS.map((emoji) => (
              <button
                key={emoji}
                type="button"
                className={`icon-choice ${icon === emoji ? 'selected' : ''}`}
                onClick={() => setIcon(emoji)}
              >
                {emoji}
              </button>
            ))}
          </div>

          <div className="category-form-actions">
            {editing && (
              <Button type="button" variant="secondary" className="btn-sm" onClick={resetForm}>
                {t('common.cancel')}
              </Button>
            )}
            <Button type="submit" className="btn-sm" loading={saving}>
              {editing ? t('transactions.save') : t('categories.addNew')}
            </Button>
          </div>
        </form>

        {/* Existing categories list */}
        <ul className="category-list">
          {categories.map((cat) => (
            <li key={cat.id} className="category-row">
              <span
                className="cat-pill"
                style={{ background: `${cat.color}22`, color: cat.color }}
              >
                {cat.icon} {cat.name}
              </span>

              <div className="category-meta">
                <span className={`pill-badge ${cat.type === 'income' ? 'badge-income' : 'badge-expense'}`}>
                  {t(`transactions.${cat.type}`)}
                </span>
                <span className="pill-badge badge-neutral">
                  {cat.is_default ? t('categories.defaultTag') : t('categories.customTag')}
                </span>
                {cat.transaction_count > 0 && (
                  <small className="text-muted">
                    {t('categories.usedBy', { count: cat.transaction_count })}
                  </small>
                )}
              </div>

              <div className="row-actions">
                {!cat.is_default && (
                  <>
                    <button
                      type="button"
                      className="btn btn-secondary btn-sm"
                      onClick={() => startEdit(cat)}
                    >
                      {t('transactions.edit')}
                    </button>
                    <button
                      type="button"
                      className="btn btn-danger btn-sm"
                      title={cat.transaction_count > 0 ? t('categories.inUseTooltip') : undefined}
                      onClick={() => setDeleteTarget(cat)}
                    >
                      {t('transactions.delete')}
                    </button>
                  </>
                )}
              </div>
            </li>
          ))}
        </ul>

        <ConfirmModal
          open={Boolean(deleteTarget)}
          danger
          title={t('categories.deleteConfirmTitle')}
          message={t('categories.deleteConfirmText', { name: deleteTarget?.name })}
          confirmText={t('transactions.delete')}
          onConfirm={confirmDelete}
          onCancel={() => setDeleteTarget(null)}
        />
      </div>
    </div>
  );
}

export default CategoryManagerModal;
