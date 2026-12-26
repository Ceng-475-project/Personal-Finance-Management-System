/**
 * Sidebar.js – sol menü. Admin ve moderatör ayrıca kendi panel bağlantısını görür.
 * PROPS: page (açık sayfa), open (mobilde menü açık mı), unreadCount (okunmamış bildirim),
 *        onNavigate(sayfa), onClose()
 */
import React from 'react';
import Icon from '../UI/Icon';
import { useAuth } from '../../context/AuthContext';

// Menüdeki sayfalar
const LINKS = [
  { key: 'dashboard', icon: 'dashboard', label: 'Dashboard' },
  { key: 'transactions', icon: 'transactions', label: 'Transactions' },
  { key: 'budgets', icon: 'budgets', label: 'Budgets' },
  { key: 'goals', icon: 'goals', label: 'Goals' },
  { key: 'bills', icon: 'bills', label: 'Bills' },
  { key: 'reports', icon: 'reports', label: 'Reports' },
  { key: 'notifications', icon: 'bell', label: 'Notifications' },
  { key: 'profile', icon: 'user', label: 'Profile' },
];

const Sidebar = (props) => {
  const { user } = useAuth();
  // ROL KONTROLÜ: normal kullanıcıya admin bağlantısı hiç gösterilmez
  // Panelin adı role göre yazılır: "Admin Panel" veya "Moderator Panel"
  const panelName = user.role === 'admin' ? 'Admin Panel' : 'Moderator Panel';
  const links = user.role === 'user' ? LINKS : [...LINKS, { key: 'admin', icon: 'shield', label: panelName }];

  const linkClickHandler = (key) => {
    props.onNavigate(key); // sayfayı değiştir
    props.onClose(); // küçük ekranda menüyü kapat
  };

  return (
    <aside className={`sidebar ${props.open ? 'open' : ''}`}>
      <div className="sidebar-inner">
        <div className="brand">
          <span className="brand-mark"><Icon name="up" /></span> FinTrack
        </div>
        <nav>
          {/* map: her sayfa için bir buton; açık sayfanınki "active" olur */}
          {links.map((link) => (
            <button
              key={link.key}
              className={`nav-link ${props.page === link.key ? 'active' : ''}`}
              onClick={() => linkClickHandler(link.key)}
            >
              <Icon name={link.icon} /> {link.label}
              {link.key === 'notifications' && props.unreadCount > 0 && (
                <span className="nav-count">{props.unreadCount}</span>
              )}
            </button>
          ))}
        </nav>
        <div className="sidebar-footer">
          <span className={`role-badge role-${user.role}`}>{user.role}</span>
          <small>{user.email}</small>
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;
