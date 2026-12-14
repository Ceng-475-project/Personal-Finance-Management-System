/**
 * Root component: global providers + route table.
 * Provider order matters: Auth uses Toast and Language.
 */
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { ThemeProvider } from './context/ThemeContext.jsx';
import { LanguageProvider } from './context/LanguageContext.jsx';
import { ToastProvider } from './context/ToastContext.jsx';
import { AuthProvider } from './context/AuthContext.jsx';
import ProtectedRoute from './components/ProtectedRoute.jsx';
import AppLayout from './components/AppLayout.jsx';
import LoginPage from './pages/LoginPage.jsx';
import RegisterPage from './pages/RegisterPage.jsx';
import DashboardPage from './pages/DashboardPage.jsx';
import TransactionsPage from './pages/TransactionsPage.jsx';
import ComingSoonPage from './pages/ComingSoonPage.jsx';

function App() {
  return (
    <BrowserRouter>
      <ThemeProvider>
        <LanguageProvider>
          <ToastProvider>
            <AuthProvider>
              <Routes>
                <Route path="/login" element={<LoginPage />} />
                <Route path="/register" element={<RegisterPage />} />

                {/* Authenticated shell: Sidebar + Navbar + active page */}
                <Route
                  element={
                    <ProtectedRoute>
                      <AppLayout />
                    </ProtectedRoute>
                  }
                >
                  <Route path="/" element={<DashboardPage />} />
                  <Route path="/transactions" element={<TransactionsPage />} />
                  <Route path="/budgets" element={<ComingSoonPage titleKey="nav.budgets" />} />
                  <Route path="/goals" element={<ComingSoonPage titleKey="nav.goals" />} />
                  <Route path="/bills" element={<ComingSoonPage titleKey="nav.bills" />} />
                  <Route path="/reports" element={<ComingSoonPage titleKey="nav.reports" />} />
                  <Route path="/notifications" element={<ComingSoonPage titleKey="nav.notifications" />} />
                  <Route path="/profile" element={<ComingSoonPage titleKey="nav.profile" />} />
                  <Route
                    path="/admin"
                    element={
                      <ProtectedRoute roles={['admin', 'moderator']}>
                        <ComingSoonPage titleKey="nav.admin" />
                      </ProtectedRoute>
                    }
                  />
                </Route>

                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
            </AuthProvider>
          </ToastProvider>
        </LanguageProvider>
      </ThemeProvider>
    </BrowserRouter>
  );
}

export default App;
