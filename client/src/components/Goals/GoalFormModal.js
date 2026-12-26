/**
 * GoalFormModal.js – hedef ekleme / düzenleme penceresi.
 *
 * PROPS (GoalsPage'den gelir):
 *   open        : pencere açık mı
 *   initialData : düzenlenecek hedef (yeni kayıtta null)
 *   onSave      : formdaki bilgiyi üst bileşene gönderir (Promise döner)
 *   onClose     : pencereyi kapatır
 */
import React, { useState, useEffect } from 'react';
import Modal from '../UI/Modal';
import Button from '../UI/Button';
import FormInput from '../UI/FormInput';

const GoalFormModal = (props) => {
  // Her giriş alanının kendi state'i var ("controlled input")
  const [enteredTitle, setEnteredTitle] = useState('');
  const [enteredTarget, setEnteredTarget] = useState('');
  const [enteredDeadline, setEnteredDeadline] = useState('');
  const [enteredIcon, setEnteredIcon] = useState('🎯');
  const [errors, setErrors] = useState({}); // alanların hata mesajları
  const [isSaving, setIsSaving] = useState(false); // kaydediliyor mu

  // Pencere her açıldığında form doldurulur (düzenlemede eski değerler, yenide boş)
  useEffect(() => {
    if (!props.open) return;
    const data = props.initialData; // düzenlemede eski kayıt, yenide null
    setEnteredTitle(data ? data.title : '');
    setEnteredTarget(data ? String(data.target_amount) : '');
    setEnteredDeadline(data && data.deadline ? data.deadline : '');
    setEnteredIcon(data && data.icon ? data.icon : '🎯');
    setErrors({});
  }, [props.open, props.initialData]); // bu ikisinden biri değişince tekrar çalışır

  // Kullanıcı yazdıkça state güncellenir
  const titleChangeHandler = (event) => setEnteredTitle(event.target.value);
  const targetChangeHandler = (event) => setEnteredTarget(event.target.value);
  const deadlineChangeHandler = (event) => setEnteredDeadline(event.target.value);
  const iconChangeHandler = (event) => setEnteredIcon(event.target.value);

  const submitHandler = (event) => {
    event.preventDefault(); // formun sayfayı yenilemesini engeller

    // Doğrulama: hatalı alan varsa istek gönderilmez
    const newErrors = {};
    if (enteredTitle.trim().length < 2) newErrors.title = 'Title must be at least 2 characters';
    if (!(Number(enteredTarget) > 0)) newErrors.target = 'Target amount must be greater than 0';
    setErrors(newErrors);
    if (Object.keys(newErrors).length > 0) return;

    // Sunucunun beklediği alan adlarıyla nesne hazırlanır
    const goalData = {
      title: enteredTitle.trim(),
      target_amount: Number(enteredTarget), // input'tan yazı gelir, sayıya çevrilir
      deadline: enteredDeadline || null,
      icon: enteredIcon || '🎯',
    };

    setIsSaving(true);
    // onSave üstteki saveGoalHandler'dır; bitince buton tekrar açılır
    props.onSave(goalData).finally(() => setIsSaving(false));
  };

  return (
    <Modal open={props.open} title={props.initialData ? 'Edit Goal' : 'New Financial Goal'} onClose={props.onClose}>
      <form onSubmit={submitHandler} noValidate>
        <div className="form-row">
          <FormInput label="Goal Title" name="title" maxLength={60} placeholder="e.g. Summer Vacation" value={enteredTitle} onChange={titleChangeHandler} error={errors.title} autoFocus />
          <FormInput label="Icon (emoji)" name="icon" maxLength={8} value={enteredIcon} onChange={iconChangeHandler} />
        </div>
        <div className="form-row">
          <FormInput label="Target Amount" name="target_amount" type="number" step="0.01" min="0" value={enteredTarget} onChange={targetChangeHandler} error={errors.target} />
          <FormInput label="Deadline (optional)" name="deadline" type="date" value={enteredDeadline} onChange={deadlineChangeHandler} />
        </div>
        <div className="modal-actions">
          <Button type="button" variant="secondary" onClick={props.onClose}>Cancel</Button>
          <Button type="submit" loading={isSaving}>{props.initialData ? 'Save' : 'Create'}</Button>
        </div>
      </form>
    </Modal>
  );
};

export default GoalFormModal;
