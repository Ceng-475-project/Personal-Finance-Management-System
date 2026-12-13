/**
 * Temporary home page shown after sign-in.
 * Will be replaced by the real dashboard in step 5.
 */
import { useState } from 'react';
import Button from '../components/Button.jsx';
import ConfirmModal from '../components/ConfirmModal.jsx';
import LanguageSwitcher from '../components/LanguageSwitcher.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { useLanguage } from '../context/LanguageContext.jsx';

function HomePage() {
  const { user, logout } = useAuth();
  const toast = useToast();
  const { t } = useLanguage();
  const [confirmOpen, setConfirmOpen] = useState(false);

  const handleLogout = () => {
    setConfirmOpen(false);
    logout();
    toast.info(t('auth.loggedOut'));
  };

  return (
    <main className="placeholder">
      <LanguageSwitcher />
      <h1>{t('home.hello', { name: user.name })}</h1>
      <p>{t('home.role')}: <strong>{user.role}</strong></p>
      <p className="text-muted">{t('home.comingSoon')}</p>
      <Button variant="danger" onClick={() => setConfirmOpen(true)}>{t('common.logout')}</Button>
      <ConfirmModal
        open={confirmOpen}
        danger
        title={t('auth.logoutConfirmTitle')}
        message={t('auth.logoutConfirmText')}
        confirmText={t('common.logout')}
        onConfirm={handleLogout}
        onCancel={() => setConfirmOpen(false)}
      />
    </main>
  );
}

export default HomePage;
