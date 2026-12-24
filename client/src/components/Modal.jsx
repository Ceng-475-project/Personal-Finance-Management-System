/**
 * Modal.jsx – açılır pencere. Koyu arka plana veya çarpıya tıklanınca kapanır.
 * PROPS: open, title, onClose, wide, children
 */
import React from 'react';
import Icon from './Icon.jsx';

const Modal = (props) => {
  if (!props.open) return null; // kapalıysa ekrana hiçbir şey çizilmez

  // Pencerenin içine tıklamak arka plandaki "kapat" olayını tetiklemesin
  const stopHandler = (event) => event.stopPropagation();

  return (
    <div className="modal-backdrop" onClick={props.onClose}>
      <div className={`modal ${props.wide ? 'modal-wide' : ''}`} role="dialog" aria-modal="true" onClick={stopHandler}>
        <div className="modal-head">
          <h3>{props.title}</h3>
          <button type="button" className="icon-btn" onClick={props.onClose} aria-label="Close"><Icon name="close" /></button>
        </div>
        {props.children}
      </div>
    </div>
  );
};

export default Modal;
