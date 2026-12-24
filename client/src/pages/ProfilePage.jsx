/**
 * Profil sayfası: ad ve para birimi güncelleme, şifre değiştirme.
 */
import { useState } from 'react';
import api from '../api/apiClient.js';
import Button from '../components/Button.jsx';
import PasswordStrength from '../components/PasswordStrength.jsx';
import FormInput from '../components/FormInput.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { validateName, validatePassword } from '../utils/formValidation.js';
import { getInitials } from '../utils/formatters.js';

function ProfilePage() {
  const { user, setUser } = useAuth();
  const toast = useToast();

  const [profile, setProfile] = useState({ name: user.name, currency: user.currency || 'TRY' });
  const [profileError, setProfileError] = useState('');
  const [savingProfile, setSavingProfile] = useState(false);

  const [passwords, setPasswords] = useState({ currentPassword: '', newPassword: '', confirm: '' });
  const [passErrors, setPassErrors] = useState({});
  const [savingPass, setSavingPass] = useState(false);

  // Profil bilgilerini doğrulayıp kaydeder
  const handleProfileSubmit = async (e) => {
    e.preventDefault();
    const err = validateName(profile.name);
    setProfileError(err || '');
    if (err) return;

    setSavingProfile(true);
    try {
      const res = await api.put('/auth/profile', profile);
      setUser(res.user);
      toast.success('Profile updated.');
    } catch (error) {
      toast.error(error.message);
    } finally {
      setSavingProfile(false);
    }
  };

  // Şifre değiştirme: mevcut şifre sunucuda ayrıca kontrol edilir
  const handlePasswordSubmit = async (e) => {
    e.preventDefault();
    const next = {
      currentPassword: passwords.currentPassword ? null : 'Current password is required',
      newPassword: validatePassword(passwords.newPassword),
      confirm: passwords.confirm === passwords.newPassword ? null : 'Passwords do not match',
    };
    setPassErrors(next);
    if (Object.values(next).some(Boolean)) return;

    setSavingPass(true);
    try {
      await api.put('/auth/password', {
        currentPassword: passwords.currentPassword,
        newPassword: passwords.newPassword,
      });
      toast.success('Password changed successfully.');
      setPasswords({ currentPassword: '', newPassword: '', confirm: '' });
    } catch (error) {
      toast.error(error.message);
    } finally {
      setSavingPass(false);
    }
  };

  return (
    <div className="stack">
      <div>
        <h2>Profile</h2>
        <p className="text-muted">Manage your personal details, currency preference and password.</p>
      </div>

      <section className="two-columns equal">
        {/* Hesap bilgileri */}
        <form className="card" onSubmit={handleProfileSubmit} noValidate>
          <div className="card-header">
            <h3>Account Details</h3>
            <span className={`role-badge role-${user.role}`}>{user.role}</span>
          </div>

          <div className="card-title" style={{ marginBottom: '1rem' }}>
            <span className="avatar avatar-lg">{getInitials(user.name)}</span>
            <div>
              <strong>{user.name}</strong>
              <small>{user.email}</small>
            </div>
          </div>

          <FormInput
            label="Full Name"
            name="name"
            value={profile.name}
            onChange={(e) => { setProfile({ ...profile, name: e.target.value }); setProfileError(''); }}
            error={profileError}
          />
          <FormInput label="Email (read-only)" name="email" value={user.email} disabled />

          <div className="form-group">
            <label htmlFor="profile-currency">Preferred Currency</label>
            <select id="profile-currency" value={profile.currency} onChange={(e) => setProfile({ ...profile, currency: e.target.value })}>
              {['TRY', 'USD', 'EUR', 'GBP'].map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>

          <Button type="submit" loading={savingProfile}>Save Profile</Button>
        </form>

        {/* Şifre değiştirme */}
        <form className="card" onSubmit={handlePasswordSubmit} noValidate>
          <div className="card-header">
            <h3>Change Password</h3>
          </div>

          <FormInput
            label="Current Password"
            name="currentPassword"
            type="password"
            value={passwords.currentPassword}
            onChange={(e) => { setPasswords({ ...passwords, currentPassword: e.target.value }); setPassErrors({ ...passErrors, currentPassword: null }); }}
            error={passErrors.currentPassword}
          />
          <FormInput
            label="New Password"
            name="newPassword"
            type="password"
            value={passwords.newPassword}
            onChange={(e) => { setPasswords({ ...passwords, newPassword: e.target.value }); setPassErrors({ ...passErrors, newPassword: null }); }}
            error={passErrors.newPassword}
          />
          <PasswordStrength password={passwords.newPassword} />
          <FormInput
            label="Confirm New Password"
            name="confirm"
            type="password"
            value={passwords.confirm}
            onChange={(e) => { setPasswords({ ...passwords, confirm: e.target.value }); setPassErrors({ ...passErrors, confirm: null }); }}
            error={passErrors.confirm}
          />

          <Button type="submit" loading={savingPass}>Update Password</Button>
        </form>
      </section>
    </div>
  );
}

export default ProfilePage;
