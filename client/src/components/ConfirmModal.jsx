/**
 * Confirmation dialog used before destructive or important actions.
 * Props: open, title, message, confirmText, danger (red button), onConfirm, onCancel
 * Closes with the Escape key or by clicking the dark backdrop.
 */
import { useEffect } from 'react';
import Button from './Button.jsx';
import { useLanguage } from '../context/LanguageContext.jsx';

function ConfirmModal({ open, title, message, confirmText, danger = false, onConfirm, onCancel }) {
  const { t } = useLanguage();

  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => e.key === 'Escape' && onCancel();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onCancel]);

  if (!open) return null;

  return (
    <div className="modal-backdrop" onClick={onCancel}>
      <div className="modal" role="dialog" aria-modal="true" onClick={(e) => e.stopPropagation()}>
        <h3 className="modal-title">{danger ? '⚠ ' : ''}{title}</h3>
        <p className="modal-message">{message}</p>
        <div className="modal-actions">
          <Button variant="secondary" onClick={onCancel}>{t('common.cancel')}</Button>
          <Button variant={danger ? 'danger' : 'primary'} onClick={onConfirm} autoFocus>
            {confirmText || t('common.confirm')}
          </Button>
        </div>
      </div>
    </div>
  );
}

export default ConfirmModal;
