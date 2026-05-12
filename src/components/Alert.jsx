import React from 'react';

const Alert = ({ type, message, onClose }) => {
  if (!message) return null;

  return (
    <div className={`alert alert-${type} alert-dismissible fade show`} role="alert">
      {type === 'danger' && <i className="bi bi-exclamation-triangle-fill me-2"></i>}
      {type === 'success' && <i className="bi bi-check-circle-fill me-2"></i>}
      {type === 'warning' && <i className="bi bi-exclamation-circle-fill me-2"></i>}
      {type === 'info' && <i className="bi bi-info-circle-fill me-2"></i>}
      {message}
      {onClose && (
        <button type="button" className="btn-close" aria-label="Close" onClick={onClose}></button>
      )}
    </div>
  );
};

export default Alert;
