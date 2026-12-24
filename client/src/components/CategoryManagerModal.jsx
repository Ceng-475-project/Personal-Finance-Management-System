/**
 * CategoryManagerModal.jsx – kategori yönetimi. Hazır kategoriler değiştirilemez.
 *  POST /categories, PUT /categories/:id, DELETE /categories/:id
 * PROPS: open, categories, onRefresh(), onClose()
 */
import React, { useState } from 'react';
import api from '../api/apiClient.js';
import Modal from './Modal.jsx';
import Button from './Button.jsx';
import ConfirmModal from './ConfirmModal.jsx';
import { useToast } from '../context/ToastContext.jsx';

const CategoryManagerModal = (props) => {
  const toast = useToast();

  const [enteredName, setEnteredName] = useState('');
  const [enteredType, setEnteredType] = useState('expense');
  const [enteredColor, setEnteredColor] = useState('#12372a');
  const [enteredIcon, setEnteredIcon] = useState('🏷️');
  const [editingId, setEditingId] = useState(null); // null = yeni kategori ekleniyor
  const [deletingCategory, setDeletingCategory] = useState(null);

  const nameChangeHandler = (event) => setEnteredName(event.target.value);
  const typeChangeHandler = (event) => setEnteredType(event.target.value);
  const iconChangeHandler = (event) => setEnteredIcon(event.target.value);
  const colorChangeHandler = (event) => setEnteredColor(event.target.value);

  // Formu boş hâline döndürür
  const resetForm = () => {
    setEnteredName('');
    setEnteredType('expense');
    setEnteredColor('#12372a');
    setEnteredIcon('🏷️');
    setEditingId(null);
  };

  // "Edit" tıklanınca seçilen kategori forma yazılır
  const editHandler = (category) => {
    setEditingId(category.id);
    setEnteredName(category.name);
    setEnteredType(category.type);
    setEnteredColor(category.color);
    setEnteredIcon(category.icon);
  };

  // ---------- EKLE (POST) veya GÜNCELLE (PUT) ----------
  const submitHandler = (event) => {
    event.preventDefault();
    if (enteredName.trim().length < 2) {
      toast.warning('Category name must be at least 2 characters.');
      return;
    }

    const categoryData = { name: enteredName, type: enteredType, color: enteredColor, icon: enteredIcon };
    const request = editingId ? api.put(`/categories/${editingId}`, categoryData) : api.post('/categories', categoryData);

    request
      .then(() => {
        toast.success(editingId ? 'Category updated.' : 'Category created.');
        resetForm();
        props.onRefresh();
      })
      .catch((error) => toast.error(error.message));
  };

  // ---------- SİL (DELETE) ----------
  const deleteHandler = () => {
    api
      .delete(`/categories/${deletingCategory.id}`)
      .then(() => {
        toast.success('Category deleted.');
        props.onRefresh();
      })
      .catch((error) => toast.error(error.message)) // örn. kategori kullanımda
      .finally(() => setDeletingCategory(null));
  };

  return (
    <>
      <Modal open={props.open} wide title="Manage Categories" onClose={props.onClose}>
        <p className="text-muted">Default categories are shared. You can add, edit or delete your own.</p>

        <form className="category-form" onSubmit={submitHandler}>
          <input placeholder="Category name" maxLength={40} value={enteredName} onChange={nameChangeHandler} />
          <select value={enteredType} onChange={typeChangeHandler}>
            <option value="expense">Expense</option>
            <option value="income">Income</option>
          </select>
          <input className="icon-input" maxLength={2} value={enteredIcon} onChange={iconChangeHandler} title="Emoji icon" />
          <input type="color" value={enteredColor} onChange={colorChangeHandler} title="Color" />
          <Button type="submit" className="btn-sm">{editingId ? 'Save' : 'Add'}</Button>
          {editingId && <Button type="button" variant="secondary" className="btn-sm" onClick={resetForm}>Cancel</Button>}
        </form>

        <ul className="category-list">
          {props.categories.map((category) => (
            <li key={category.id}>
              <span className="cat-pill" style={{ background: `${category.color}22`, color: category.color }}>
                {category.icon} {category.name}
              </span>
              <small className="text-muted">{category.type} · {category.is_default ? 'default' : 'custom'}</small>
              {!category.is_default && (
                <span>
                  <Button variant="secondary" className="btn-sm" onClick={() => editHandler(category)}>Edit</Button>{' '}
                  <Button variant="danger" className="btn-sm" onClick={() => setDeletingCategory(category)}>Delete</Button>
                </span>
              )}
            </li>
          ))}
        </ul>
      </Modal>

      <ConfirmModal
        open={Boolean(deletingCategory)}
        danger
        title="Delete category?"
        message={`Are you sure you want to delete "${deletingCategory ? deletingCategory.name : ''}"?`}
        confirmText="Delete"
        onConfirm={deleteHandler}
        onCancel={() => setDeletingCategory(null)}
      />
    </>
  );
};

export default CategoryManagerModal;
