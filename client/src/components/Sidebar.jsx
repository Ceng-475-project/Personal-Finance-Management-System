/**
 * Role-aware navigation sidebar.
 * Shows the main finance links to every signed-in user and an extra
 * Management section (Admin Panel) only to admin and moderator roles.
 * Props: open (mobile drawer state), onClose
 */
import { NavLink } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { useLanguage } from '../context/LanguageContext.jsx';

const MAIN_LINKS = [
  { to: '/', labelKey: 'nav.dashboard', icon: '📊', end: true },
  { to: '/transactions', labelKey: 'nav.transactions', icon: '💸' },
  { to: '/budgets', labelKey: 'nav.budgets', icon: '🧮' },
  { to: '/goals', labelKey: 'nav.goals', icon: '🎯' },
  { to: '/bills', labelKey: 'nav.bills', icon: '🧾' },
  { to: '/reports', labelKey: 'nav.reports', icon: '📈' },
  { to: '/notifications', labelKey: 'nav.notifications', icon: '🔔' },
  { to: '/profile', labelKey: 'nav.profile', icon: '👤' },
];

function Sidebar({ open, onClose }) {
  const { user } = useAuth();
  const { t } = useLanguage();
  const canAccessAdmin = user?.role === 'admin' || user?.role === 'moderator';

  return (
    <>
      {/* Dark overlay behind the drawer on small screens */}
      {open && <div className="sidebar-backdrop" onClick={onClose} aria-hidden="true" />}

      <aside className={`sidebar ${open ? 'open' : ''}`}>
        <div className="sidebar-header">
          <div className="sidebar-brand">
            <span className="sidebar-logo">📈</span>
            <span>{t('app.name')}</span>
          </div>
          <button
            type="button"
            className="icon-btn sidebar-close"
            onClick={onClose}
            aria-label={t('common.closeMenu')}
          >
            ×
          </button>
        </div>

        <nav className="sidebar-nav" aria-label="Main navigation">
          <div className="nav-section-label">{t('nav.main')}</div>
          {MAIN_LINKS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              onClick={onClose}
              className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
            >
              <span className="nav-icon" aria-hidden="true">{item.icon}</span>
              <span>{t(item.labelKey)}</span>
            </NavLink>
          ))}

          {canAccessAdmin && (
            <>
              <div className="nav-section-label">{t('nav.management')}</div>
              <NavLink
                to="/admin"
                onClick={onClose}
                className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
              >
                <span className="nav-icon" aria-hidden="true">🛡️</span>
                <span>{t('nav.admin')}</span>
              </NavLink>
            </>
          )}
        </nav>

        <div className="sidebar-footer">
          <span className={`role-badge role-${user?.role}`}>
            {t(`roles.${user?.role}`)}
          </span>
          <small className="sidebar-email" title={user?.email}>{user?.email}</small>
        </div>
      </aside>
    </>
  );
}

export default Sidebar;
