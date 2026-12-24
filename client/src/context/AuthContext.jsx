/**
 * AuthContext – keeps the signed-in user and exposes login / register / logout.
 * On page load the session is restored from the saved token (GET /auth/me).
 */
import { createContext, useContext, useEffect, useState } from 'react';
import api, { tokenStorage } from '../api/apiClient.js';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(Boolean(tokenStorage.get())); // true while restoring the session

  useEffect(() => {
    if (!tokenStorage.get()) return;
    api
      .get('/auth/me')
      .then((data) => setUser(data.user))
      .catch(() => tokenStorage.clear())
      .finally(() => setLoading(false));
  }, []);

  const saveSession = (data) => {
    tokenStorage.set(data.token);
    setUser(data.user);
    return data.user;
  };

  const login = async (email, password) => saveSession(await api.post('/auth/login', { email, password }));
  const register = async (form) => saveSession(await api.post('/auth/register', form));
  const logout = () => {
    tokenStorage.clear();
    sessionStorage.removeItem('page'); // sonraki giriş ana sayfadan başlasın
    setUser(null);
  };

  return <AuthContext.Provider value={{ user, loading, login, register, logout, setUser }}>{children}</AuthContext.Provider>;
}

export const useAuth = () => useContext(AuthContext);
