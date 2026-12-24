/**
 * Silme veya çıkış öncesi "Emin misiniz?" penceresi (uyarı mekanizması).
 * Props: open, title, message, confirmText, danger, onConfirm, onCancel
 */
import Modal from './Modal.jsx';
import Button from './Button.jsx';
import Icon from './Icon.jsx';

function ConfirmModal({ open, title, message, confirmText = 'Confirm', danger = false, onConfirm, onCancel }) {
  return (
    <Modal open={open} title={title} onClose={onCancel}>
      <div className="confirm-message">
        {/* Geri alınamayan işlemlerde kırmızı uyarı ikonu gösterilir */}
        {danger && <span className="confirm-icon"><Icon name="warning" /></span>}
        <p className="text-muted">{message}</p>
      </div>
      <div className="modal-actions">
        <Button variant="secondary" onClick={onCancel}>Cancel</Button>
        <Button variant={danger ? 'danger' : 'primary'} onClick={onConfirm}>{confirmText}</Button>
      </div>
    </Modal>
  );
}

export default ConfirmModal;
