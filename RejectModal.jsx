import React, { useState } from 'react';
import { X, AlertTriangle } from 'lucide-react';

export default function RejectModal({ isOpen, onClose, onConfirm, roleTitle }) {
  const [reason, setReason] = useState('');

  if (!isOpen) return null;

  const handleConfirm = () => {
    onConfirm(reason || 'Administrative / Policy rejection.');
    setReason('');
    onClose();
  };

  return (
    <div className="modal-overlay">
      <div className="modal-content" style={{ maxWidth: 440 }}>
        <div className="modal-header">
          <h3 style={{ display: 'flex', alignItems: 'center', gap: 8, color: '#f87171' }}>
            <AlertTriangle size={20} /> Reject Outpass ({roleTitle})
          </h3>
          <button className="modal-close" onClick={onClose}><X size={20} /></button>
        </div>

        <p style={{ fontSize: 13, color: 'var(--text-muted)', marginBottom: 14 }}>
          Please specify the rationale or academic constraint for rejecting this request:
        </p>

        <textarea
          className="form-control"
          rows={3}
          placeholder="e.g. Attendance shortage, upcoming lab exam, security guideline..."
          value={reason}
          onChange={(e) => setReason(e.target.value)}
        />

        <div style={{ display: 'flex', gap: 12, marginTop: 18 }}>
          <button type="button" className="btn btn-primary flex-1" onClick={onClose}>
            Dismiss
          </button>
          <button type="button" className="btn btn-danger flex-1" onClick={handleConfirm}>
            Confirm Rejection
          </button>
        </div>
      </div>
    </div>
  );
}
