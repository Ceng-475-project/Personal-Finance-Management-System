/**
 * Genel açılır pencere. Koyu arka plana veya çarpıya tıklanınca kapanır.
 * Props: open, title, onClose, wide, children
 */
import Icon from './Icon.jsx';

function Modal({ open, title, onClose, wide = false, children }) {
  if (!open) return null;
  return (
    <div className="modal-backdrop" onClick={onClose}>
      {/* stopPropagation: pencerenin içine tıklamak pencereyi kapatmasın */}
      <div className={`modal ${wide ? 'modal-wide' : ''}`} role="dialog" aria-modal="true" onClick={(e) => e.stopPropagation()}>
        <div className="modal-head">
          <h3>{title}</h3>
          <button type="button" className="icon-btn" onClick={onClose} aria-label="Close"><Icon name="close" /></button>
        </div>
        {children}
      </div>
    </div>
  );
}

export default Modal;
