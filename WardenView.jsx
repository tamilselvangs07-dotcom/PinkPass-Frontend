import React, { useState } from 'react';
import { ShieldAlert, CheckCircle2, XCircle, QrCode, LogOut, LogIn, Activity, PhoneCall, Video, Clock, Building, Camera, User, FileText, AlertTriangle } from 'lucide-react';
import CameraQrScanner from './CameraQrScanner';

export default function WardenView({
  outpasses,
  gateLogs,
  onApprove,
  onOpenReject,
  onGateScan,
  onOpenScanner,
  formatDate
}) {
  const pendingRequests = outpasses.filter(op => op.status?.toLowerCase() === 'warden_pending');
  const scannableOutpasses = outpasses.filter(op => {
    const s = op.status?.toLowerCase();
    return s === 'approved' || s === 'checked_out';
  });

  const [selectedScanId, setSelectedScanId] = useState('');
  const [scanFeedback, setScanFeedback] = useState(null);

  const matchedSelectedPass = outpasses.find(op => op.id === selectedScanId);

  const handleCameraScan = (decodedText) => {
    const raw = typeof decodedText === 'string' ? decodedText.trim() : '';
    const cleanId = raw.replace(/^PINKPASS:/i, '').trim();
    const matched = outpasses.find(op => op.id.toLowerCase() === cleanId.toLowerCase());
    
    if (matched) {
      setSelectedScanId(matched.id);
      setScanFeedback({
        type: 'detected',
        title: `QR VERIFIED: ${matched.name}`,
        student: `${matched.id} • ${matched.department} (${matched.status === 'approved' ? 'Ready for Exit' : 'Ready for Return'})`
      });
    } else {
      setScanFeedback({
        type: 'error',
        title: 'UNRECOGNIZED QR CODE',
        student: `No approved outpass found matching "${cleanId}".`
      });
    }
  };

  const handleScan = async (scanType) => {
    if (!selectedScanId) {
      alert('Please select an approved student outpass from the list to scan.');
      return;
    }

    try {
      const log = await onGateScan(selectedScanId, scanType);
      const matched = outpasses.find(op => op.id === selectedScanId);
      setScanFeedback({
        type: scanType,
        title: scanType === 'exit' ? 'EXIT CHECKED OUT' : 'ENTRY RETURN COMPLETE',
        student: matched ? `${matched.id} - ${matched.name}` : selectedScanId
      });

      setTimeout(() => setScanFeedback(null), 4000);
    } catch (err) {
      alert(err.message || 'Scan verification failed');
    }
  };

  return (
    <div className="warden-layout-grid">
      {/* Left Column: Warden Clearance Queue */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <h2 style={{ fontSize: 20, fontWeight: 700 }}>Hostel Warden Clearance Desk</h2>
            <p style={{ fontSize: 13, color: 'var(--text-muted)' }}>
              Verify student departure times, confirm parent contact, and generate digital QR outpasses
            </p>
          </div>
          <span className="badge badge-beta">{pendingRequests.length} Ready for Clearance</span>
        </div>

        {pendingRequests.length === 0 ? (
          <div className="card" style={{ textAlign: 'center', padding: '40px 20px' }}>
            <CheckCircle2 size={40} style={{ color: 'var(--success)', marginBottom: 10 }} />
            <h3 style={{ fontSize: 16 }}>All Clear</h3>
            <p style={{ fontSize: 12, color: 'var(--text-muted)' }}>
              No pending outpasses currently awaiting warden approval.
            </p>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            {pendingRequests.map((op) => (
              <div key={op.id} className="card" style={{ padding: 18, display: 'flex', flexDirection: 'column', gap: 12 }}>
                {/* Header */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
                    <div className="avatar" style={{ width: 42, height: 42, fontSize: 16 }}>
                      {op.name.charAt(0)}
                    </div>
                    <div>
                      <h4 style={{ fontSize: 16, fontWeight: 700 }}>{op.name}</h4>
                      <p style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                        {op.regNo} | {op.department} ({op.yearOfStudy || '2nd Year'})
                      </p>
                    </div>
                  </div>
                  <span className="badge badge-live">✓ HOD Approved</span>
                </div>

                {/* Confirmed Departure Time Highlight (Audio Requirement) */}
                <div style={{ background: 'linear-gradient(90deg, rgba(245, 158, 11, 0.15), rgba(245, 158, 11, 0.05))', border: '1px solid rgba(245, 158, 11, 0.35)', borderRadius: 8, padding: '10px 14px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <div>
                    <div style={{ fontSize: 11, color: '#fde68a', textTransform: 'uppercase', fontWeight: 600 }}>
                      Student Departure Time
                    </div>
                    <div style={{ fontSize: 16, fontWeight: 800, color: '#fbbf24', marginTop: 2 }}>
                      <Clock size={16} style={{ display: 'inline', verticalAlign: 'middle', marginRight: 4 }} />
                      {op.confirmedDepartureTime || '6:00 PM'}
                    </div>
                  </div>
                  <div style={{ textAlign: 'right', fontSize: 12, color: 'var(--text-muted)' }}>
                    <div><strong>Leaving:</strong> {formatDate(op.departureDate)}</div>
                    <div><strong>Return:</strong> {formatDate(op.returnDate)}</div>
                  </div>
                </div>

                <div style={{ fontSize: 12, color: 'var(--text-muted)', background: 'rgba(15, 23, 42, 0.5)', padding: 10, borderRadius: 6 }}>
                  <div><strong>Reason:</strong> {op.reason}</div>
                  <div style={{ marginTop: 4, display: 'flex', alignItems: 'center', gap: 6, color: '#38bdf8' }}>
                    <PhoneCall size={12} /> Parent Contact: +91 {op.parentPhone}
                  </div>
                </div>

                {/* Warden Actions */}
                <div style={{ display: 'flex', gap: 10 }}>
                  <button className="btn btn-danger btn-sm flex-1" onClick={() => onOpenReject(op.id, 'Warden')}>
                    <XCircle size={14} /> Reject
                  </button>
                  <button className="btn btn-success btn-sm flex-1" onClick={() => onApprove(op.id, 'warden')}>
                    <QrCode size={14} /> Approve & Generate QR Outpass
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Right Column: Gate Scanner Simulator & Activity Log */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <h2 style={{ fontSize: 20, fontWeight: 700 }}>Security Gate Scanner</h2>
            <p style={{ fontSize: 13, color: 'var(--text-muted)' }}>
              Real-time Warden QR verification for student Exit (Checkout) & Return (Check-in)
            </p>
          </div>
          {onOpenScanner && (
            <button
              className="btn btn-sm"
              onClick={() => onOpenScanner('')}
              style={{
                background: 'linear-gradient(135deg, rgba(245, 158, 11, 0.25), rgba(217, 119, 6, 0.25))',
                border: '1px solid #fbbf24',
                color: '#fbbf24',
                fontWeight: 700,
                display: 'inline-flex',
                alignItems: 'center',
                gap: 6
              }}
              title="Open full interactive gate scanner"
            >
              <QrCode size={14} /> Open Scanner Modal
            </button>
          )}
        </div>

        <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          {/* Real-Time Warden Camera QR Scanner */}
          <CameraQrScanner
            onScanSuccess={handleCameraScan}
            scannerId="warden-live-camera"
          />

          {/* Quick Manual Select Fallback */}
          <div style={{ borderTop: '1px solid rgba(255,255,255,0.06)', paddingTop: 10 }}>
            <label style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 4, display: 'block', textTransform: 'uppercase', letterSpacing: 0.5, fontWeight: 600 }}>
              Or Select Outpass Manually:
            </label>
            <select
              className="form-control"
              value={selectedScanId}
              onChange={(e) => {
                setSelectedScanId(e.target.value);
                setScanFeedback(null);
              }}
            >
              <option value="">-- Choose Approved Outpass --</option>
              {scannableOutpasses.map((op) => (
                <option key={op.id} value={op.id}>
                  {op.id} - {op.name} ({op.status?.toLowerCase() === 'approved' ? 'Ready for Exit Check' : 'Away - Ready for Return'})
                </option>
              ))}
            </select>
          </div>

          {/* Scanned/Selected Student Verification Details */}
          {matchedSelectedPass && (
            <div style={{
              background: 'rgba(15, 23, 42, 0.75)',
              border: '1px solid rgba(245, 158, 11, 0.4)',
              borderRadius: 8,
              padding: 12
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                <div>
                  <h4 style={{ fontSize: 15, fontWeight: 700, color: '#ffffff' }}>{matchedSelectedPass.name}</h4>
                  <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>
                    Reg No: <strong style={{ color: '#fbbf24' }}>{matchedSelectedPass.regNo}</strong> • {matchedSelectedPass.department}
                  </div>
                </div>
                <span className={`status-pill ${
                  matchedSelectedPass.status === 'checked_in' ? 'status-success' :
                  matchedSelectedPass.status === 'checked_out' ? 'status-info' : 'status-warning'
                }`}>
                  {matchedSelectedPass.status === 'approved' ? 'READY FOR EXIT' :
                   matchedSelectedPass.status === 'checked_out' ? 'AWAY (READY FOR RETURN)' :
                   matchedSelectedPass.status === 'checked_in' ? 'CHECKED IN' : matchedSelectedPass.status}
                </span>
              </div>

              <div style={{ fontSize: 11, color: '#e2e8f0', background: 'rgba(255,255,255,0.03)', padding: 8, borderRadius: 6, marginBottom: 10 }}>
                <div><strong>Reason:</strong> {matchedSelectedPass.reason}</div>
                <div style={{ marginTop: 2, color: 'var(--text-muted)' }}>
                  <strong>Leaving:</strong> {formatDate(matchedSelectedPass.departureDate)} • <strong>Return:</strong> {formatDate(matchedSelectedPass.returnDate)}
                </div>
              </div>

              {/* Action Buttons */}
              <div style={{ display: 'flex', gap: 10 }}>
                <button
                  type="button"
                  className="btn flex-1"
                  style={{
                    background: matchedSelectedPass.status === 'approved' ? 'linear-gradient(135deg, #f59e0b, #d97706)' : 'rgba(245, 158, 11, 0.15)',
                    color: matchedSelectedPass.status === 'approved' ? '#0b0e14' : '#fbbf24',
                    border: '1px solid #f59e0b',
                    fontWeight: 700
                  }}
                  disabled={matchedSelectedPass.status === 'checked_out' || matchedSelectedPass.status === 'checked_in'}
                  onClick={() => handleScan('exit')}
                >
                  <LogOut size={15} /> {matchedSelectedPass.status === 'checked_out' ? 'Already Checked Out' : 'Scan Exit (Check-out)'}
                </button>
                <button
                  type="button"
                  className="btn btn-success flex-1"
                  style={{ fontWeight: 700 }}
                  disabled={matchedSelectedPass.status !== 'checked_out'}
                  onClick={() => handleScan('entry')}
                >
                  <LogIn size={15} /> {matchedSelectedPass.status === 'checked_in' ? 'Checked In' : 'Scan Return (Check-in)'}
                </button>
              </div>
            </div>
          )}

          {/* Feedback banner if triggered */}
          {scanFeedback && (
            <div style={{
              background: scanFeedback.type === 'error' ? 'rgba(239, 68, 68, 0.15)' : 'rgba(16, 185, 129, 0.15)',
              border: `1px solid ${scanFeedback.type === 'error' ? '#ef4444' : '#10b981'}`,
              borderRadius: 8,
              padding: '10px 12px',
              fontSize: 12,
              color: scanFeedback.type === 'error' ? '#fca5a5' : '#a7f3d0',
              textAlign: 'center'
            }}>
              <strong>{scanFeedback.title}</strong>
              <div style={{ marginTop: 2, color: '#e2e8f0' }}>{scanFeedback.student}</div>
            </div>
          )}
        </div>

        {/* Real-time Gate Activity Audit */}
        <div className="card">
          <h3 style={{ fontSize: 16, fontWeight: 700, display: 'flex', alignItems: 'center', gap: 8 }}>
            <Activity size={16} style={{ color: 'var(--secondary)' }} /> Gate Activity Audit Log
          </h3>

          <ul className="logs-feed">
            {gateLogs.length === 0 ? (
              <li style={{ color: 'var(--text-dark)', fontSize: 12, padding: 10, textAlign: 'center' }}>
                No gate scan events recorded yet.
              </li>
            ) : (
              gateLogs.map((log) => (
                <li key={log.id} className={`log-item ${log.scanType?.toLowerCase() === 'exit' ? 'exit' : 'entry'}`}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11, color: 'var(--text-muted)' }}>
                    <span>{log.scanType} SCAN</span>
                    <span>{log.loggedAt ? formatDate(log.loggedAt) : 'Just now'}</span>
                  </div>
                  <div style={{ marginTop: 2, fontWeight: 500, color: '#f3f4f6' }}>
                    {log.message}
                  </div>
                </li>
              ))
            )}
          </ul>
        </div>
      </div>
    </div>
  );
}
