import React from 'react';
import { Shield, UserCheck, Users, GraduationCap, School, ShieldAlert, Award, LogOut, User, Scan } from 'lucide-react';

export default function Header({ currentUser, onLogout, collegeName, onOpenScanner, pendingCounts }) {
  const roleBadges = {
    STUDENT: { label: 'Student', color: '#6366f1', icon: <GraduationCap size={14} /> },
    PARENT: { label: 'Parent', color: '#06b6d4', icon: <Users size={14} /> },
    ADVISOR: { label: 'Advisor', color: '#8b5cf6', icon: <School size={14} /> },
    HOD: { label: 'HOD', color: '#ec4899', icon: <Award size={14} /> },
    WARDEN: { label: 'Warden', color: '#f59e0b', icon: <ShieldAlert size={14} /> }
  };

  const currentRole = currentUser?.role?.toUpperCase() || 'STUDENT';
  const roleConfig = roleBadges[currentRole] || roleBadges.STUDENT;

  return (
    <header className="simulator-header">
      <div className="brand" style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
        <Shield className="logo-icon" size={28} />
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <span className="logo-text" style={{ fontSize: 20 }}>PinkPass</span>
            <span className="badge badge-beta header-tech-badge">Live System</span>
          </div>
          <div style={{ fontSize: 11, color: '#fbbf24', fontWeight: 600, marginTop: 1 }}>
            🏛️ {collegeName || currentUser?.collegeName || 'Hindusthan College of Eng & Tech'}
          </div>
        </div>
      </div>

      <div className="header-actions" style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
        {/* Gate Scanner Quick Button - Warden ONLY */}
        {currentUser?.role?.toUpperCase() === 'WARDEN' && (
          <button
            className="btn btn-sm"
            onClick={() => onOpenScanner && onOpenScanner('')}
            style={{
              background: 'linear-gradient(135deg, rgba(245, 158, 11, 0.25), rgba(217, 119, 6, 0.25))',
              border: '1px solid #fbbf24',
              color: '#fbbf24',
              fontWeight: 700,
              display: 'inline-flex',
              alignItems: 'center',
              gap: 6
            }}
            title="Open Security Gate Scanner for QR Exit & Entry"
          >
            <Scan size={14} /> <span>Gate Scanner</span>
          </button>
        )}

        {/* User Profile Pill */}
        <div className="user-profile-pill">
          <div style={{ width: 28, height: 28, borderRadius: '50%', background: roleConfig.color, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#ffffff', flexShrink: 0 }}>
            {roleConfig.icon}
          </div>
          <div className="user-profile-text" style={{ display: 'flex', flexDirection: 'column' }}>
            <span style={{ fontSize: 13, fontWeight: 700, color: '#ffffff', whiteSpace: 'nowrap' }}>{currentUser?.name}</span>
            <span style={{ fontSize: 11, color: 'var(--text-muted)', whiteSpace: 'nowrap' }}>
              {roleConfig.label} ({currentUser?.identifier})
            </span>
          </div>
        </div>

        {/* Sign Out Button */}
        <button
          className="btn btn-danger btn-sm header-logout-btn"
          onClick={onLogout}
          title="Sign Out"
        >
          <LogOut size={14} /> <span className="logout-text">Sign Out</span>
        </button>
      </div>
    </header>
  );
}
