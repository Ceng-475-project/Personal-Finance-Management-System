/**
 * ConfirmModal.jsx – silme veya çıkış öncesi "Emin misiniz?" penceresi.
 * PROPS: open, title, message, confirmText, danger, onConfirm, onCancel
 */
import React from 'react';
import Modal from './Modal.jsx';
import Button from './Button.jsx';
import Icon from './Icon.jsx';

const ConfirmModal = (props) => {
  return (
    <Modal open={props.open} title={props.title} onClose={props.onCancel}>
      <div className="confirm-message">
        {/* Geri alınamayan işlemlerde kırmızı uyarı ikonu gösterilir */}
        {props.danger && <span className="confirm-icon"><Icon name="warning" /></span>}
        <p className="text-muted">{props.message}</p>
      </div>
      <div className="modal-actions">
        <Button variant="secondary" onClick={props.onCancel}>Cancel</Button>
        <Button variant={props.danger ? 'danger' : 'primary'} onClick={props.onConfirm}>
          {props.confirmText || 'Confirm'}
        </Button>
      </div>
    </Modal>
  );
};

export default ConfirmModal;
