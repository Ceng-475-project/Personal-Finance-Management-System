/**
 * Renders the stack of toast messages in the top-right corner.
 * Props: toasts – array of {id, type, message}; onClose(id)
 */
const ICONS = { success: '✔', error: '✖', warning: '⚠', info: 'ℹ' };

function ToastContainer({ toasts, onClose }) {
  return (
    <div className="toast-container" role="status" aria-live="polite">
      {toasts.map((toast) => (
        <div key={toast.id} className={`toast toast-${toast.type}`}>
          <span className="toast-icon">{ICONS[toast.type]}</span>
          <span className="toast-message">{toast.message}</span>
          <button className="toast-close" onClick={() => onClose(toast.id)} aria-label="Close">
            ×
          </button>
        </div>
      ))}
    </div>
  );
}

export default ToastContainer;
