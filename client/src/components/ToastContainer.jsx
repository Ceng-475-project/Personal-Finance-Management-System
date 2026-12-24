/**
 * ToastContainer.jsx – sağ üstteki bildirim kutuları listesi.
 * PROPS: toasts [{ id, type, message }], onClose(id)
 */
import React from 'react';

const ICONS = { success: '✔', error: '✖', warning: '⚠', info: 'ℹ' };

const ToastContainer = (props) => {
  return (
    <div className="toast-container" role="status" aria-live="polite">
      {props.toasts.map((toast) => (
        <div key={toast.id} className={`toast toast-${toast.type}`}>
          <strong>{ICONS[toast.type]}</strong>
          <span>{toast.message}</span>
          <button onClick={() => props.onClose(toast.id)} aria-label="Close">×</button>
        </div>
      ))}
    </div>
  );
};

export default ToastContainer;
