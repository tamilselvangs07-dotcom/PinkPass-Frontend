import React, { useState } from 'react';
import { Users, CheckCircle2, XCircle, Clock, Phone, ShieldCheck, KeyRound } from 'lucide-react';
import OtpModal from './OtpModal';

export default function ParentView({ outpasses, onApprove, onReject, formatDate }) {
  const [otpModalOutpass, setOtpModalOutpass] = useState(null);

  const pendingRequests = outpasses.filter(op => 
    op.status?.toLowerCase() === 'parent_pending'
  );

  const pastRequests = outpasses.filter(op => 
    op.status?.toLowerCase() !== 'parent_pending'
  );

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h2 style={{ fontSize: 22, fontWeight: 700 }}>Parent Verification Portal</h2>
          <p style={{ fontSize: 13, color: 'var(--text-muted)' }}>
            Review your child's hostel leave request and grant parental permission
          </p>
        </div>
        <span className="badge badge-beta">{pendingRequests.length} Awaiting Approval</span>
      </div>

      {/* Section 1: Pending Verification */}
      {pendingRequests.length === 0 ? (
        <div className="card" style={{ textAlign: 'center', padding: '40px 20px' }}>
          <CheckCircle2 size={44} style={{ color: 'var(--success)', marginBottom: 12 }} />
          <h3 style={{ fontSize: 18, marginBottom: 4 }}>No Pending Requests</h3>
          <p style={{ fontSize: 13, color: 'var(--text-muted)' }}>
            All outpass applications from your child have been reviewed and approved.
          </p>
        </div>
      ) : (
        <div className="portal-cards-grid">
          {pendingRequests.map((op) => (
            <div key={op.id} className="card" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
                  <div className="avatar" style={{ width: 44, height: 44, fontSize: 18 }}>
                    {op.name.charAt(0)}
                  </div>
                  <div>
                    <h4 style={{ fontSize: 16, fontWeight: 700 }}>{op.name}</h4>
                    <p style={{ fontSize: 12, color: 'var(--text-muted)' }}>{op.regNo} | {op.department}</p>
                  </div>
                </div>
                <span className="status-pill status-pending">Awaiting Parent Approval</span>
              </div>

              <div style={{ background: 'rgba(15, 23, 42, 0.5)', padding: 12, borderRadius: 8, fontSize: 13, display: 'flex', flexDirection: 'column', gap: 6 }}>
                <div><strong>Pass ID:</strong> <span style={{ color: 'var(--primary)' }}>{op.id}</span></div>
                <div><strong>Category:</strong> {op.type}</div>
                <div><strong>From Date:</strong> {formatDate(op.departureDate)}</div>
                <div><strong>To Date:</strong> {formatDate(op.returnDate)}</div>
                {op.collegeName && <div><strong>College:</strong> {op.collegeName}</div>}
              </div>

              <div style={{ fontSize: 13, color: '#e2e8f0', background: 'rgba(255, 255, 255, 0.03)', padding: 10, borderRadius: 8 }}>
                <strong>Reason for Leave:</strong> {op.reason}
              </div>

              <div style={{ display: 'flex', gap: 10, marginTop: 'auto' }}>
                <button
                  className="btn btn-danger flex-1"
                  onClick={() => onReject(op.id)}
                >
                  <XCircle size={16} /> Deny Leave
                </button>
                <button
                  className="btn btn-success flex-1"
                  onClick={() => setOtpModalOutpass(op)}
                  style={{ boxShadow: '0 4px 14px var(--success-glow)' }}
                >
                  <ShieldCheck size={16} /> Verify OTP & Approve
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Section 2: Past Outpass Records */}
      {pastRequests.length > 0 && (
        <div style={{ marginTop: 10 }}>
          <h3 style={{ fontSize: 18, fontWeight: 700, marginBottom: 14 }}>
            Past Leave Records for Your Child ({pastRequests.length})
          </h3>
          <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
            <div className="table-responsive">
              <table className="table">
                <thead>
                  <tr>
                    <th>Pass ID</th>
                    <th>Category & Purpose</th>
                    <th>Valid Period</th>
                    <th>Current Status</th>
                  </tr>
                </thead>
                <tbody>
                  {pastRequests.map((op) => {
                    const st = op.status?.toLowerCase();
                    return (
                      <tr key={op.id}>
                        <td>
                          <span style={{ fontWeight: 700, color: 'var(--primary)' }}>{op.id}</span>
                        </td>
                        <td>
                          <div style={{ fontWeight: 600 }}>{op.type}</div>
                          <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{op.reason}</div>
                        </td>
                        <td>
                          <div style={{ fontSize: 12 }}>{formatDate(op.departureDate)}</div>
                          <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>to {formatDate(op.returnDate)}</div>
                        </td>
                        <td>
                          <span className={`status-pill ${
                            st === 'checked_in' ? 'status-success' :
                            st === 'rejected' ? 'status-danger' :
                            st === 'approved' ? 'status-success' :
                            st === 'checked_out' ? 'status-info' : 'status-pending'
                          }`}>
                            {op.status?.replace(/_/g, ' ').toUpperCase()}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Parent OTP Verification Modal */}
      <OtpModal
        isOpen={!!otpModalOutpass}
        onClose={() => setOtpModalOutpass(null)}
        outpass={otpModalOutpass}
        onVerifySuccess={async (outpassId, enteredOtp) => {
          await onApprove(outpassId, 'parent', enteredOtp);
          setOtpModalOutpass(null);
        }}
      />
    </div>
  );
}
