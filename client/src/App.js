/**
 * App.js – uygulamanın en üst bileşeni.
 *
 * Akış: App -> (giriş yapılmadıysa) AuthScreens -> LoginPage veya RegisterPage
 *           -> (giriş yapıldıysa)   AppLayout   -> menü + üst bar + seçili sayfa
 *
 * Sayfa geçişi için ek kütüphane yok: hangi sayfanın gösterileceği useState'te tutulur.
 */
import { useState } from 'react'; // ekranda değişen veriyi (state) tutmak için
import { ToastProvider } from './context/ToastContext'; // bildirim kutularını tüm uygulamaya sağlar
import { AuthProvider, useAuth } from './context/AuthContext'; // giriş yapan kullanıcı bilgisi
import AppLayout from './components/Layout/AppLayout'; // giriş sonrası iskelet
import LoginPage from './pages/LoginPage'; // giriş sayfası
import RegisterPage from './pages/RegisterPage'; // kayıt sayfası

// Giriş yapmamış kullanıcının gördüğü iki ekran arasında geçiş yapar
const AuthScreens = () => {
  // authPage: şu an hangi ekran açık ('login' veya 'register'); setAuthPage onu değiştirir
  const [authPage, setAuthPage] = useState('login');

  // onNavigate prop'u ile alt sayfa "öteki ekrana geç" diyebilir
  if (authPage === 'register') return <RegisterPage onNavigate={setAuthPage} />;
  return <LoginPage onNavigate={setAuthPage} />;
};

// Kullanıcının giriş durumuna göre hangi bölümün gösterileceğine karar verir
const Screen = () => {
  const { user, isLoading } = useAuth(); // user: giriş yapan kişi (yoksa null)

  if (isLoading) return <div className="page-loader">Loading...</div>; // oturum kontrol ediliyor
  if (!user) return <AuthScreens />; // giriş yok: giriş / kayıt ekranları
  return <AppLayout />; // giriş var: asıl uygulama
};

// Provider'lar en dışta durur; içlerindeki tüm bileşenler toast ve kullanıcı bilgisine ulaşır
const App = () => {
  return (
    <ToastProvider>
      <AuthProvider>
        <Screen />
      </AuthProvider>
    </ToastProvider>
  );
};

export default App; // index.js bu bileşeni ekrana basar
