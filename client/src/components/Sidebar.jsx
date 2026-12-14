/**
 * Navigation sidebar. Everyone sees the finance pages;
 * admin and moderator also get the "Admin Panel" link.
 * Props: open (mobile menu state), onClose
 */
import { NavLink } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

const LINKS = [
  ['/', '📊', 'Dashboard'],
  ['/transactions', '💸', 'Transactions'],
  ['/budgets', '🧮', 'Budgets'],
  ['/goals', '🎯', 'Goals'],
  ['/bills', '🧾', 'Bills'],
  ['/reports', '📈', 'Reports'],
  ['/notifications', '🔔', 'Notifications'],
  ['/profile', '👤', 'Profile'],
];

function Sidebar({ open, onClose }) {
  const { user } = useAuth();
  const links = user.role === 'user' ? LINKS : [...LINKS, ['/admin', '🛡️', 'Admin Panel']];

  return (
    <aside className={`sidebar ${open ? 'open' : ''}`}>
      <div className="sidebar-brand">📈 FinTrack</div>
      <nav>
        {links.map(([to, icon, label]) => (
          <NavLink key={to} to={to} end={to === '/'} onClick={onClose} className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
            <span>{icon}</span> {label}
          </NavLink>
        ))}
      </nav>
      <div className="sidebar-footer">
        <span className={`role-badge role-${user.role}`}>{user.role}</span>
        <small className="text-muted">{user.email}</small>
      </div>
    </aside>
  );
}

export default Sidebar;
