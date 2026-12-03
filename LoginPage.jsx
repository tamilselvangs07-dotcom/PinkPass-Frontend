import React, { useState } from 'react';
import { Shield, GraduationCap, Users, School, Award, ShieldAlert, Lock, ArrowRight, Eye, EyeOff, Sparkles, UserPlus } from 'lucide-react';

export default function LoginPage({ onLoginSuccess, onSwitchToRegister }) {
  const [role, setRole] = useState('STUDENT');
  const [identifier, setIdentifier] = useState('2026MT7042');
  const [password, setPassword] = useState('password123');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const roles = [
    { id: 'STUDENT', label: 'Student', icon: <GraduationCap size={16} />, inputLabel: 'Student Registration Number', placeholder: 'e.g. 2026MT7042', demoId: '2026MT7042', demoName: 'Pooja (Student)' },
    { id: 'PARENT', label: 'Parent', icon: <Users size={16} />, inputLabel: 'Registered Mobile Number', placeholder: 'e.g. 9876543210', demoId: '9876543210', demoName: 'Suresh (Parent)' },
    { id: 'ADVISOR', label: 'Advisor', icon: <School size={16} />, inputLabel: 'Advisor Reg Number / Faculty ID', placeholder: 'e.g. ADV2026', demoId: 'ADV2026', demoName: 'Prof. K. Sundaram' },
    { id: 'HOD', label: 'HOD', icon: <Award size={16} />, inputLabel: 'HOD Employee Number', placeholder: 'e.g. HOD2026', demoId: 'HOD2026', demoName: 'Dr. V. Ramanathan' },
    { id: 'WARDEN', label: 'Warden', icon: <ShieldAlert size={16} />, inputLabel: 'Warden Staff Number', placeholder: 'e.g. WRD2026', demoId: 'WRD2026', demoName: 'Mrs. R. Karunakaran' },
  ];

  const currentRoleConfig = roles.find(r => r.id === role) || roles[0];

  const handleRoleChange = (newRole) => {
    setRole(newRole);
    setError('');
    const target = roles.find(r => r.id === newRole);
    if (target) {
      setIdentifier(target.demoId);
      setPassword('password123');
    }
  };

  const handleQuickFill = (targetRole) => {
    handleRoleChange(targetRole.id);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      await onLoginSuccess({
        identifier: identifier.trim(),
        password,
        role
      });
    } catch (err) {
      setError(err.message || 'Login failed. Please verify credentials.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '24px 16px' }}>
      <div className="bg-glow bg-glow-1" />
      <div className="bg-glow bg-glow-2" />

      <div style={{ width: '100%', maxWidth: 480 }}>
        {/* Brand Header */}
        <div style={{ textAlign: 'center', marginBottom: 24 }}>
          <div style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', width: 56, height: 56, borderRadius: '50%', background: 'linear-gradient(135deg, #fbbf24, #d97706)', boxShadow: '0 8px 24px rgba(245, 158, 11, 0.45)', marginBottom: 12 }}>
            <Shield size={30} color="#0a0d14" />
          </div>
          <h1 style={{ fontFamily: 'var(--font-heading)', fontSize: 30, fontWeight: 800, letterSpacing: -0.5, background: 'var(--gold-text-gradient)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
            PinkPass
          </h1>
          <p style={{ fontSize: 13, color: 'var(--text-muted)', marginTop: 4 }}>
            Institutional Digital Outpass Management Portal
          </p>
        </div>

        {/* Login Card */}
        <div className="card" style={{ padding: 26 }}>
          {/* Role Tabs */}
          <div style={{ marginBottom: 18 }}>
            <label style={{ fontSize: 11, fontWeight: 600, color: 'var(--text-dark)', textTransform: 'uppercase', letterSpacing: 0.5, display: 'block', marginBottom: 8 }}>
              Select Login Role
            </label>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: 4, background: 'rgba(10, 15, 29, 0.7)', padding: 4, borderRadius: 'var(--radius-pill)', border: '1px solid var(--border-color)' }}>
              {roles.map((r) => (
                <button
                  key={r.id}
                  type="button"
                  onClick={() => handleRoleChange(r.id)}
                  style={{
                    background: role === r.id ? 'var(--gold-gradient)' : 'transparent',
                    color: role === r.id ? '#0a0d14' : 'var(--text-muted)',
                    border: 'none',
                    borderRadius: 'var(--radius-pill)',
                    padding: '8px 4px',
                    fontSize: 11,
                    fontWeight: role === r.id ? 700 : 500,
                    cursor: 'pointer',
                    transition: 'all 0.2s ease',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    gap: 3,
                    boxShadow: role === r.id ? '0 2px 10px rgba(245, 158, 11, 0.35)' : 'none'
                  }}
                >
                  {r.icon}
                  <span>{r.label}</span>
                </button>
              ))}
            </div>
          </div>

          {error && (
            <div style={{ background: 'rgba(239, 68, 68, 0.15)', border: '1px solid #ef4444', padding: '10px 14px', borderRadius: 8, color: '#fca5a5', marginBottom: 16, fontSize: 13, textAlign: 'center' }}>
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label>{currentRoleConfig.inputLabel}</label>
              <input
                type="text"
                className="form-control"
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                placeholder={currentRoleConfig.placeholder}
                required
                autoFocus
              />
            </div>

            <div className="form-group">
              <label>Account Password</label>
              <div style={{ position: 'relative' }}>
                <input
                  type={showPassword ? 'text' : 'password'}
                  className="form-control"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  required
                  style={{ paddingRight: 40 }}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  style={{ position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer' }}
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              className="btn btn-primary btn-block btn-lg"
              disabled={loading}
              style={{ marginTop: 20, boxShadow: '0 4px 18px var(--primary-glow)' }}
            >
              {loading ? 'Authenticating...' : `Sign in as ${currentRoleConfig.label}`}
              {!loading && <ArrowRight size={16} />}
            </button>
          </form>

          {/* Switch to Register */}
          <div style={{ textAlign: 'center', marginTop: 16 }}>
            <button
              type="button"
              onClick={onSwitchToRegister}
              style={{ background: 'none', border: 'none', color: 'var(--secondary)', fontSize: 13, cursor: 'pointer', fontWeight: 600, display: 'inline-flex', alignItems: 'center', gap: 6 }}
            >
              <UserPlus size={15} /> New Student? Register Account Here
            </button>
          </div>

          {/* 1-Click Demo Accounts */}
          <div style={{ marginTop: 20, paddingTop: 16, borderTop: '1px solid rgba(255, 255, 255, 0.06)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12, color: 'var(--text-muted)', marginBottom: 8 }}>
              <Sparkles size={14} style={{ color: '#fbbf24' }} /> Quick Demo Autofill:
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
              {roles.map((r) => (
                <button
                  key={r.id}
                  type="button"
                  className="btn btn-sm"
                  style={{
                    background: role === r.id ? 'rgba(99, 102, 241, 0.25)' : 'rgba(255, 255, 255, 0.04)',
                    border: role === r.id ? '1px solid var(--primary)' : '1px solid var(--border-color)',
                    color: '#e2e8f0',
                    fontSize: 11
                  }}
                  onClick={() => handleQuickFill(r)}
                >
                  {r.icon} {r.demoName} ({r.demoId})
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
