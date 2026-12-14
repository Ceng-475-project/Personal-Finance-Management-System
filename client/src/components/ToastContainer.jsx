/** Stack of toast messages (top-right). Props: toasts [{id, type, message}], onClose(id) */
const ICONS = { success: '✔', error: '✖', warning: '⚠', info: 'ℹ' };

function ToastContainer({ toasts, onClose }) {
  return (
    <div className="toast-container" role="status" aria-live="polite">
      {toasts.map((toast) => (
        <div key={toast.id} className={`toast toast-${toast.type}`}>
          <strong>{ICONS[toast.type]}</strong>
          <span>{toast.message}</span>
          <button onClick={() => onClose(toast.id)} aria-label="Close">×</button>
        </div>
      ))}
    </div>
  );
}

export default ToastContainer;
