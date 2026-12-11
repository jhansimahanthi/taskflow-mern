import { AlertTriangle } from 'lucide-react'
import Modal from './Modal.jsx'

export default function ConfirmDialog({ title, message, confirmLabel = 'Delete', busy, onCancel, onConfirm }) {
  return (
    <Modal title={title} onClose={onCancel}>
      <div className="confirm-content">
        <div className="confirm-icon"><AlertTriangle size={21} /></div>
        <p>{message}</p>
        <div className="form-actions">
          <button type="button" className="button button-secondary" onClick={onCancel}>Cancel</button>
          <button type="button" className="button button-danger" disabled={busy} onClick={onConfirm}>{busy ? 'Deleting…' : confirmLabel}</button>
        </div>
      </div>
    </Modal>
  )
}
