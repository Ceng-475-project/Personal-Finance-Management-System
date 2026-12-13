/**
 * Main authenticated application shell: Sidebar + Navbar + page content (<Outlet />).
 * Keeps track of the mobile sidebar drawer and shares unread notification count
 * with child pages via React Router's outlet context.
 */
import { useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import Sidebar from './Sidebar.jsx';
import Navbar from './Navbar.jsx';
import { useLanguage } from '../context/LanguageContext.jsx';

const ROUTE_TITLES = {
  '/': 'nav.dashboard',
  '/transactions': 'nav.transactions',
  '/budgets': 'nav.budgets',
  '/goals': 'nav.goals',
  '/bills': 'nav.bills',
  '/reports': 'nav.reports',
  '/notifications': 'nav.notifications',
  '/profile': 'nav.profile',
  '/admin': 'nav.admin',
};

function AppLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);
  const location = useLocation();
  const { t } = useLanguage();

  const titleKey = ROUTE_TITLES[location.pathname] || 'nav.dashboard';

  return (
    <div className="app-shell">
      <Sidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      <div className="app-main">
        <Navbar
          pageTitle={t(titleKey)}
          unreadCount={unreadCount}
          onMenuClick={() => setSidebarOpen(true)}
        />
        <main className="app-content">
          <Outlet context={{ setUnreadCount }} />
        </main>
      </div>
    </div>
  );
}

export default AppLayout;
