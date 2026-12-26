/**
 * AuthContext.js – giriş yapan kullanıcıyı bütün uygulamaya dağıtır.
 * createContext + useContext sayesinde bilgiyi tek tek props ile taşımaya gerek kalmaz.
 */
import React, { createContext, useContext, useEffect, useState } from 'react';
import api, { tokenStorage } from '../api/apiClient';

const AuthContext = createContext(null); // boş bir "kutu" oluşturulur

export const AuthProvider = (props) => {
  const [user, setUser] = useState(null); // giriş yapan kullanıcı; null = giriş yok
  // Tarayıcıda token varsa oturum geri yüklenene kadar "yükleniyor" denir
  const [isLoading, setIsLoading] = useState(Boolean(tokenStorage.get()));

  // Sayfa ilk açıldığında bir kez çalışır: eski oturum varsa kullanıcıyı getirir
  useEffect(() => {
    if (!tokenStorage.get()) return;
    api
      .get('/auth/me')
      .then((data) => setUser(data.user))
      .catch(() => tokenStorage.clear()) // token geçersizse silinir
      .finally(() => setIsLoading(false));
  }, []);

  // Giriş ve kayıtta ortak işlem: token saklanır, kullanıcı state'e yazılır
  const saveSession = (data) => {
    tokenStorage.set(data.token);
    setUser(data.user);
    return data.user; // sonraki .then() kullanıcıyı alır
  };

  // İkisi de Promise döndürür
  // role: hangi giriş ekranından gelindi. Hesabın rolü farklıysa oturum açılmaz
  const login = (email, password, role) =>
    api
      .post('/auth/login', { email, password })
      .then((data) => {
        if (data.user.role !== role) throw new Error(`This account does not have the ${role} role.`);
        return data;
      })
      .then(saveSession);
  const register = (userData) => api.post('/auth/register', userData).then(saveSession);

  const logout = () => {
    tokenStorage.clear();
    sessionStorage.removeItem('page'); // sonraki giriş ana sayfadan başlasın
    setUser(null);
  };

  // value içindekilere alttaki bütün bileşenler ulaşabilir
  return (
    <AuthContext.Provider value={{ user, isLoading, login, register, logout, setUser }}>
      {props.children}
    </AuthContext.Provider>
  );
};

// Bileşenlerde kısa kullanım: const { user } = useAuth();
export const useAuth = () => useContext(AuthContext);
