/**
 * Top navigation bar inside AppLayout.
 * Controls: mobile menu button, page title, language switcher (TR/EN),
 * light/dark theme toggle, notification bell with unread badge, and user logout.
 * Props: pageTitle, unreadCount, onMenuClick
 */
import { useState } from 'react';
import { Link } from 'react-router-dom';
import ConfirmModal from './ConfirmModal.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useLanguage } from '../context/LanguageContext.jsx';
import { useTheme } from '../context/ThemeContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { getInitials } from '../utils/format.js';

function Navbar({ pageTitle, unreadCount = 0, onMenuClick }) {
  const { user, logout } = useAuth();
  const { language, toggleLanguage, t } = useLanguage();
  const { theme, toggleTheme } = useTheme();
  const toast = useToast();
  const [confirmLogout, setConfirmLogout] = useState(false);

  const handleLogout = () => {
    setConfirmLogout(false);
    logout();
    toast.info(t('auth.loggedOut'));
  };

  return (
    <header className="navbar">
      <div className="navbar-left">
        <button
          type="button"
          className="icon-btn menu-btn"
          onClick={onMenuClick}
          aria-label={t('common.openMenu')}
        >
          ☰
        </button>
        <h1 className="navbar-title">{pageTitle}</h1>
      </div>

      <div className="navbar-actions">
        <button
          type="button"
          className="navbar-pill"
          onClick={toggleLanguage}
          title="Language / Dil"
        >
          {language === 'en' ? '🇹🇷 TR' : '🇬🇧 EN'}
        </button>

        <button
          type="button"
          className="icon-btn"
          onClick={toggleTheme}
          title={theme === 'dark' ? t('common.lightMode') : t('common.darkMode')}
          aria-label={theme === 'dark' ? t('common.lightMode') : t('common.darkMode')}
        >
          {theme === 'dark' ? '☀️' : '🌙'}
        </button>

        <Link
          to="/notifications"
          className="icon-btn bell-btn"
          title={t('nav.notifications')}
          aria-label={t('nav.notifications')}
        >
          🔔
          {unreadCount > 0 && (
            <span className="notif-badge">{unreadCount > 9 ? '9+' : unreadCount}</span>
          )}
        </Link>

        <div className="navbar-user">
          <Link to="/profile" className="user-chip" title={user?.email}>
            <span className="user-avatar">{getInitials(user?.name)}</span>
            <span className="user-name">{user?.name}</span>
          </Link>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => setConfirmLogout(true)}
          >
            {t('common.logout')}
          </button>
        </div>
      </div>

      <ConfirmModal
        open={confirmLogout}
        danger
        title={t('auth.logoutConfirmTitle')}
        message={t('auth.logoutConfirmText')}
        confirmText={t('common.logout')}
        onConfirm={handleLogout}
        onCancel={() => setConfirmLogout(false)}
      />
    </header>
  );
}

export default Navbar;
