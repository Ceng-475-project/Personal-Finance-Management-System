/**
 * AppLayout.js – giriş yapıldıktan sonraki iskelet: sol menü + üst bar + seçili sayfa.
 * Hangi sayfanın açık olduğu burada "page" state'inde tutulur.
 */
import { useEffect, useState } from 'react';
import api from '../../api/apiClient'; // sunucuya GET / POST / PUT / DELETE istekleri
import Sidebar from './Sidebar';
import Navbar from './Navbar';
import { useAuth } from '../../context/AuthContext';
import DashboardPage from '../../pages/DashboardPage';
import TransactionsPage from '../../pages/TransactionsPage';
import BudgetsPage from '../../pages/BudgetsPage';
import GoalsPage from '../../pages/GoalsPage';
import BillsPage from '../../pages/BillsPage';
import ReportsPage from '../../pages/ReportsPage';
import NotificationsPage from '../../pages/NotificationsPage';
import ProfilePage from '../../pages/ProfilePage';
import AdminPage from '../../pages/AdminPage';
import './Layout.css';

// Her sayfanın anahtarı -> üst barda yazacak başlık ve gösterilecek bileşen
const PAGES = {
  dashboard: { title: 'Dashboard', Component: DashboardPage },
  transactions: { title: 'Transactions', Component: TransactionsPage },
  budgets: { title: 'Budgets', Component: BudgetsPage },
  goals: { title: 'Goals', Component: GoalsPage },
  bills: { title: 'Bills', Component: BillsPage },
  reports: { title: 'Reports', Component: ReportsPage },
  notifications: { title: 'Notifications', Component: NotificationsPage },
  profile: { title: 'Profile', Component: ProfilePage },
  admin: { title: 'Admin Panel', Component: AdminPage },
};

const AppLayout = () => {
  const { user } = useAuth();
  // Açık sayfa. Sayfa yenilenince aynı yerde kalmak için tarayıcı hafızasından okunur
  const [page, setPage] = useState(() => sessionStorage.getItem('page') || 'dashboard');
  const [sidebarOpen, setSidebarOpen] = useState(false); // küçük ekranda menü açık mı
  const [unreadCount, setUnreadCount] = useState(0); // okunmamış bildirim sayısı

  // Yetki kontrolü: normal kullanıcı admin sayfasını açamaz, ana sayfayı görür
  const allowed = page !== 'admin' || user.role !== 'user';
  const currentPage = PAGES[page] && allowed ? page : 'dashboard';
  const { Component } = PAGES[currentPage]; // gösterilecek bileşen
  let { title } = PAGES[currentPage]; // üst barda yazacak başlık
  if (currentPage === 'admin' && user.role === 'moderator') title = 'Moderator Panel';

  // page her değiştiğinde çalışır: sayfayı hatırla ve bildirim sayısını güncelle
  useEffect(() => {
    sessionStorage.setItem('page', currentPage);
    window.scrollTo(0, 0); // yeni sayfa en üstten başlasın
    api
      .get('/notifications') // Promise döner
      .then((data) => setUnreadCount(data.unreadCount)) // başarılıysa sayıyı yaz
      .catch(() => {}); // sayaç alınamazsa sayfa yine çalışsın
  }, [currentPage]);

  return (
    <div className="app-shell">
      {/* Menüden bir şeye tıklanınca onNavigate(setPage) çalışır */}
      <Sidebar
        page={currentPage}
        open={sidebarOpen}
        unreadCount={unreadCount}
        onNavigate={setPage}
        onClose={() => setSidebarOpen(false)}
      />
      <div className="app-main">
        <Navbar title={title} unreadCount={unreadCount} onNavigate={setPage} onMenuClick={() => setSidebarOpen((o) => !o)} />
        <main className="app-content">
          {/* Seçili sayfa burada çizilir */}
          <Component onNavigate={setPage} setUnreadCount={setUnreadCount} />
        </main>
      </div>
    </div>
  );
};

export default AppLayout;
