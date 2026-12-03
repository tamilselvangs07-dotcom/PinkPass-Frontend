import React, { useState, useEffect } from 'react';
import { X, QrCode, Scan, LogOut, LogIn, CheckCircle2, AlertCircle, Building, Users, Clock, FileText } from 'lucide-react';
import CameraQrScanner from './CameraQrScanner';

export default function GateScannerModal({ isOpen, onClose, outpasses, onGateScan, initialOutpassId, formatDate }) {
  const [scanCode, setScanCode] = useState(initialOutpassId || '');
  const [selectedPass, setSelectedPass] = useState(null);
  const [scanResult, setScanResult] = useState(null);
  const [loading, setLoading] = useState(false);

  // Scannable outpasses
  const approvedPasses = (outpasses || []).filter(op => {
    const s = op.status?.toLowerCase();
    return s === 'approved' || s === 'checked_out' || s === 'checked_in';
  });

  useEffect(() => {
    if (initialOutpassId && typeof initialOutpassId === 'string') {
      setScanCode(initialOutpassId);
      const clean = initialOutpassId.replace(/^PINKPASS:/i, '').trim();
      const match = (outpasses || []).find(o => o.id.toLowerCase() === clean.toLowerCase());
      if (match) setSelectedPass(match);
    }
  }, [initialOutpassId, outpasses]);

  if (!isOpen) return null;

  const handleLookup = (codeToLookup) => {
    const rawCode = typeof codeToLookup === 'string' ? codeToLookup : (typeof scanCode === 'string' ? scanCode : '');
    const targetCode = rawCode.replace(/^PINKPASS:/i, '').trim();
    if (!targetCode) return;
    const match = (outpasses || []).find(o => o.id.toLowerCase() === targetCode.toLowerCase());
    setSelectedPass(match || null);
    if (!match) {
      setScanResult({
        error: true,
        message: `No active outpass found for "${targetCode}". Ensure it has been approved by the Warden.`
      });
    } else {
      setScanResult(null);
    }
  };

  const handleCameraScanSuccess = (decodedText) => {
    const rawCode = typeof decodedText === 'string' ? decodedText : '';
    setScanCode(rawCode);
    handleLookup(rawCode);
  };

  const handleExecuteScan = async (scanType) => {
    if (!selectedPass) return;
    setLoading(true);
    setScanResult(null);
    try {
      await onGateScan(selectedPass.id, scanType);
      setScanResult({
        success: true,
        type: scanType,
        message: scanType === 'exit'
          ? `✅ GATE EXIT VERIFIED: ${selectedPass.name} (${selectedPass.id}) has checked out of campus.`
          : `✅ GATE RETURN VERIFIED: ${selectedPass.name} (${selectedPass.id}) has returned and checked in.`
      });
      setSelectedPass(prev => prev ? {
        ...prev,
        status: scanType === 'exit' ? 'checked_out' : 'checked_in',
        checkoutTime: scanType === 'exit' ? new Date().toISOString() : prev.checkoutTime,
        checkinTime: scanType === 'entry' ? new Date().toISOString() : prev.checkinTime
      } : null);
    } catch (err) {
      setScanResult({
        error: true,
        message: err.message || 'Gate verification failed.'
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal-overlay" style={{ zIndex: 10000 }}>
      <div className="modal-content" style={{ maxWidth: 540, padding: 24, border: '1px solid rgba(245, 158, 11, 0.4)' }}>
        {/* Header */}
        <div className="modal-header" style={{ marginBottom: 16 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div style={{ width: 36, height: 36, borderRadius: '50%', background: 'linear-gradient(135deg, #f59e0b, #d97706)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#0b0e14' }}>
              <Scan size={20} />
            </div>
            <div>
              <h3 style={{ fontSize: 18, fontWeight: 800, color: '#ffffff' }}>Official Security Gate Scanner</h3>
              <p style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                Real-Time QR Exit & Return Verification System
              </p>
            </div>
          </div>
          <button className="modal-close" onClick={onClose}><X size={20} /></button>
        </div>

        {/* Real-time Camera QR Scanner */}
        <div style={{ marginBottom: 16 }}>
          <CameraQrScanner
            onScanSuccess={handleCameraScanSuccess}
            scannerId="modal-camera-reader"
          />
        </div>

        {/* Input & Quick Select Bar */}
        <div style={{ marginBottom: 16 }}>
          <label style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-muted)', marginBottom: 6, display: 'block' }}>
            Enter or Scan Outpass QR / Pass ID:
          </label>
          <div style={{ display: 'flex', gap: 8 }}>
            <input
              type="text"
              className="form-control"
              value={scanCode}
              onChange={(e) => {
                setScanCode(e.target.value);
                handleLookup(e.target.value);
              }}
              placeholder="e.g. OP-8126 or PINKPASS:OP-8126"
              style={{ fontWeight: 700, color: '#fbbf24', letterSpacing: 0.5 }}
            />
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => handleLookup(scanCode)}
              style={{ whiteSpace: 'nowrap' }}
            >
              Verify Pass
            </button>
          </div>

          {/* Quick Select of Approved Passes */}
          {approvedPasses.length > 0 && (
            <div style={{ marginTop: 10 }}>
              <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>Approved Passes Ready for Gate: </span>
              <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 4 }}>
                {approvedPasses.map(op => (
                  <button
                    key={op.id}
                    type="button"
                    onClick={() => {
                      setScanCode(op.id);
                      setSelectedPass(op);
                      setScanResult(null);
                    }}
                    style={{
                      background: selectedPass?.id === op.id ? 'var(--gold-gradient)' : 'rgba(255, 255, 255, 0.08)',
                      color: selectedPass?.id === op.id ? '#0b0e14' : '#ffffff',
                      border: '1px solid rgba(245, 158, 11, 0.3)',
                      borderRadius: 6,
                      padding: '3px 8px',
                      fontSize: 11,
                      fontWeight: 700,
                      cursor: 'pointer'
                    }}
                  >
                    {op.id} ({op.name}) - {op.status === 'approved' ? 'Ready for Exit' : op.status === 'checked_out' ? 'Away' : 'Returned'}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Scan Result Feedback Toast */}
        {scanResult && (
          <div style={{
            background: scanResult.error ? 'rgba(239, 68, 68, 0.2)' : 'rgba(16, 185, 129, 0.2)',
            border: `1px solid ${scanResult.error ? '#ef4444' : '#10b981'}`,
            borderRadius: 8,
            padding: '10px 14px',
            marginBottom: 16,
            color: scanResult.error ? '#fca5a5' : '#a7f3d0',
            fontSize: 13,
            display: 'flex',
            alignItems: 'center',
            gap: 8
          }}>
            {scanResult.error ? <AlertCircle size={18} /> : <CheckCircle2 size={18} />}
            <span>{scanResult.message}</span>
          </div>
        )}

        {/* Verified Pass Details Card */}
        {selectedPass && (
          <div style={{
            background: 'rgba(15, 23, 42, 0.7)',
            border: '1px solid rgba(255, 255, 255, 0.1)',
            borderRadius: 10,
            padding: 16,
            marginBottom: 16
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 10 }}>
              <div>
                <h4 style={{ fontSize: 16, fontWeight: 700, color: '#ffffff' }}>{selectedPass.name}</h4>
                <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                  Reg No: <strong style={{ color: '#fbbf24' }}>{selectedPass.regNo}</strong> | {selectedPass.department}
                </div>
                <div style={{ fontSize: 11, color: '#fbbf24', marginTop: 2 }}>
                  🏛️ {selectedPass.collegeName || 'Hindusthan College of Eng & Tech'}
                </div>
              </div>
              <span className={`status-pill ${
                selectedPass.status === 'checked_in' ? 'status-success' :
                selectedPass.status === 'checked_out' ? 'status-info' : 'status-warning'
              }`}>
                {selectedPass.status === 'approved' ? 'APPROVED - AT HOSTEL' :
                 selectedPass.status === 'checked_out' ? 'CHECKED OUT (AWAY)' :
                 selectedPass.status === 'checked_in' ? 'CHECKED IN (COMPLETED)' : selectedPass.status}
              </span>
            </div>

            {/* Stated Purpose / Reason Display */}
            <div style={{ background: 'rgba(255, 255, 255, 0.04)', padding: '8px 10px', borderRadius: 6, fontSize: 12, marginBottom: 8 }}>
              <div style={{ fontSize: 10, color: '#fbbf24', fontWeight: 700, textTransform: 'uppercase' }}>
                <FileText size={10} style={{ display: 'inline', marginRight: 4 }} /> Stated Reason for Leave
              </div>
              <div style={{ color: '#f8fafc', marginTop: 2, fontStyle: 'italic' }}>
                "{selectedPass.reason || 'General Leave'}"
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 8, fontSize: 12, color: 'var(--text-muted)' }}>
              <div><strong>Category:</strong> {selectedPass.type}</div>
              <div><strong>Parent Phone:</strong> +91 {selectedPass.parentPhone}</div>
              <div><strong>Departure:</strong> {formatDate(selectedPass.departureDate)}</div>
              <div><strong>Return:</strong> {formatDate(selectedPass.returnDate)}</div>
              {selectedPass.checkoutTime && (
                <div style={{ color: '#fbbf24' }}><strong>Exit Time:</strong> {formatDate(selectedPass.checkoutTime)}</div>
              )}
              {selectedPass.checkinTime && (
                <div style={{ color: '#34d399' }}><strong>Return Time:</strong> {formatDate(selectedPass.checkinTime)}</div>
              )}
            </div>

            {/* Scanner Execution Action Buttons */}
            <div style={{ display: 'flex', gap: 10, marginTop: 16 }}>
              <button
                type="button"
                className="btn flex-1 btn-lg"
                onClick={() => handleExecuteScan('exit')}
                disabled={loading || selectedPass.status === 'checked_out' || selectedPass.status === 'checked_in'}
                style={{
                  background: selectedPass.status === 'approved' ? 'linear-gradient(135deg, #f59e0b, #d97706)' : 'rgba(245, 158, 11, 0.2)',
                  color: selectedPass.status === 'approved' ? '#0b0e14' : '#fbbf24',
                  fontWeight: 800,
                  border: '1px solid #f59e0b'
                }}
              >
                <LogOut size={18} /> {selectedPass.status === 'checked_out' ? '✓ Already Checked Out' : 'Scan Gate EXIT'}
              </button>

              <button
                type="button"
                className="btn btn-success flex-1 btn-lg"
                onClick={() => handleExecuteScan('entry')}
                disabled={loading || selectedPass.status !== 'checked_out'}
                style={{
                  fontWeight: 800
                }}
              >
                <LogIn size={18} /> {selectedPass.status === 'checked_in' ? '✓ Checked In (Completed)' : 'Scan Gate RETURN'}
              </button>
            </div>
          </div>
        )}

        <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
          <button type="button" className="btn btn-danger" onClick={onClose}>
            Close Scanner
          </button>
        </div>
      </div>
    </div>
  );
}
