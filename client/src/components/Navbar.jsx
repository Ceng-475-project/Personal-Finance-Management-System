/**
 * Navbar.jsx – üst bar: sayfa başlığı, bildirim zili, kullanıcı ve çıkış butonu.
 * PROPS: title, unreadCount, onMenuClick (menüyü aç/kapat), onNavigate(sayfa)
 */
import React, { useState } from 'react';
import Button from './Button.jsx';
import ConfirmModal from './ConfirmModal.jsx';
import Icon from './Icon.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { getInitials } from '../utils/formatters.js';

const Navbar = (props) => {
  const { user, logout } = useAuth();
  const toast = useToast();
  const [isConfirmOpen, setIsConfirmOpen] = useState(false); // çıkış onayı açık mı

  // Bugünün tarihi, örn. "Thursday, December 24, 2026"
  const today = new Date().toLocaleDateString('en-US', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });

  const logoutHandler = () => {
    logout();
    toast.info('You have been signed out.');
  };

  return (
    <>
      <header className="navbar">
        <div className="navbar-left">
          <button className="icon-btn menu-btn" onClick={props.onMenuClick} aria-label="Toggle menu"><Icon name="menu" /></button>
          <div>
            <h1>{props.title}</h1>
            <small className="text-muted">{today}</small>
          </div>
        </div>
        <div className="navbar-right">
          <button className="bell" title="Notifications" onClick={() => props.onNavigate('notifications')}>
            <Icon name="bell" />
            {props.unreadCount > 0 && <span className="notif-badge">{props.unreadCount}</span>}
          </button>
          <button className="user-chip" onClick={() => props.onNavigate('profile')}>
            <span className="avatar">{getInitials(user.name)}</span>
            <span className="user-name">{user.name}<small>{user.role}</small></span>
          </button>
          <Button variant="secondary" className="btn-sm" onClick={() => setIsConfirmOpen(true)}>
            <Icon name="logout" size={16} /> Sign out
          </Button>
        </div>
      </header>

      {/* Yanlışlıkla çıkışı önlemek için onay istenir */}
      <ConfirmModal
        open={isConfirmOpen}
        danger
        title="Sign out?"
        message="You will need to sign in again to access your data."
        confirmText="Sign out"
        onConfirm={logoutHandler}
        onCancel={() => setIsConfirmOpen(false)}
      />
    </>
  );
};

export default Navbar;
