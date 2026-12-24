/**
 * ToastContext.jsx – sağ üstte çıkan bildirim kutuları (uyarı mekanizması).
 * Kullanım: const toast = useToast();  toast.success('Saved!');
 */
import React, { createContext, useContext, useState } from 'react';
import ToastContainer from '../components/ToastContainer.jsx';

const ToastContext = createContext(null);
let nextId = 1; // her bildirime farklı bir numara vermek için

export const ToastProvider = (props) => {
  const [toasts, setToasts] = useState([]); // ekrandaki bildirimler

  // filter: verilen numaralı bildirim dışındakiler kalır
  const removeToast = (id) => {
    setToasts((prevToasts) => prevToasts.filter((item) => item.id !== id));
  };

  const showToast = (type, message) => {
    const id = nextId++;
    setToasts((prevToasts) => {
      // Aynı mesaj zaten ekrandaysa ikinci kez eklenmez
      if (prevToasts.some((item) => item.message === message)) return prevToasts;
      return [...prevToasts, { id, type, message }];
    });
    setTimeout(() => removeToast(id), 4500); // 4.5 saniye sonra kendiliğinden kapanır
  };

  // Sayfaların kullandığı dört bildirim türü
  const toast = {
    success: (message) => showToast('success', message),
    error: (message) => showToast('error', message),
    warning: (message) => showToast('warning', message),
    info: (message) => showToast('info', message),
  };

  return (
    <ToastContext.Provider value={toast}>
      {props.children}
      <ToastContainer toasts={toasts} onClose={removeToast} />
    </ToastContext.Provider>
  );
};

export const useToast = () => useContext(ToastContext);
