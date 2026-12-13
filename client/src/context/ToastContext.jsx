/**
 * ToastContext – global pop-up notifications (success / error / warning / info).
 * Usage: const toast = useToast(); toast.success('Saved!');
 */
import { createContext, useCallback, useContext, useMemo, useState } from 'react';
import ToastContainer from '../components/ToastContainer.jsx';

const ToastContext = createContext(null);
let nextId = 1;

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);

  const remove = useCallback((id) => {
    setToasts((list) => list.filter((t) => t.id !== id));
  }, []);

  const show = useCallback(
    (type, message, duration = 4000) => {
      const id = nextId++;
      setToasts((list) => [...list, { id, type, message }]);
      setTimeout(() => remove(id), duration); // auto-dismiss
    },
    [remove]
  );

  // useMemo keeps the same object between renders (stable for useEffect deps)
  const toast = useMemo(
    () => ({
      success: (msg) => show('success', msg),
      error: (msg) => show('error', msg, 6000),
      warning: (msg) => show('warning', msg, 6000),
      info: (msg) => show('info', msg),
    }),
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
