/**
 * AuthContext – keeps the signed-in user and exposes login / register / logout.
 * On page load it restores the session from the saved token (GET /auth/me).
 */
import { createContext, useContext, useEffect, useState } from 'react';
import api, { onUnauthorized, tokenStorage } from '../api/client.js';
import { useToast } from './ToastContext.jsx';
import { useLanguage } from './LanguageContext.jsx';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true); // true while restoring session
  const toast = useToast();
  const { t, setLanguage } = useLanguage();

  // Restore session once on startup.
  useEffect(() => {
    if (!tokenStorage.get()) {
      setLoading(false);
      return;
    }
    api
      .get('/auth/me')
      .then((data) => setUser(data.user))
      .catch(() => tokenStorage.clear())
      .finally(() => setLoading(false));
  }, []);

  // If any request returns 401, log out and warn the user.
  useEffect(() => {
    onUnauthorized(() => {
      tokenStorage.clear();
      setUser(null);
      toast.warning(t('auth.sessionExpired'));
    });
  }, [toast, t]);

  const handleAuthSuccess = (data) => {
    tokenStorage.set(data.token);
    setUser(data.user);
    setLanguage(data.user.language); // use the user's preferred language
    return data.user;
  };

  const login = async (email, password) => handleAuthSuccess(await api.post('/auth/login', { email, password }));

  const register = async (form) => handleAuthSuccess(await api.post('/auth/register', form));

  const logout = () => {
    tokenStorage.clear();
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout, setUser }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
