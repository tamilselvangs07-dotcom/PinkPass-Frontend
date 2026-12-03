import React, { useState } from 'react';
import { Send, CheckCircle, Clock, XCircle, QrCode, AlertCircle, Trash2, Calendar, FileText, Building, Check, Sparkles, Layers, Users, Edit2, Save, X, Phone, Scan, LogOut, LogIn } from 'lucide-react';

export default function StudentView({
  student,
  outpasses,
  onOpenApply,
  onCancelOutpass,
  onSubmitDepartureTime,
  onUpdateCollegeName,
  onUpdateProfile,
  formatDate
}) {
  const studentOutpasses = outpasses.filter(op => op.regNo === student.regNo);
  const totalCount = studentOutpasses.length;
  const approvedCount = studentOutpasses.filter(op => op.status?.toLowerCase() === 'checked_in').length;
  const pendingCount = studentOutpasses.filter(op => !['checked_in', 'rejected'].includes(op.status?.toLowerCase())).length;

  const activeRequests = studentOutpasses.filter(op => !['checked_in', 'rejected'].includes(op.status?.toLowerCase()));
  const [selectedActiveId, setSelectedActiveId] = useState(null);

  const activeRequest = (selectedActiveId && studentOutpasses.find(op => op.id === selectedActiveId))
    || activeRequests[0]
    || studentOutpasses[0]
    || null;

  // Exact 5-stage pipeline requested by user: Student -> Parent -> Advisor -> HOD -> Warden
  const steps = [
    { key: 'parent', label: '1. Parent' },
    { key: 'advisor', label: '2. Advisor' },
    { key: 'hod', label: '3. HOD' },
    { key: 'departure_time', label: '4. Departure Time' },
    { key: 'warden', label: '5. Warden QR' }
  ];

  const statusIndexMap = {
    parent_pending: 0,
    advisor_pending: 1,
    hod_pending: 2,
    departure_time_pending: 3,
    warden_pending: 4,
    approved: 5,
    checked_out: 5,
    checked_in: 5
  };

  const currentStepIndex = activeRequest ? (statusIndexMap[activeRequest.status] ?? 0) : 0;

  // Departure time state
  const [departureTimeInput, setDepartureTimeInput] = useState('6:00 PM');
  const [submittingTime, setSubmittingTime] = useState(false);

  // College name editing state
  const [isEditingCollege, setIsEditingCollege] = useState(false);
  const [collegeInput, setCollegeInput] = useState(student.collegeName || 'Hindusthan College of Eng & Tech');
  const [savingCollege, setSavingCollege] = useState(false);

  // Full profile editing state
  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [profileForm, setProfileForm] = useState({
    parentPhone: student.parentPhone || '',
    phone: student.phone || '',
    department: student.department || '',
    collegeName: student.collegeName || 'Hindusthan College of Eng & Tech'
  });
  const [savingProfile, setSavingProfile] = useState(false);

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setSavingProfile(true);
    try {
      if (onUpdateProfile) {
        await onUpdateProfile(profileForm);
      }
      setIsEditingProfile(false);
    } finally {
      setSavingProfile(false);
    }
  };

  const handleSaveCollege = async () => {
    if (!collegeInput.trim()) return;
    setSavingCollege(true);
    try {
      if (onUpdateCollegeName) {
        await onUpdateCollegeName(collegeInput.trim());
      }
      setIsEditingCollege(false);
    } finally {
      setSavingCollege(false);
    }
  };

  const handleTimeSubmit = async (e) => {
    e.preventDefault();
    if (!departureTimeInput.trim() || !activeRequest) return;
    setSubmittingTime(true);
    try {
      await onSubmitDepartureTime(activeRequest.id, departureTimeInput.trim());
    } finally {
      setSubmittingTime(false);
    }
  };

  return (
    <div className="dashboard-grid">
      {/* Student Profile Card */}
      <div className="card profile-card">
        <div className="profile-info">
          <div className="avatar" style={{ background: 'linear-gradient(135deg, #fbbf24, #d97706)', color: '#0b0e14', fontWeight: 800, boxShadow: '0 4px 16px rgba(245, 158, 11, 0.4)' }}>
            {student.name.charAt(0)}
          </div>
          <div>
            <h2>{student.name}</h2>
            <p className="subtitle">{student.regNo} | {student.department}</p>
            
            {/* Dynamic College Name Badge & Inline Editor */}
            <div style={{ marginTop: 6 }}>
              {isEditingCollege ? (
                <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginTop: 4 }}>
                  <input
                    type="text"
                    value={collegeInput}
                    onChange={(e) => setCollegeInput(e.target.value)}
                    style={{
                      background: 'rgba(10, 13, 20, 0.9)',
                      border: '1px solid #fbbf24',
                      borderRadius: 6,
                      padding: '4px 8px',
                      color: '#ffffff',
                      fontSize: 12,
                      width: 220
                    }}
                    placeholder="Enter College Name"
                    autoFocus
                  />
                  <button
                    onClick={handleSaveCollege}
                    disabled={savingCollege}
                    style={{
                      background: 'var(--gold-gradient)',
                      border: 'none',
                      borderRadius: 6,
                      padding: '4px 8px',
                      color: '#0b0e14',
                      fontSize: 11,
                      fontWeight: 700,
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      gap: 4
                    }}
                  >
                    <Save size={12} /> {savingCollege ? 'Saving...' : 'Save'}
                  </button>
                  <button
                    onClick={() => { setIsEditingCollege(false); setCollegeInput(student.collegeName); }}
                    style={{
                      background: 'rgba(255, 255, 255, 0.1)',
                      border: 'none',
                      borderRadius: 6,
                      padding: '4px 6px',
                      color: 'var(--text-muted)',
                      cursor: 'pointer'
                    }}
                  >
                    <X size={12} />
                  </button>
                </div>
              ) : (
                <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6, background: 'rgba(245, 158, 11, 0.12)', border: '1px solid rgba(245, 158, 11, 0.3)', padding: '4px 10px', borderRadius: 8, marginTop: 4 }}>
                  <Building size={13} style={{ color: '#fbbf24' }} />
                  <span style={{ fontSize: 12, fontWeight: 700, color: '#fef08a' }}>
                    {student.collegeName || 'Hindusthan College of Eng & Tech'}
                  </span>
                  <button
                    onClick={() => { setCollegeInput(student.collegeName || 'Hindusthan College of Eng & Tech'); setIsEditingCollege(true); }}
                    style={{
                      background: 'rgba(251, 191, 36, 0.15)',
                      border: '1px solid rgba(251, 191, 36, 0.3)',
                      borderRadius: 4,
                      padding: '2px 5px',
                      cursor: 'pointer',
                      color: '#fbbf24',
                      fontSize: 10,
                      fontWeight: 600,
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: 3,
                      marginLeft: 4
                    }}
                    title="Change College Name"
                  >
                    <Edit2 size={10} /> Edit
                  </button>
                </div>
              )}
            </div>

            {/* Parent & Contact Details Card */}
            <div style={{ marginTop: 10, display: 'flex', flexDirection: 'column', gap: 6, background: 'rgba(255, 255, 255, 0.03)', padding: '8px 10px', borderRadius: 8, border: '1px solid rgba(255, 255, 255, 0.08)' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12 }}>
                  <Users size={12} style={{ color: '#38bdf8' }} />
                  <span style={{ color: 'var(--text-muted)' }}>Parent:</span>
                  <strong style={{ color: student.parentPhone ? '#38bdf8' : '#f87171' }}>
                    {student.parentPhone ? `+91 ${student.parentPhone}` : 'Not registered'}
                  </strong>
                </div>
                <button
                  onClick={() => {
                    setProfileForm({
                      parentPhone: student.parentPhone || '',
                      phone: student.phone || '',
                      department: student.department || '',
                      collegeName: student.collegeName || 'Hindusthan College of Eng & Tech'
                    });
                    setIsEditingProfile(true);
                  }}
                  style={{
                    background: 'rgba(56, 189, 248, 0.15)',
                    border: '1px solid rgba(56, 189, 248, 0.35)',
                    borderRadius: 4,
                    padding: '2px 6px',
                    color: '#38bdf8',
                    fontSize: 10,
                    fontWeight: 600,
                    cursor: 'pointer',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 3
                  }}
                  title="Update Parent Phone Number & Profile"
                >
                  <Edit2 size={10} /> Edit Parent No
                </button>
              </div>
              {student.phone && (
                <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 11, color: 'var(--text-muted)' }}>
                  <Phone size={11} style={{ color: '#94a3b8' }} />
                  <span>Student: +91 {student.phone}</span>
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="quick-stats">
          <div className="stat-box">
            <span className="stat-val">{totalCount}</span>
            <span className="stat-lbl">Total Passes</span>
          </div>
          <div className="stat-box">
            <span className="stat-val" style={{ color: 'var(--success)' }}>{approvedCount}</span>
            <span className="stat-lbl">Completed</span>
          </div>
          <div className="stat-box">
            <span className="stat-val" style={{ color: 'var(--warning)' }}>{pendingCount}</span>
            <span className="stat-lbl">Active/Pending</span>
          </div>
        </div>

        <button
          className="btn btn-primary btn-block btn-lg"
          onClick={onOpenApply}
          style={{ boxShadow: '0 4px 14px var(--primary-glow)' }}
        >
          <Send size={18} /> Apply New Outpass
        </button>
        <div style={{ textAlign: 'center', fontSize: 11, color: 'var(--text-muted)' }}>
          ✓ Flow: Student ➔ Parent ➔ Advisor ➔ HOD ➔ Warden
        </div>
      </div>

      {/* Main Content Area */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
        {/* Active Tracker Card */}
        <div className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <h3 style={{ fontSize: 18, fontWeight: 700 }}>Outpass Live Status</h3>
              {activeRequests.length > 1 && (
                <span className="badge badge-beta" style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                  <Layers size={12} /> {activeRequests.length} Active Outpasses
                </span>
              )}
            </div>
            {activeRequest && (
              <span className={`status-pill ${
                activeRequest.status === 'approved' ? 'status-success' :
                activeRequest.status === 'checked_out' ? 'status-info' : 'status-pending'
              }`}>
                {activeRequest.status.replace(/_/g, ' ').toUpperCase()}
              </span>
            )}
          </div>

          {/* Multiple Active Outpass Selector Tabs */}
          {activeRequests.length > 1 && (
            <div className="outpass-tabs-bar">
              {activeRequests.map((op) => (
                <button
                  key={op.id}
                  type="button"
                  className={`btn btn-sm ${activeRequest?.id === op.id ? 'btn-primary' : ''}`}
                  style={{
                    background: activeRequest?.id === op.id ? 'var(--primary)' : 'rgba(255, 255, 255, 0.05)',
                    border: activeRequest?.id === op.id ? '1px solid var(--primary)' : '1px solid var(--border-color)',
                    color: '#ffffff',
                    fontWeight: 600,
                    whiteSpace: 'nowrap'
                  }}
                  onClick={() => setSelectedActiveId(op.id)}
                >
                  {op.id} ({op.type}) • <span style={{ opacity: 0.85, fontSize: 11 }}>{op.status.replace(/_/g, ' ')}</span>
                </button>
              ))}
            </div>
          )}

          {!activeRequest ? (
            <div style={{ textAlign: 'center', padding: '36px 20px', color: 'var(--text-muted)' }}>
              <Clock size={40} style={{ opacity: 0.3, marginBottom: 10 }} />
              <p style={{ fontSize: 15, fontWeight: 500 }}>No active outpass request.</p>
              <p style={{ fontSize: 13, color: 'var(--text-dark)' }}>Click "Apply New Outpass" on the left to submit a leave letter.</p>
            </div>
          ) : (
            <div>
              {/* Stated Purpose & Reason for Leave Card */}
              {activeRequest.reason && (
                <div style={{
                  background: 'linear-gradient(135deg, rgba(236, 72, 153, 0.12), rgba(99, 102, 241, 0.12))',
                  border: '1px solid rgba(236, 72, 153, 0.3)',
                  borderRadius: 12,
                  padding: '14px 18px',
                  marginBottom: 16
                }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 10 }}>
                    <div style={{ display: 'flex', alignItems: 'flex-start', gap: 12 }}>
                      <div style={{
                        background: 'rgba(236, 72, 153, 0.2)',
                        borderRadius: 8,
                        padding: 8,
                        color: 'var(--primary)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center'
                      }}>
                        <FileText size={20} />
                      </div>
                      <div>
                        <div style={{ fontSize: 11, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', color: 'var(--primary)' }}>
                          Stated Reason / Purpose of Leave
                        </div>
                        <div style={{ fontSize: 15, fontWeight: 700, color: '#ffffff', marginTop: 3, lineHeight: 1.4 }}>
                          "{activeRequest.reason}"
                        </div>
                      </div>
                    </div>
                    <span className="badge badge-beta" style={{ textTransform: 'uppercase', fontSize: 11 }}>
                      {activeRequest.type || 'Standard Pass'}
                    </span>
                  </div>
                </div>
              )}

              {/* Rich Summary Details Grid */}
              <div className="summary-details-grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: 14 }}>
                <div>
                  <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>Outpass ID</span>
                  <div style={{ fontWeight: 800, color: 'var(--primary)', fontSize: 15 }}>{activeRequest.id}</div>
                </div>
                <div>
                  <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>Category</span>
                  <div style={{ fontWeight: 600 }}>{activeRequest.type}</div>
                </div>
                <div>
                  <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>From Date & Time</span>
                  <div style={{ fontSize: 13, fontWeight: 600, color: '#38bdf8' }}>{formatDate(activeRequest.departureDate)}</div>
                </div>
                <div>
                  <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>Return Date & Time</span>
                  <div style={{ fontSize: 13, fontWeight: 600, color: '#a78bfa' }}>{formatDate(activeRequest.returnDate)}</div>
                </div>
                <div>
                  <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>Parent Approval Contact</span>
                  <div style={{ fontSize: 13, fontWeight: 700, color: '#34d399' }}>
                    +91 {activeRequest.parentPhone || student.parentPhone || 'Not Set'}
                  </div>
                </div>
                <div>
                  <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>Confirmed Departure</span>
                  <div style={{ fontSize: 13, fontWeight: 700, color: '#fbbf24' }}>
                    {activeRequest.confirmedDepartureTime || 'Pending Confirmation'}
                  </div>
                </div>
                <div>
                  <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>Institution / College</span>
                  <div style={{ fontSize: 12, fontWeight: 600, color: '#cbd5e1' }}>
                    {activeRequest.collegeName || student.collegeName || 'Hindusthan College of Eng & Tech'}
                  </div>
                </div>
                <div>
                  <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>Assigned Staff</span>
                  <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                    Adv: <strong style={{ color: '#e2e8f0' }}>{activeRequest.advisorId || student.advisorId || 'ADV2026'}</strong> | Wrd: <strong style={{ color: '#e2e8f0' }}>{activeRequest.wardenId || student.wardenId || 'WRD2026'}</strong>
                  </div>
                </div>
              </div>

              {/* 5-Step Progress Stepper */}
              <div className="stepper-container">
                <div className="stepper-progress-line" />
                {steps.map((step, idx) => {
                  const isCompleted = idx < currentStepIndex;
                  const isActive = idx === currentStepIndex;

                  return (
                    <div
                      key={step.key}
                      className={`step-item ${isCompleted ? 'completed' : ''} ${isActive ? 'active' : ''}`}
                    >
                      <div className="step-circle">
                        {isCompleted ? <CheckCircle size={16} /> : idx + 1}
                      </div>
                      <div className="step-title">{step.label}</div>
                      <div className="step-subtitle">
                        {isCompleted ? 'Approved' : isActive ? 'In Progress' : 'Pending'}
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* STEP 1: Waiting for Parent Permission */}
              {activeRequest.status === 'parent_pending' && (
                <div style={{ background: 'rgba(6, 182, 212, 0.1)', border: '1px solid rgba(6, 182, 212, 0.3)', borderRadius: 10, padding: 14, marginTop: 16, display: 'flex', alignItems: 'center', gap: 10 }}>
                  <Users size={20} style={{ color: '#38bdf8', flexShrink: 0 }} />
                  <span style={{ fontSize: 13, color: '#e0f2fe' }}>
                    1. Outpass submitted! Currently awaiting approval from your <strong>Parent (+91 {activeRequest.parentPhone || student.parentPhone})</strong>.
                  </span>
                </div>
              )}

              {/* STEP 2: Waiting for Advisor */}
              {activeRequest.status === 'advisor_pending' && (
                <div style={{ background: 'rgba(99, 102, 241, 0.1)', border: '1px solid rgba(99, 102, 241, 0.3)', borderRadius: 10, padding: 14, marginTop: 16, display: 'flex', alignItems: 'center', gap: 10 }}>
                  <Clock size={20} style={{ color: '#818cf8', flexShrink: 0 }} />
                  <span style={{ fontSize: 13, color: '#e0e7ff' }}>
                    2. Parent has approved! Forwarded to your <strong>Class Advisor</strong> for review.
                  </span>
                </div>
              )}

              {/* STEP 3: Waiting for HOD */}
              {activeRequest.status === 'hod_pending' && (
                <div style={{ background: 'rgba(236, 72, 153, 0.1)', border: '1px solid rgba(236, 72, 153, 0.3)', borderRadius: 10, padding: 14, marginTop: 16, display: 'flex', alignItems: 'center', gap: 10 }}>
                  <Check size={20} style={{ color: '#f472b6', flexShrink: 0 }} />
                  <span style={{ fontSize: 13, color: '#fce7f3' }}>
                    3. Class Advisor verified! Currently awaiting <strong>Head of Department (HOD)</strong> authorization.
                  </span>
                </div>
              )}

              {/* STEP 4: Student Departure Time Confirmation */}
              {activeRequest.status === 'departure_time_pending' && (
                <div style={{ background: 'linear-gradient(135deg, rgba(99, 102, 241, 0.15), rgba(6, 182, 212, 0.15))', border: '1px solid rgba(99, 102, 241, 0.4)', borderRadius: 12, padding: 20, marginTop: 20 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8, color: '#38bdf8', fontWeight: 700, fontSize: 16 }}>
                    <Sparkles size={20} /> Parent, Advisor & HOD Approved for {activeRequest.id}!
                  </div>
                  <p style={{ fontSize: 13, color: '#e2e8f0', marginBottom: 14 }}>
                    Your outpass has been cleared by your Parent, Class Advisor, and HOD. Please confirm your <strong>Exact Departure Time</strong> so the Hostel Warden can issue your gate pass.
                  </p>

                  <form onSubmit={handleTimeSubmit} style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                    <input
                      type="text"
                      className="form-control"
                      value={departureTimeInput}
                      onChange={(e) => setDepartureTimeInput(e.target.value)}
                      placeholder="e.g. Today 6:00 PM"
                      style={{ maxWidth: 260, fontWeight: 600, fontSize: 15 }}
                      required
                    />
                    <button type="submit" className="btn btn-success" disabled={submittingTime}>
                      <Send size={16} /> {submittingTime ? 'Sending...' : 'Send Departure Time to Warden'}
                    </button>
                  </form>

                  {/* Quick Preset Buttons */}
                  <div style={{ display: 'flex', gap: 8, marginTop: 10 }}>
                    {['6:00 PM', '6:30 PM', '7:00 PM', 'Tomorrow 8:00 AM'].map((t) => (
                      <button
                        key={t}
                        type="button"
                        className="btn btn-sm"
                        style={{ background: 'rgba(255, 255, 255, 0.06)', color: '#cbd5e1', fontSize: 11 }}
                        onClick={() => setDepartureTimeInput(t)}
                      >
                        {t}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Waiting for Warden Clearance */}
              {activeRequest.status === 'warden_pending' && (
                <div style={{ background: 'rgba(245, 158, 11, 0.1)', border: '1px solid rgba(245, 158, 11, 0.3)', borderRadius: 10, padding: 14, marginTop: 16, display: 'flex', alignItems: 'center', gap: 10 }}>
                  <AlertCircle size={20} style={{ color: '#fbbf24', flexShrink: 0 }} />
                  <span style={{ fontSize: 13, color: '#fef3c7' }}>
                    5. Departure time <strong>({activeRequest.confirmedDepartureTime})</strong> submitted to Hostel Warden for {activeRequest.id}. Awaiting final gate clearance and QR outpass generation.
                  </span>
                </div>
              )}

              {/* OFFICIAL DIGITAL OUTPASS WITH QR CODE */}
              {['approved', 'checked_out', 'checked_in'].includes(activeRequest.status) && (
                <div style={{ background: 'linear-gradient(135deg, rgba(245, 158, 11, 0.08), rgba(18, 22, 32, 0.85))', border: '2px solid rgba(245, 158, 11, 0.45)', borderRadius: 14, padding: 24, textAlign: 'center', marginTop: 20, boxShadow: '0 8px 32px rgba(245, 158, 11, 0.15)' }}>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, color: '#fbbf24', fontWeight: 800, fontSize: 18, marginBottom: 4 }}>
                    <QrCode size={24} style={{ color: '#fbbf24' }} /> OFFICIAL DIGITAL PINKPASS OUTPASS
                  </div>
                  <p style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 16 }}>
                    {student.collegeName || activeRequest.collegeName || 'Hindusthan College of Eng & Tech'} • Campus Security Gate Pass
                  </p>

                  <div className="qr-pass-grid">
                    <div>
                      <div style={{ fontSize: 18, fontWeight: 700, color: '#ffffff' }}>{activeRequest.name}</div>
                      <div style={{ fontSize: 13, color: 'var(--text-muted)', marginTop: 2 }}>
                        Reg No: <strong style={{ color: '#fbbf24' }}>{activeRequest.regNo}</strong> | {activeRequest.department} ({activeRequest.yearOfStudy || '2nd Year'})
                      </div>
                      
                      {/* Reason inside ticket */}
                      <div style={{ background: 'rgba(255, 255, 255, 0.05)', border: '1px solid rgba(255, 255, 255, 0.1)', borderRadius: 8, padding: '8px 12px', marginTop: 10, textAlign: 'left' }}>
                        <div style={{ fontSize: 10, color: 'var(--text-muted)', textTransform: 'uppercase', fontWeight: 700 }}>Leave Reason / Destination</div>
                        <div style={{ fontSize: 13, fontWeight: 600, color: '#f8fafc', marginTop: 2 }}>
                          {activeRequest.reason || 'General Outpass'}
                        </div>
                      </div>

                      <div style={{ fontSize: 13, marginTop: 8 }}>
                        Leaving At: <strong style={{ color: '#fbbf24', fontSize: 15 }}>{activeRequest.confirmedDepartureTime || 'Approved Time'}</strong>
                      </div>
                      <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 4 }}>
                        Valid: {formatDate(activeRequest.departureDate)} to {formatDate(activeRequest.returnDate)}
                      </div>
                      <div style={{ fontSize: 12, color: '#94a3b8', marginTop: 4 }}>
                        Parent Contact: <strong style={{ color: '#34d399' }}>+91 {activeRequest.parentPhone || student.parentPhone || 'Verified'}</strong>
                      </div>
                      <div style={{ marginTop: 10 }}>
                        <span className="badge badge-live">✓ Cleared by Parent, Advisor, HOD & Warden</span>
                      </div>
                    </div>

                    <div style={{ background: '#ffffff', padding: 12, borderRadius: 12, border: '2px solid #fbbf24', boxShadow: '0 4px 20px rgba(245, 158, 11, 0.3)' }}>
                      <img
                        src={`https://api.qrserver.com/v1/create-qr-code/?size=140x140&data=PINKPASS:${activeRequest.id}`}
                        alt="Outpass QR"
                        style={{ display: 'block', width: 130, height: 130 }}
                      />
                      <div style={{ textAlign: 'center', fontSize: 11, fontWeight: 700, color: '#0f172a', marginTop: 4 }}>
                        {activeRequest.id}
                      </div>
                    </div>
                  </div>

                  <div style={{ display: 'flex', justifyContent: 'center', gap: 12, flexWrap: 'wrap', marginTop: 12 }}>
                    <span className={`badge ${activeRequest.checkoutTime ? 'badge-live' : 'badge-beta'}`}>
                      Gate Exit: {activeRequest.checkoutTime ? formatDate(activeRequest.checkoutTime) : 'Pending Gate Exit Scan'}
                    </span>
                    <span className={`badge ${activeRequest.checkinTime ? 'badge-live' : 'badge-beta'}`}>
                      Gate Return: {activeRequest.checkinTime ? formatDate(activeRequest.checkinTime) : 'Pending Return Entry Scan'}
                    </span>
                  </div>

                  {/* WARDEN SCANNING INSTRUCTION */}
                  <div style={{ marginTop: 20, paddingTop: 16, borderTop: '1px solid rgba(255, 255, 255, 0.1)', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8, textAlign: 'center' }}>
                    <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8, color: '#fbbf24', fontSize: 13, fontWeight: 700, background: 'rgba(245, 158, 11, 0.1)', padding: '8px 16px', borderRadius: 8, border: '1px solid rgba(245, 158, 11, 0.3)' }}>
                      <QrCode size={18} />
                      {activeRequest.status === 'approved' && 'Present this QR code to the Hostel Warden at the gate to scan for Exit (Check-out).'}
                      {activeRequest.status === 'checked_out' && 'Student is currently Checked Out. Present this QR to the Warden upon return to scan for Entry.'}
                      {activeRequest.status === 'checked_in' && '✓ Campus Entry Completed • Safely Returned to Hostel.'}
                    </div>
                    <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>
                      🔒 Gate checkout and return scanning is strictly verified and recorded by the Hostel Warden / Security Gate.
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* History Table */}
        <div className="card">
          <h3 style={{ fontSize: 18, fontWeight: 700, marginBottom: 14 }}>All Outpasses & Records</h3>
          <div className="table-container">
            <table>
              <thead>
                <tr>
                  <th>Pass ID</th>
                  <th>Category & Purpose</th>
                  <th>Departure Time</th>
                  <th>Valid Period</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {studentOutpasses.length === 0 ? (
                  <tr>
                    <td colSpan={6} style={{ textAlign: 'center', color: 'var(--text-muted)', padding: 30 }}>
                      No previous outpass logs found.
                    </td>
                  </tr>
                ) : (
                  studentOutpasses.map((op) => (
                    <tr key={op.id}>
                      <td><strong style={{ color: 'var(--primary)' }}>{op.id}</strong></td>
                      <td>
                        <div style={{ fontWeight: 600 }}>{op.type}</div>
                        <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                          {op.reason?.length > 35 ? `${op.reason.substring(0, 35)}...` : op.reason}
                        </div>
                      </td>
                      <td>
                        <span style={{ fontWeight: 600, color: '#fbbf24' }}>
                          {op.confirmedDepartureTime || 'Pending'}
                        </span>
                      </td>
                      <td>
                        <div style={{ fontSize: 12 }}>{formatDate(op.departureDate)}</div>
                        <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>to {formatDate(op.returnDate)}</div>
                      </td>
                      <td>
                        <span className={`status-pill ${
                          op.status === 'checked_in' ? 'status-success' :
                          op.status === 'rejected' ? 'status-danger' :
                          op.status === 'approved' ? 'status-success' :
                          op.status === 'checked_out' ? 'status-info' : 'status-pending'
                        }`}>
                          {op.status.replace(/_/g, ' ')}
                        </span>
                      </td>
                      <td>
                        <div style={{ display: 'flex', gap: 6, alignItems: 'center', flexWrap: 'wrap' }}>
                          <button
                            type="button"
                            className="btn btn-outline btn-sm"
                            style={{ padding: '4px 8px', fontSize: 11 }}
                            onClick={() => setSelectedActiveId(op.id)}
                            title="View full pass details"
                          >
                            View
                          </button>



                          {['parent_pending', 'advisor_pending', 'hod_pending', 'departure_time_pending', 'warden_pending'].includes(op.status) && (
                            <button
                              type="button"
                              className="btn btn-danger btn-sm"
                              style={{ padding: '4px 8px', fontSize: 11 }}
                              onClick={() => onCancelOutpass(op.id)}
                              title="Cancel Outpass"
                            >
                              <Trash2 size={12} />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Full Student Profile Customization Modal */}
      {isEditingProfile && (
        <div className="modal-overlay">
          <div className="modal-content" style={{ maxWidth: 440 }}>
            <div className="modal-header">
              <div>
                <h3 style={{ fontSize: 18, fontWeight: 700 }}>Customize Profile & Parent Contact</h3>
                <p style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                  Update your parent contact number, college name, and details
                </p>
              </div>
              <button className="modal-close" onClick={() => setIsEditingProfile(false)}><X size={20} /></button>
            </div>

            <form onSubmit={handleSaveProfile}>
              <div className="form-group">
                <label style={{ display: 'flex', alignItems: 'center', gap: 6, fontWeight: 600 }}>
                  <Building size={13} style={{ color: '#fbbf24' }} /> College Name
                </label>
                <input
                  type="text"
                  className="form-control"
                  value={profileForm.collegeName}
                  onChange={(e) => setProfileForm({ ...profileForm, collegeName: e.target.value })}
                  placeholder="e.g. Hindusthan College of Eng & Tech"
                  required
                />
              </div>

              <div className="form-group">
                <label style={{ display: 'flex', alignItems: 'center', gap: 6, fontWeight: 600 }}>
                  <Users size={13} style={{ color: '#38bdf8' }} /> Parent Contact Number (Approval OTP sent here)
                </label>
                <input
                  type="tel"
                  className="form-control"
                  value={profileForm.parentPhone}
                  onChange={(e) => setProfileForm({ ...profileForm, parentPhone: e.target.value })}
                  placeholder="e.g. 7904458341"
                  required
                />
                <span style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 2, display: 'block' }}>
                  Your parent will use this phone number to log in and approve your passes.
                </span>
              </div>

              <div className="form-group">
                <label style={{ display: 'flex', alignItems: 'center', gap: 6, fontWeight: 600 }}>
                  <Phone size={13} style={{ color: '#94a3b8' }} /> Student Mobile Number
                </label>
                <input
                  type="tel"
                  className="form-control"
                  value={profileForm.phone}
                  onChange={(e) => setProfileForm({ ...profileForm, phone: e.target.value })}
                  placeholder="e.g. 6379756162"
                />
              </div>

              <div className="form-group">
                <label>Department</label>
                <input
                  type="text"
                  className="form-control"
                  value={profileForm.department}
                  onChange={(e) => setProfileForm({ ...profileForm, department: e.target.value })}
                  placeholder="e.g. Mechatronics"
                />
              </div>

              <div style={{ display: 'flex', gap: 12, marginTop: 20 }}>
                <button type="button" className="btn btn-danger flex-1" onClick={() => setIsEditingProfile(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary flex-1 btn-lg" disabled={savingProfile}>
                  <Save size={16} /> {savingProfile ? 'Saving...' : 'Save Profile Details'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

