/**
 * Üst bar: sayfa başlığı, bildirim zili, kullanıcı bilgisi ve çıkış butonu.
 * Props: title, unreadCount, onMenuClick (küçük ekranda menüyü açar/kapatır),
 *        onNavigate(sayfa) (zil ve kullanıcı adına tıklanınca sayfa değiştirir)
 */
import { useState } from 'react';
import Button from './Button.jsx';
import ConfirmModal from './ConfirmModal.jsx';
import Icon from './Icon.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { getInitials } from '../utils/formatters.js';

function Navbar({ title, unreadCount, onMenuClick, onNavigate }) {
  const { user, logout } = useAuth();
  const toast = useToast();
  const [confirmOpen, setConfirmOpen] = useState(false); // çıkış onay penceresi açık mı

  // Bugünün tarihi, örn. "Thursday, December 24, 2026"
  const today = new Date().toLocaleDateString('en-US', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });

  const handleLogout = () => {
    logout();
    toast.info('You have been signed out.');
  };

  return (
    <>
      <header className="navbar">
        <div className="navbar-left">
          <button className="icon-btn menu-btn" onClick={onMenuClick} aria-label="Toggle menu"><Icon name="menu" /></button>
          <div>
            <h1>{title}</h1>
            <small className="text-muted">{today}</small>
          </div>
        </div>
        <div className="navbar-right">
          <button className="bell" title="Notifications" onClick={() => onNavigate('notifications')}>
            <Icon name="bell" />
            {unreadCount > 0 && <span className="notif-badge">{unreadCount}</span>}
          </button>
          <button className="user-chip" onClick={() => onNavigate('profile')}>
            <span className="avatar">{getInitials(user.name)}</span>
            <span className="user-name">{user.name}<small>{user.role}</small></span>
          </button>
          <Button variant="secondary" className="btn-sm" onClick={() => setConfirmOpen(true)}>
            <Icon name="logout" size={16} /> Sign out
          </Button>
        </div>
      </header>

      {/* Yanlışlıkla çıkışı önlemek için onay istenir */}
      <ConfirmModal
        open={confirmOpen}
        danger
        title="Sign out?"
        message="You will need to sign in again to access your data."
        confirmText="Sign out"
        onConfirm={handleLogout}
        onCancel={() => setConfirmOpen(false)}
      />
    </>
  );
}

export default Navbar;
