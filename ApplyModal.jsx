import React, { useState } from 'react';
import { X, Send, Calendar, FileText, School, Building, Phone } from 'lucide-react';

export default function ApplyModal({ isOpen, onClose, onSubmit, defaultStudent }) {
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  tomorrow.setHours(9, 0, 0, 0);

  const dayAfter = new Date(tomorrow);
  dayAfter.setDate(dayAfter.getDate() + 2);
  dayAfter.setHours(18, 0, 0, 0);

  const formatDateTime = (d) => {
    const pad = (n) => String(n).padStart(2, '0');
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
  };

  const [type, setType] = useState('Local Outpass');
  const [departureDate, setDepartureDate] = useState(formatDateTime(tomorrow));
  const [returnDate, setReturnDate] = useState(formatDateTime(dayAfter));
  const [parentPhone, setParentPhone] = useState(defaultStudent.parentPhone || '');
  const [reason, setReason] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (new Date(returnDate) <= new Date(departureDate)) {
      setError('Return date must be strictly later than departure date!');
      return;
    }

    setLoading(true);
    try {
      await onSubmit({
        name: defaultStudent.name,
        regNo: defaultStudent.regNo,
        department: defaultStudent.department,
        yearOfStudy: defaultStudent.yearOfStudy,
        collegeName: defaultStudent.collegeName,
        parentPhone: parentPhone.trim() || defaultStudent.parentPhone || '',
        advisorId: defaultStudent.advisorId,
        wardenId: defaultStudent.wardenId,
        type,
        reason,
        departureDate,
        returnDate
      });
      onClose();
    } catch (err) {
      setError(err.message || 'Failed to submit outpass');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal-overlay">
      <div className="modal-content" style={{ maxWidth: 500 }}>
        <div className="modal-header">
          <div>
            <h3>Apply New Outpass</h3>
            <p style={{ fontSize: 12, color: 'var(--text-muted)' }}>
              Submits directly to Class Advisor for verification
            </p>
          </div>
          <button className="modal-close" onClick={onClose}><X size={20} /></button>
        </div>

        {/* Student Context Badge */}
        <div style={{ background: 'rgba(99, 102, 241, 0.1)', border: '1px solid rgba(99, 102, 241, 0.25)', borderRadius: 8, padding: '10px 14px', marginBottom: 16, fontSize: 12 }}>
          <div style={{ fontWeight: 700, color: '#ffffff' }}>{defaultStudent.name} ({defaultStudent.regNo})</div>
          <div style={{ color: 'var(--text-muted)', marginTop: 2 }}>
            {defaultStudent.department} | {defaultStudent.collegeName || 'Hindusthan College of Eng & Tech'}
          </div>
        </div>

        {error && (
          <div style={{ background: 'rgba(239, 68, 68, 0.2)', border: '1px solid #ef4444', padding: '10px 14px', borderRadius: 8, color: '#fca5a5', marginBottom: 16, fontSize: 13 }}>
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          {/* 3 Core Fields Required */}
          <div className="form-row">
            <div className="form-group">
              <label><Calendar size={13} /> From Date & Time</label>
              <input
                type="datetime-local"
                className="form-control"
                value={departureDate}
                onChange={(e) => setDepartureDate(e.target.value)}
                required
              />
            </div>
            <div className="form-group">
              <label><Calendar size={13} /> To Date & Time</label>
              <input
                type="datetime-local"
                className="form-control"
                value={returnDate}
                onChange={(e) => setReturnDate(e.target.value)}
                required
              />
            </div>
          </div>

          <div className="form-group">
            <label>Outpass Category</label>
            <select className="form-control" value={type} onChange={(e) => setType(e.target.value)}>
              <option value="Local Outpass">Local Outpass (Market / City Visit)</option>
              <option value="Home Outpass">Home Outpass (Weekend / Festival Leave)</option>
              <option value="Medical Emergency">Medical Outpass (Hospital / Clinic)</option>
              <option value="Academic Event">Academic / Project Workshop</option>
            </select>
          </div>

          <div className="form-group">
            <label style={{ display: 'flex', alignItems: 'center', gap: 6, fontWeight: 600 }}>
              <Phone size={13} style={{ color: '#fbbf24' }} /> Parent Contact Number (Approval OTP will be sent here)
            </label>
            <input
              type="tel"
              className="form-control"
              value={parentPhone}
              onChange={(e) => setParentPhone(e.target.value)}
              placeholder="e.g. 7904458341"
              required
            />
            <span style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 2, display: 'block' }}>
              Your parent will use this mobile number to log in and approve your pass.
            </span>
          </div>

          <div className="form-group">
            <label><FileText size={13} /> Reason for Leave</label>
            <textarea
              className="form-control"
              rows={3}
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="State the explicit purpose for requesting hostel outpass..."
              required
            />
          </div>

          <div style={{ display: 'flex', gap: 12, marginTop: 20 }}>
            <button type="button" className="btn btn-danger flex-1" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary flex-1 btn-lg" disabled={loading}>
              <Send size={16} /> {loading ? 'Submitting...' : 'Send to Class Advisor'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
