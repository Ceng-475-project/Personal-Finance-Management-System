/**
 * Top bar: page title, notification bell with unread badge, user chip and sign out.
 * Props: title, unreadCount, onMenuClick (toggles the sidebar on small screens)
 */
import { useState } from 'react';
import { Link } from 'react-router-dom';
import Button from './Button.jsx';
import ConfirmModal from './ConfirmModal.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { getInitials } from '../utils/formatters.js';

function Navbar({ title, unreadCount, onMenuClick }) {
  const { user, logout } = useAuth();
  const toast = useToast();
  const [confirmOpen, setConfirmOpen] = useState(false);

  const handleLogout = () => {
    logout();
    toast.info('You have been signed out.');
  };

  return (
    <>
      <header className="navbar">
        <div className="navbar-left">
          <button className="menu-btn" onClick={onMenuClick} aria-label="Toggle menu">☰</button>
          <h1>{title}</h1>
        </div>
        <div className="navbar-right">
          <Link to="/notifications" className="bell" title="Notifications">
            🔔{unreadCount > 0 && <span className="notif-badge">{unreadCount}</span>}
          </Link>
          <Link to="/profile" className="user-chip">
            <span className="avatar">{getInitials(user.name)}</span>
            <span className="user-name">{user.name}</span>
          </Link>
          <Button variant="secondary" className="btn-sm" onClick={() => setConfirmOpen(true)}>Sign out</Button>
        </div>
      </header>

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
