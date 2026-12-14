/**
 * Generic modal dialog. Closes when the dark backdrop is clicked.
 * Props: open, title, onClose, wide, children
 */
function Modal({ open, title, onClose, wide = false, children }) {
  if (!open) return null;
  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className={`modal ${wide ? 'modal-wide' : ''}`} role="dialog" aria-modal="true" onClick={(e) => e.stopPropagation()}>
        <h3>{title}</h3>
        {children}
      </div>
    </div>
  );
}

export default Modal;
