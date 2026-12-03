import React, { useState, useRef, useEffect } from 'react';
import { X, KeyRound, CheckCircle2 } from 'lucide-react';

export default function OtpModal({ isOpen, onClose, outpass, onVerifySuccess }) {
  const [digits, setDigits] = useState(['', '', '', '']);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const inputRefs = [useRef(), useRef(), useRef(), useRef()];

  useEffect(() => {
    if (isOpen) {
      setDigits(['', '', '', '']);
      setError('');
      setTimeout(() => inputRefs[0]?.current?.focus(), 100);
    }
  }, [isOpen]);

  if (!isOpen || !outpass) return null;

  const handleChange = (index, value) => {
    if (!/^\d*$/.test(value)) return;
    const newDigits = [...digits];
    newDigits[index] = value.slice(-1);
    setDigits(newDigits);

    // Auto-advance
    if (value && index < 3) {
      inputRefs[index + 1]?.current?.focus();
    }
  };

  const handleKeyDown = (index, e) => {
    if (e.key === 'Backspace' && !digits[index] && index > 0) {
      inputRefs[index - 1]?.current?.focus();
    }
  };

  const handleVerify = async () => {
    const enteredOtp = digits.join('');
    if (enteredOtp.length < 4) {
      setError('Please enter the complete 4-digit code.');
      return;
    }

    setLoading(true);
    setError('');
    try {
      await onVerifySuccess(outpass.id, enteredOtp);
      onClose();
    } catch (err) {
      setError(err.message || 'Incorrect verification code. Please check and retry.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal-overlay">
      <div className="modal-content" style={{ maxWidth: 440 }}>
        <div className="modal-header">
          <h3>Parent OTP Verification</h3>
          <button className="modal-close" onClick={onClose}><X size={20} /></button>
        </div>

        <p style={{ fontSize: 13, color: 'var(--text-muted)', textAlign: 'center', marginBottom: 12 }}>
          An SMS verification code has been dispatched to:
          <br />
          <strong style={{ color: '#ffffff', fontSize: 15 }}>+91 {outpass.parentPhone}</strong>
        </p>

        {/* Demo Simulation Hint */}
        <div style={{ background: 'rgba(99, 102, 241, 0.15)', border: '1px dashed #6366f1', padding: '10px 14px', borderRadius: 8, textAlign: 'center', marginBottom: 16 }}>
          <span style={{ fontSize: 12, color: '#c7d2fe' }}>
            <KeyRound size={13} style={{ display: 'inline', verticalAlign: 'middle', marginRight: 4 }} />
            Simulated Parent Phone Code: <strong style={{ color: '#ffffff', letterSpacing: 2, fontSize: 16 }}>{outpass.otp}</strong>
          </span>
        </div>

        {error && (
          <div style={{ background: 'rgba(239, 68, 68, 0.2)', border: '1px solid #ef4444', padding: '8px 12px', borderRadius: 8, color: '#fca5a5', marginBottom: 16, fontSize: 13, textAlign: 'center' }}>
            {error}
          </div>
        )}

        <div className="otp-container">
          {digits.map((digit, idx) => (
            <input
              key={idx}
              ref={inputRefs[idx]}
              type="text"
              maxLength={1}
              className="otp-box"
              value={digit}
              onChange={(e) => handleChange(idx, e.target.value)}
              onKeyDown={(e) => handleKeyDown(idx, e)}
            />
          ))}
        </div>

        <button
          className="btn btn-success btn-block btn-lg"
          onClick={handleVerify}
          disabled={loading}
          style={{ marginTop: 10 }}
        >
          <CheckCircle2 size={18} /> {loading ? 'Verifying...' : 'Confirm & Forward to Advisor'}
        </button>
      </div>
    </div>
  );
}
