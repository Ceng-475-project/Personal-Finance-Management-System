/**
 * ToastContext – pop-up messages (success / error / warning / info).
 * Usage: const toast = useToast(); toast.success('Saved!');
 */
import { createContext, useCallback, useContext, useMemo, useState } from 'react';
import ToastContainer from '../components/ToastContainer.jsx';

const ToastContext = createContext(null);
let nextId = 1;

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);

  const remove = useCallback((id) => setToasts((list) => list.filter((t) => t.id !== id)), []);

  const show = useCallback(
    (type, message) => {
      const id = nextId++;
      // Aynı mesaj zaten ekrandaysa ikinci kez eklenmez
      setToasts((list) => (list.some((t) => t.message === message) ? list : [...list, { id, type, message }]));
      setTimeout(() => remove(id), 4500); // auto-dismiss
    },
    [remove]
  );

  // toast.success(msg), toast.error(msg), toast.warning(msg), toast.info(msg)
  const toast = useMemo(
    () => Object.fromEntries(['success', 'error', 'warning', 'info'].map((type) => [type, (msg) => show(type, msg)])),
    [show]
  );

  return (
    <ToastContext.Provider value={toast}>
      {children}
      <ToastContainer toasts={toasts} onClose={remove} />
    </ToastContext.Provider>
  );
}

export const useToast = () => useContext(ToastContext);
