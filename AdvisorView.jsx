import React, { useState } from 'react';
import { School, CheckCircle2, XCircle, PhoneCall, Copy, Check, Calendar, Building } from 'lucide-react';

export default function AdvisorView({ outpasses, onApprove, onOpenReject, formatDate }) {
  const pendingRequests = outpasses.filter(op => 
    op.status?.toLowerCase() === 'advisor_pending'
  );
  const [copiedId, setCopiedId] = useState(null);

  const handleCopyPhone = (id, phone) => {
    navigator.clipboard.writeText(phone);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2500);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h2 style={{ fontSize: 22, fontWeight: 700 }}>Class Advisor Review Desk</h2>
          <p style={{ fontSize: 13, color: 'var(--text-muted)' }}>
            Review your assigned class students, call their parents directly to verify, and forward to HOD
          </p>
        </div>
        <span className="badge badge-beta">{pendingRequests.length} Pending Review</span>
      </div>

      {pendingRequests.length === 0 ? (
        <div className="card" style={{ textAlign: 'center', padding: '50px 20px' }}>
          <CheckCircle2 size={44} style={{ color: 'var(--success)', marginBottom: 12 }} />
          <h3 style={{ fontSize: 18, marginBottom: 4 }}>No Pending Advisor Reviews</h3>
          <p style={{ fontSize: 13, color: 'var(--text-muted)' }}>
            All assigned class student requests have been verified and processed.
          </p>
        </div>
      ) : (
        <div className="portal-cards-grid">
          {pendingRequests.map((op) => (
            <div key={op.id} className="card" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              {/* Header */}
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
                  <div className="avatar" style={{ width: 46, height: 46, fontSize: 18 }}>
                    {op.name.charAt(0)}
                  </div>
                  <div>
                    <h4 style={{ fontSize: 17, fontWeight: 700 }}>{op.name}</h4>
                    <p style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                      {op.regNo} | {op.department} {op.yearOfStudy ? `(${op.yearOfStudy})` : ''}
                    </p>
                  </div>
                </div>
                <span className="badge badge-live">✓ Parent Approved</span>
              </div>

              {/* Leave Timing & College */}
              <div style={{ background: 'rgba(15, 23, 42, 0.55)', padding: 12, borderRadius: 8, fontSize: 13, display: 'flex', flexDirection: 'column', gap: 6 }}>
                <div><strong>Category:</strong> {op.type}</div>
                <div><strong>From:</strong> {formatDate(op.departureDate)}</div>
                <div><strong>To:</strong> {formatDate(op.returnDate)}</div>
                {op.collegeName && (
                  <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                    <Building size={12} style={{ display: 'inline', verticalAlign: 'middle', marginRight: 4 }} />
                    {op.collegeName}
                  </div>
                )}
              </div>

              {/* Purpose */}
              <div style={{ fontSize: 13, color: '#e2e8f0', background: 'rgba(255, 255, 255, 0.03)', padding: 10, borderRadius: 8 }}>
                <strong>Reason:</strong> {op.reason}
              </div>

              {/* Direct Parent Call Option (Audio Requirement) */}
              <div style={{ background: 'rgba(6, 182, 212, 0.1)', border: '1px solid rgba(6, 182, 212, 0.3)', borderRadius: 10, padding: '12px 14px' }}>
                <div style={{ fontSize: 11, color: '#67e8f9', fontWeight: 600, textTransform: 'uppercase', marginBottom: 6 }}>
                  Parent Verification Contact
                </div>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10 }}>
                  <span style={{ fontSize: 15, fontWeight: 700, color: '#ffffff' }}>
                    +91 {op.parentPhone}
                  </span>
                  <div style={{ display: 'flex', gap: 6 }}>
                    <button
                      type="button"
                      className="btn btn-sm"
                      style={{ background: 'rgba(255, 255, 255, 0.08)', color: '#ffffff', padding: '6px 10px' }}
                      onClick={() => handleCopyPhone(op.id, op.parentPhone)}
                      title="Copy Number"
                    >
                      {copiedId === op.id ? <Check size={14} color="#34d399" /> : <Copy size={14} />}
                    </button>
                    <a
                      href={`tel:+91${op.parentPhone}`}
                      className="btn btn-sm btn-success"
                      style={{ textDecoration: 'none', padding: '6px 14px', fontWeight: 600 }}
                    >
                      <PhoneCall size={14} /> Call Parent
                    </a>
                  </div>
                </div>
                <div style={{ fontSize: 11, color: 'var(--text-dark)', marginTop: 6 }}>
                  💡 Call parent to confirm verbal approval before accepting.
                </div>
              </div>

              {/* Action Buttons */}
              <div style={{ display: 'flex', gap: 10, marginTop: 'auto' }}>
                <button
                  className="btn btn-danger flex-1"
                  onClick={() => onOpenReject(op.id, 'Advisor')}
                >
                  <XCircle size={16} /> Reject
                </button>
                <button
                  className="btn btn-success flex-1"
                  onClick={() => onApprove(op.id, 'advisor')}
                >
                  <CheckCircle2 size={16} /> Accept & Forward to HOD
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
