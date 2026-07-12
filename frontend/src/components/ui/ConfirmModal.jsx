import Modal from './Modal.jsx';
import Button from './Button.jsx';
import { text } from '../../utils/theme.js';

export default function ConfirmModal({ open, onClose, onConfirm, title, message, confirmLabel = 'Confirm', variant = 'primary', loading }) {
  return (
    <Modal open={open} onClose={onClose} title={title} size="sm">
      <p className={`text-sm ${text.secondary}`}>{message}</p>
      <div className="mt-6 flex justify-end gap-3">
        <Button variant="secondary" onClick={onClose}>Cancel</Button>
        <Button variant={variant} onClick={onConfirm} loading={loading}>{confirmLabel}</Button>
      </div>
    </Modal>
  );
}
