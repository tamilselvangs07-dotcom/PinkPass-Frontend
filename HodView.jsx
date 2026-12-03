import React from 'react';
import { Award, CheckCircle2, XCircle, Check, Building, Calendar } from 'lucide-react';

export default function HodView({ outpasses, onApprove, onOpenReject, formatDate }) {
  const pendingRequests = outpasses.filter(op => op.status?.toLowerCase() === 'hod_pending');

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h2 style={{ fontSize: 22, fontWeight: 700 }}>Head of Department Authorization</h2>
          <p style={{ fontSize: 13, color: 'var(--text-muted)' }}>
            Review student department, year of study, and leave duration for executive authorization
          </p>
        </div>
        <span className="badge badge-beta">{pendingRequests.length} Awaiting Authorization</span>
      </div>

      {pendingRequests.length === 0 ? (
        <div className="card" style={{ textAlign: 'center', padding: '50px 20px' }}>
          <CheckCircle2 size={44} style={{ color: 'var(--success)', marginBottom: 12 }} />
          <h3 style={{ fontSize: 18, marginBottom: 4 }}>No Pending Department Approvals</h3>
          <p style={{ fontSize: 13, color: 'var(--text-muted)' }}>
            All department students have been reviewed and authorized.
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
                    <p style={{ fontSize: 12, color: 'var(--secondary)', fontWeight: 600 }}>
                      {op.department} {op.yearOfStudy ? `• ${op.yearOfStudy}` : ''}
                    </p>
                    <p style={{ fontSize: 11, color: 'var(--text-dark)' }}>{op.regNo}</p>
                  </div>
                </div>
                <span className="badge badge-live">
                  <Check size={12} style={{ display: 'inline', verticalAlign: 'middle' }} /> Advisor Verified
                </span>
              </div>

              {/* Department & Dates (Audio Requirement) */}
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

              <div style={{ display: 'flex', gap: 10, marginTop: 'auto' }}>
                <button
                  className="btn btn-danger flex-1"
                  onClick={() => onOpenReject(op.id, 'HOD')}
                >
                  <XCircle size={16} /> Reject
                </button>
                <button
                  className="btn btn-success flex-1"
                  onClick={() => onApprove(op.id, 'hod')}
                >
                  <CheckCircle2 size={16} /> Accept & Authorize
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
