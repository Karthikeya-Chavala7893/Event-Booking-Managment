import './ConfirmModal.css';

const ConfirmModal = ({ isOpen, title, message, onConfirm, onCancel, loading, danger = true }) => {
  if (!isOpen) return null;

  return (
    <div className="modal-overlay" onClick={onCancel} role="alertdialog" aria-modal="true">
      <div className="confirm-modal" onClick={(e) => e.stopPropagation()}>
        <div className="confirm-modal__icon">
          {danger
            ? <span className="material-symbols-outlined confirm-modal__icon--danger">warning</span>
            : <span className="material-symbols-outlined confirm-modal__icon--info">info</span>
          }
        </div>

        <h3 className="confirm-modal__title">{title || 'Are you sure?'}</h3>
        <p className="confirm-modal__message">{message || 'This action cannot be undone.'}</p>

        <div className="confirm-modal__actions">
          <button className="btn btn-outline" onClick={onCancel} disabled={loading}>
            Cancel
          </button>
          <button
            className={`btn ${danger ? 'btn-danger' : 'btn-primary'}`}
            onClick={onConfirm}
            disabled={loading}
          >
            {loading ? <><span className="spinner" /> Deleting…</> : 'Confirm Delete'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default ConfirmModal;
