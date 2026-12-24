/**
 * Kategori yönetim penceresi: hazır kategoriler değiştirilemez,
 * kullanıcının kendi kategorileri eklenip düzenlenip silinebilir.
 * Props: open, categories, onRefresh(), onClose()
 */
import { useState } from 'react';
import api from '../api/apiClient.js';
import Modal from './Modal.jsx';
import Button from './Button.jsx';
import ConfirmModal from './ConfirmModal.jsx';
import { useToast } from '../context/ToastContext.jsx';

const EMPTY = { name: '', type: 'expense', color: '#12372a', icon: '🏷️' };

function CategoryManagerModal({ open, categories, onRefresh, onClose }) {
  const toast = useToast();
  const [form, setForm] = useState(EMPTY);
  const [editingId, setEditingId] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const set = (field, value) => setForm((f) => ({ ...f, [field]: value }));
  const reset = () => {
    setForm(EMPTY);
    setEditingId(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (form.name.trim().length < 2) return toast.warning('Category name must be at least 2 characters.');
    try {
      if (editingId) await api.put(`/categories/${editingId}`, form);
      else await api.post('/categories', form);
      toast.success(editingId ? 'Category updated.' : 'Category created.');
      reset();
      onRefresh();
    } catch (err) {
      toast.error(err.message);
    }
  };

  const confirmDelete = async () => {
    try {
      await api.delete(`/categories/${deleteTarget.id}`);
      toast.success('Category deleted.');
      onRefresh();
    } catch (err) {
      toast.error(err.message); // örn. "bu kategori 3 işlemde kullanılıyor"
    }
    setDeleteTarget(null);
  };

  return (
    <>
      <Modal open={open} wide title="Manage Categories" onClose={onClose}>
        <p className="text-muted">Default categories are shared. You can add, edit or delete your own.</p>

        <form className="category-form" onSubmit={handleSubmit}>
          <input placeholder="Category name" maxLength={40} value={form.name} onChange={(e) => set('name', e.target.value)} />
          <select value={form.type} onChange={(e) => set('type', e.target.value)}>
            <option value="expense">Expense</option>
            <option value="income">Income</option>
          </select>
          <input className="icon-input" maxLength={2} value={form.icon} onChange={(e) => set('icon', e.target.value)} title="Emoji icon" />
          <input type="color" value={form.color} onChange={(e) => set('color', e.target.value)} title="Color" />
          <Button type="submit" className="btn-sm">{editingId ? 'Save' : 'Add'}</Button>
          {editingId && <Button type="button" variant="secondary" className="btn-sm" onClick={reset}>Cancel</Button>}
        </form>

        <ul className="category-list">
          {categories.map((c) => (
            <li key={c.id}>
              <span className="cat-pill" style={{ background: `${c.color}22`, color: c.color }}>{c.icon} {c.name}</span>
              <small className="text-muted">{c.type} · {c.is_default ? 'default' : 'custom'}</small>
              {!c.is_default && (
                <span>
                  <Button variant="secondary" className="btn-sm" onClick={() => { setEditingId(c.id); setForm({ name: c.name, type: c.type, color: c.color, icon: c.icon }); }}>Edit</Button>{' '}
                  <Button variant="danger" className="btn-sm" onClick={() => setDeleteTarget(c)}>Delete</Button>
                </span>
              )}
            </li>
          ))}
        </ul>
      </Modal>

      <ConfirmModal
        open={Boolean(deleteTarget)}
        danger
        title="Delete category?"
        message={`Are you sure you want to delete "${deleteTarget?.name}"?`}
        confirmText="Delete"
        onConfirm={confirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </>
  );
}

export default CategoryManagerModal;
