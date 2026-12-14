/**
 * Layout of every signed-in page: Sidebar + Navbar + the active page (<Outlet />).
 * The unread notification count is shared with pages through the outlet context.
 */
import { useEffect, useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import api from '../api/apiClient.js';
import Sidebar from './Sidebar.jsx';
import Navbar from './Navbar.jsx';

const TITLES = {
  '/': 'Dashboard',
  '/transactions': 'Transactions',
  '/budgets': 'Budgets',
  '/goals': 'Goals',
  '/bills': 'Bills',
  '/reports': 'Reports',
  '/notifications': 'Notifications',
  '/profile': 'Profile',
  '/admin': 'Admin Panel',
};

function AppLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);
  const { pathname } = useLocation();

  // Keep the navbar bell badge up to date across every page.
  useEffect(() => {
    api.get('/notifications').then((d) => setUnreadCount(d.unreadCount)).catch(() => {});
  }, [pathname]);

  return (
    <div className="app-shell">
      <Sidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      <div className="app-main">
        <Navbar title={TITLES[pathname] || 'FinTrack'} unreadCount={unreadCount} onMenuClick={() => setSidebarOpen((o) => !o)} />
        <main className="app-content">
          <Outlet context={{ setUnreadCount }} />
        </main>
      </div>
    </div>
  );
}

export default AppLayout;
