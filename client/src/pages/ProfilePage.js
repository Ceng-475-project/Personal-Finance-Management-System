/**
 * ProfilePage.js – profil: ad / para birimi güncelleme ve şifre değiştirme.
 *
 *  PUT /auth/profile      PUT /auth/password
 */
import React, { useState } from 'react';
import api from '../api/apiClient';
import Button from '../components/UI/Button';
import PasswordStrength from '../components/Auth/PasswordStrength';
import FormInput from '../components/UI/FormInput';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { validateName, validatePassword } from '../utils/formValidation';
import { getInitials } from '../utils/formatters';
import './ProfilePage.css';

const ProfilePage = () => {
  const { user, setUser } = useAuth();
  const toast = useToast();

  // Hesap formu
  const [enteredName, setEnteredName] = useState(user.name);
  const [enteredCurrency, setEnteredCurrency] = useState(user.currency || 'TRY');
  const [nameError, setNameError] = useState('');
  const [isSavingProfile, setIsSavingProfile] = useState(false);

  // Şifre formu
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [passwordErrors, setPasswordErrors] = useState({});
  const [isSavingPassword, setIsSavingPassword] = useState(false);

  const nameChangeHandler = (event) => {
    setEnteredName(event.target.value);
    setNameError('');
  };
  const currencyChangeHandler = (event) => setEnteredCurrency(event.target.value);
  const currentChangeHandler = (event) => setCurrentPassword(event.target.value);
  const newChangeHandler = (event) => setNewPassword(event.target.value);
  const confirmChangeHandler = (event) => setConfirmPassword(event.target.value);

  // ---------- PROFİLİ GÜNCELLE (PUT) ----------
  const profileSubmitHandler = (event) => {
    event.preventDefault();
    const error = validateName(enteredName);
    setNameError(error || '');
    if (error) return;

    setIsSavingProfile(true);
    api
      .put('/auth/profile', { name: enteredName, currency: enteredCurrency })
      .then((data) => {
        setUser(data.user); // üst bardaki ad da hemen değişir
        toast.success('Profile updated.');
      })
      .catch((requestError) => toast.error(requestError.message))
      .finally(() => setIsSavingProfile(false));
  };

  // ---------- ŞİFRE DEĞİŞTİR (PUT) ----------
  const passwordSubmitHandler = (event) => {
    event.preventDefault();
    const newErrors = {
      current: currentPassword ? null : 'Current password is required',
      next: validatePassword(newPassword),
      confirm: confirmPassword === newPassword ? null : 'Passwords do not match',
    };
    setPasswordErrors(newErrors);
    if (Object.values(newErrors).some(Boolean)) return;

    setIsSavingPassword(true);
    api
      .put('/auth/password', { currentPassword, newPassword })
      .then(() => {
        toast.success('Password changed successfully.');
        setCurrentPassword('');
        setNewPassword('');
        setConfirmPassword('');
      })
      .catch((error) => toast.error(error.message))
      .finally(() => setIsSavingPassword(false));
  };

  return (
    <div className="stack profile-page">
      <div>
        <h2>Profile</h2>
        <p className="text-muted">Manage your personal details, currency preference and password.</p>
      </div>

      <section className="two-columns equal">
        {/* Hesap bilgileri */}
        <form className="card" onSubmit={profileSubmitHandler} noValidate>
          <div className="card-header">
            <h3>Account Details</h3>
            <span className={`role-badge role-${user.role}`}>{user.role}</span>
          </div>

          <div className="card-title profile-head">
            <span className="avatar avatar-lg">{getInitials(user.name)}</span>
            <div>
              <strong>{user.name}</strong>
              <small>{user.email}</small>
            </div>
          </div>

          <FormInput label="Full Name" name="name" value={enteredName} onChange={nameChangeHandler} error={nameError} />
          <FormInput label="Email (read-only)" name="email" value={user.email} disabled />

          <div className="form-group">
            <label htmlFor="profile-currency">Preferred Currency</label>
            <select id="profile-currency" value={enteredCurrency} onChange={currencyChangeHandler}>
              <option value="TRY">TRY</option>
              <option value="USD">USD</option>
              <option value="EUR">EUR</option>
              <option value="GBP">GBP</option>
            </select>
          </div>

          <Button type="submit" loading={isSavingProfile}>Save Profile</Button>
        </form>

        {/* Şifre değiştirme */}
        <form className="card" onSubmit={passwordSubmitHandler} noValidate>
          <div className="card-header">
            <h3>Change Password</h3>
          </div>

          <FormInput label="Current Password" name="currentPassword" type="password" value={currentPassword} onChange={currentChangeHandler} error={passwordErrors.current} />
          <FormInput label="New Password" name="newPassword" type="password" value={newPassword} onChange={newChangeHandler} error={passwordErrors.next} />
          <PasswordStrength password={newPassword} />
          <FormInput label="Confirm New Password" name="confirm" type="password" value={confirmPassword} onChange={confirmChangeHandler} error={passwordErrors.confirm} />

          <Button type="submit" loading={isSavingPassword}>Update Password</Button>
        </form>
      </section>
    </div>
  );
};

export default ProfilePage;
