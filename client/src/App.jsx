/**
 * App.jsx – uygulamanın en üst bileşeni.
 *
 * Akış: App -> (giriş yapılmadıysa) AuthScreens -> LoginPage veya RegisterPage
 *           -> (giriş yapıldıysa)   AppLayout   -> menü + üst bar + seçili sayfa
 *
 * Sayfa geçişi için ek kütüphane yok: hangi sayfanın gösterileceği useState'te tutulur.
 */
import { useState } from 'react'; // ekranda değişen veriyi (state) tutmak için
import { ToastProvider } from './context/ToastContext.jsx'; // bildirim kutularını tüm uygulamaya sağlar
import { AuthProvider, useAuth } from './context/AuthContext.jsx'; // giriş yapan kullanıcı bilgisi
import AppLayout from './components/AppLayout.jsx'; // giriş sonrası iskelet
import LoginPage from './pages/LoginPage.jsx'; // giriş sayfası
import RegisterPage from './pages/RegisterPage.jsx'; // kayıt sayfası

// Giriş yapmamış kullanıcının gördüğü iki ekran arasında geçiş yapar
function AuthScreens() {
  // authPage: şu an hangi ekran açık ('login' veya 'register'); setAuthPage onu değiştirir
  const [authPage, setAuthPage] = useState('login');

  // onNavigate prop'u ile alt sayfa "öteki ekrana geç" diyebilir
  if (authPage === 'register') return <RegisterPage onNavigate={setAuthPage} />;
  return <LoginPage onNavigate={setAuthPage} />;
}

// Kullanıcının giriş durumuna göre hangi bölümün gösterileceğine karar verir
function Screen() {
  const { user, isLoading } = useAuth(); // user: giriş yapan kişi (yoksa null)

  if (isLoading) return <div className="page-loader">Loading...</div>; // oturum kontrol ediliyor
  if (!user) return <AuthScreens />; // giriş yok: giriş / kayıt ekranları
  return <AppLayout />; // giriş var: asıl uygulama
}

// Provider'lar en dışta durur; içlerindeki tüm bileşenler toast ve kullanıcı bilgisine ulaşır
function App() {
  return (
    <ToastProvider>
      <AuthProvider>
        <Screen />
      </AuthProvider>
    </ToastProvider>
  );
}

export default App; // main.jsx bu bileşeni ekrana basar
