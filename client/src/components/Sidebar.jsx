/**
 * Sol menü. Finans sayfalarını herkes görür;
 * admin ve moderatör ayrıca "Admin Panel" bağlantısını görür.
 * Props: page (açık sayfa), open (mobil menü açık mı), unreadCount (okunmamış bildirim sayısı),
 *        onNavigate(sayfa) (sayfayı değiştirir), onClose() (mobil menüyü kapatır)
 */
import Icon from './Icon.jsx';
import { useAuth } from '../context/AuthContext.jsx';

// [sayfa anahtarı, ikon adı, ekranda görünen ad]
const LINKS = [
  ['dashboard', 'dashboard', 'Dashboard'],
  ['transactions', 'transactions', 'Transactions'],
  ['budgets', 'budgets', 'Budgets'],
  ['goals', 'goals', 'Goals'],
  ['bills', 'bills', 'Bills'],
  ['reports', 'reports', 'Reports'],
  ['notifications', 'bell', 'Notifications'],
  ['profile', 'user', 'Profile'],
];

function Sidebar({ page, open, unreadCount, onNavigate, onClose }) {
  const { user } = useAuth();
  // Rol kontrolü: normal kullanıcıya admin bağlantısı hiç gösterilmez
  const links = user.role === 'user' ? LINKS : [...LINKS, ['admin', 'shield', 'Admin Panel']];

  return (
    <aside className={`sidebar ${open ? 'open' : ''}`}>
      <div className="sidebar-inner">
        <div className="brand">
          <span className="brand-mark"><Icon name="up" /></span> FinTrack
        </div>
        <nav>
          {/* map: listedeki her eleman için bir menü butonu üretir; key React'ın elemanları ayırt etmesi içindir */}
          {links.map(([key, icon, label]) => (
            <button
              key={key}
              className={`nav-link ${page === key ? 'active' : ''}`} // açık sayfanın butonu vurgulanır
              onClick={() => {
                onNavigate(key); // sayfayı değiştir
                onClose(); // küçük ekranda menüyü kapat
              }}
            >
              <Icon name={icon} /> {label}
              {/* Bildirim satırında okunmamış sayısı gösterilir */}
              {key === 'notifications' && unreadCount > 0 && <span className="nav-count">{unreadCount}</span>}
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
}

export default Sidebar;
