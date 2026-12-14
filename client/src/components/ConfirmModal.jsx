/**
 * "Are you sure?" dialog used before deleting or signing out.
 * Props: open, title, message, confirmText, danger, onConfirm, onCancel
 */
import Modal from './Modal.jsx';
import Button from './Button.jsx';

function ConfirmModal({ open, title, message, confirmText = 'Confirm', danger = false, onConfirm, onCancel }) {
  return (
    <Modal open={open} title={title} onClose={onCancel}>
      <p className="text-muted">{message}</p>
      <div className="modal-actions">
        <Button variant="secondary" onClick={onCancel}>Cancel</Button>
        <Button variant={danger ? 'danger' : 'primary'} onClick={onConfirm}>{confirmText}</Button>
      </div>
    </Modal>
  );
}

export default ConfirmModal;
