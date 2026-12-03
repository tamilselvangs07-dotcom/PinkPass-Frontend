import React, { useState, useEffect, useCallback } from 'react';
import Header from './components/Header';
import LoginPage from './components/LoginPage';
import RegisterPage from './components/RegisterPage';
import StudentView from './components/StudentView';
import ParentView from './components/ParentView';
import AdvisorView from './components/AdvisorView';
import HodView from './components/HodView';
import WardenView from './components/WardenView';
import ApplyModal from './components/ApplyModal';
import RejectModal from './components/RejectModal';
import GateScannerModal from './components/GateScannerModal';
import { api } from './services/api';
import { Bell, X } from 'lucide-react';

export default function App() {
  const [currentUser, setCurrentUser] = useState(() => api.getCurrentUser());
  const [authView, setAuthView] = useState('login'); // 'login' or 'register'
  const [outpasses, setOutpasses] = useState([]);
  const [gateLogs, setGateLogs] = useState([]);
  const [notification, setNotification] = useState(null);

  // Modals state
  const [isApplyOpen, setIsApplyOpen] = useState(false);
  const [isScannerOpen, setIsScannerOpen] = useState(false);
  const [scannerInitialId, setScannerInitialId] = useState('');
  const [rejectModalConfig, setRejectModalConfig] = useState({ isOpen: false, id: null, roleTitle: '' });

  const showNotification = (msg) => {
    setNotification(msg);
    setTimeout(() => {
      setNotification((prev) => (prev === msg ? null : prev));
    }, 6000);
  };

  const loadData = useCallback(async () => {
    if (!currentUser) return;
    try {
      const [ops, logs] = await Promise.all([
        api.getOutpasses(),
        api.getGateLogs()
      ]);
      setOutpasses(ops);
      setGateLogs(logs);
    } catch (err) {
      console.error('Error loading data from Spring Boot:', err);
    }
  }, [currentUser]);

  useEffect(() => {
    if (currentUser) {
      loadData();
      const interval = setInterval(loadData, 8000);
      return () => clearInterval(interval);
    }
  }, [currentUser, loadData]);

  const [collegeName, setCollegeName] = useState(
    () => localStorage.getItem('pinkpass_college') || 'Hindusthan College of Eng & Tech'
  );

  useEffect(() => {
    if (currentUser?.collegeName) {
      setCollegeName(currentUser.collegeName);
      localStorage.setItem('pinkpass_college', currentUser.collegeName);
    }
  }, [currentUser]);

  const handleUpdateCollegeName = async (newCollege) => {
    try {
      await api.updateCollegeName(newCollege);
      if (currentUser?.identifier) {
        await api.updateStudent(currentUser.identifier, { collegeName: newCollege });
      }
      setCollegeName(newCollege);
      localStorage.setItem('pinkpass_college', newCollege);
      setCurrentUser(prev => prev ? { ...prev, collegeName: newCollege } : prev);
      await loadData();
      showNotification(`College name updated to "${newCollege}" across the dashboard!`);
    } catch (err) {
      setCollegeName(newCollege);
      localStorage.setItem('pinkpass_college', newCollege);
      showNotification(`College name updated to "${newCollege}"`);
    }
  };

  const handleUpdateStudentProfile = async (updatedFields) => {
    try {
      if (currentUser?.identifier) {
        await api.updateStudent(currentUser.identifier, updatedFields);
      }
      if (updatedFields.collegeName) {
        setCollegeName(updatedFields.collegeName);
        localStorage.setItem('pinkpass_college', updatedFields.collegeName);
      }
      setCurrentUser(prev => prev ? { ...prev, ...updatedFields } : prev);
      await loadData();
      showNotification('Student profile updated successfully!');
    } catch (err) {
      setCurrentUser(prev => prev ? { ...prev, ...updatedFields } : prev);
      showNotification('Profile updated locally.');
    }
  };

  const handleLoginSuccess = async (credentials) => {
    const user = await api.login(credentials);
    setCurrentUser(user);
    if (user.collegeName) {
      setCollegeName(user.collegeName);
      localStorage.setItem('pinkpass_college', user.collegeName);
    }
    showNotification(`Welcome back, ${user.name}!`);
  };

  const handleRegisterSuccess = async (studentData) => {
    const user = await api.register(studentData);
    setCurrentUser(user);
    if (user.collegeName) {
      setCollegeName(user.collegeName);
      localStorage.setItem('pinkpass_college', user.collegeName);
    }
    showNotification(`Welcome ${user.name}! Account registered successfully.`);
  };

  const handleLogout = () => {
    api.logout();
    setCurrentUser(null);
    setAuthView('login');
    showNotification('Signed out successfully.');
  };

  const formatDate = (dateStr) => {
    if (!dateStr) return 'N/A';
    const d = new Date(dateStr);
    return d.toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      hour12: true
    });
  };

  // Auth Guard
  if (!currentUser) {
    if (authView === 'register') {
      return (
        <RegisterPage
          onRegisterSuccess={handleRegisterSuccess}
          onSwitchToLogin={() => setAuthView('login')}
        />
      );
    }
    return (
      <LoginPage
        onLoginSuccess={handleLoginSuccess}
        onSwitchToRegister={() => setAuthView('register')}
      />
    );
  }

  const role = currentUser.role?.toUpperCase();

  const studentProfile = {
    name: currentUser.name,
    regNo: currentUser.identifier,
    department: currentUser.department || 'Computer Science & Engineering',
    yearOfStudy: currentUser.yearOfStudy || '2nd Year',
    collegeName: currentUser.collegeName || collegeName || 'Hindusthan College of Eng & Tech',
    phone: currentUser.phone || '',
    parentPhone: currentUser.parentPhone || '',
    advisorId: currentUser.advisorId || 'ADV2026',
    wardenId: currentUser.wardenId || 'WRD2026'
  };

  // Actions
  const handleApplySubmit = async (newOutpassData) => {
    await api.createOutpass({
      ...newOutpassData,
      collegeName: studentProfile.collegeName,
      parentPhone: newOutpassData.parentPhone || studentProfile.parentPhone
    });
    // If user entered a parentPhone, update profile state as well
    if (newOutpassData.parentPhone && newOutpassData.parentPhone !== studentProfile.parentPhone) {
      handleUpdateStudentProfile({ parentPhone: newOutpassData.parentPhone });
    }
    await loadData();
    showNotification('Outpass application submitted! Awaiting Parent verification via OTP.');
  };

  const handleSubmitDepartureTime = async (outpassId, departureTime) => {
    await api.submitDepartureTime(outpassId, departureTime);
    await loadData();
    showNotification(`Departure time (${departureTime}) submitted to Hostel Warden!`);
  };

  const handleCancelOutpass = async (id) => {
    if (window.confirm('Are you sure you wish to cancel this outpass request?')) {
      await api.cancelOutpass(id);
      await loadData();
      showNotification('Outpass request cancelled.');
    }
  };

  const handleParentReject = async (id) => {
    if (window.confirm('Are you sure you want to deny this outpass request?')) {
      await api.makeDecision(id, 'parent', 'reject', 'Denied by Parent');
      await loadData();
      showNotification(`Outpass ${id} denied by Parent.`);
    }
  };

  const handleApprove = async (id, approvalRole, otp = '') => {
    if (approvalRole === 'parent') {
      await api.verifyParentOtp(id, otp);
      await loadData();
      showNotification(`Parent OTP verified successfully! Outpass ${id} approved and forwarded to Class Advisor.`);
    } else {
      await api.makeDecision(id, approvalRole, 'approve');
      await loadData();
      if (approvalRole === 'advisor') {
        showNotification(`Outpass ${id} verified and forwarded to HOD.`);
      } else if (approvalRole === 'hod') {
        showNotification(`Outpass ${id} approved by HOD! Student prompted for departure time.`);
      } else if (approvalRole === 'warden') {
        showNotification(`Outpass ${id} cleared by Warden! Official Digital QR Pass generated.`);
      }
    }
  };

  const handleOpenRejectModal = (id, roleTitle) => {
    setRejectModalConfig({ isOpen: true, id, roleTitle });
  };

  const handleConfirmReject = async (reason) => {
    const { id, roleTitle } = rejectModalConfig;
    await api.makeDecision(id, roleTitle.toLowerCase(), 'reject', reason);
    await loadData();
    showNotification(`Outpass ${id} rejected by ${roleTitle}.`);
  };

  const handleGateScan = async (outpassId, scanType) => {
    const log = await api.scanGate(outpassId, scanType);
    await loadData();
    showNotification(log.message);
    return log;
  };

  // Filter outpasses for Parent view
  const parentFilteredOutpasses = currentUser?.role?.toUpperCase() === 'PARENT'
    ? outpasses.filter(op => {
        if (currentUser.relatedRegNo && op.regNo === currentUser.relatedRegNo) return true;
        if (currentUser.identifier && op.parentPhone === currentUser.identifier) return true;
        return !currentUser.relatedRegNo;
      })
    : outpasses;

  return (
    <div>
      <div className="bg-glow bg-glow-1" />
      <div className="bg-glow bg-glow-2" />

      <div className="app-container">
        <Header
          currentUser={currentUser}
          collegeName={collegeName}
          onLogout={handleLogout}
          onOpenScanner={(id = '') => {
            setScannerInitialId(id);
            setIsScannerOpen(true);
          }}
          pendingCounts={{}}
        />

        {notification && (
          <div className="notification-banner">
            <div className="notification-content">
              <Bell size={18} style={{ color: '#fbbf24' }} />
              <span>{notification}</span>
            </div>
            <button className="notification-close" onClick={() => setNotification(null)}>
              <X size={18} />
            </button>
          </div>
        )}

        <main>
          {role === 'STUDENT' && (
            <StudentView
              student={studentProfile}
              outpasses={outpasses}
              onOpenApply={() => setIsApplyOpen(true)}
              onCancelOutpass={handleCancelOutpass}
              onSubmitDepartureTime={handleSubmitDepartureTime}
              onUpdateCollegeName={handleUpdateCollegeName}
              onUpdateProfile={handleUpdateStudentProfile}
              formatDate={formatDate}
            />
          )}

          {role === 'PARENT' && (
            <ParentView
              outpasses={parentFilteredOutpasses}
              onApprove={handleApprove}
              onReject={handleParentReject}
              formatDate={formatDate}
            />
          )}

          {role === 'ADVISOR' && (
            <AdvisorView
              outpasses={outpasses}
              onApprove={handleApprove}
              onOpenReject={handleOpenRejectModal}
              formatDate={formatDate}
            />
          )}

          {role === 'HOD' && (
            <HodView
              outpasses={outpasses}
              onApprove={handleApprove}
              onOpenReject={handleOpenRejectModal}
              formatDate={formatDate}
            />
          )}

          {role === 'WARDEN' && (
            <WardenView
              outpasses={outpasses}
              gateLogs={gateLogs}
              onApprove={handleApprove}
              onOpenReject={handleOpenRejectModal}
              onGateScan={handleGateScan}
              onOpenScanner={(id = '') => {
                setScannerInitialId(id);
                setIsScannerOpen(true);
              }}
              formatDate={formatDate}
            />
          )}
        </main>
      </div>

      {/* Modals */}
      <ApplyModal
        isOpen={isApplyOpen}
        onClose={() => setIsApplyOpen(false)}
        onSubmit={handleApplySubmit}
        defaultStudent={studentProfile}
      />

      <RejectModal
        isOpen={rejectModalConfig.isOpen}
        onClose={() => setRejectModalConfig({ isOpen: false, id: null, roleTitle: '' })}
        onConfirm={handleConfirmReject}
        roleTitle={rejectModalConfig.roleTitle}
      />

      <GateScannerModal
        isOpen={isScannerOpen}
        onClose={() => setIsScannerOpen(false)}
        outpasses={outpasses}
        onGateScan={handleGateScan}
        initialOutpassId={scannerInitialId}
        formatDate={formatDate}
      />
    </div>
  );
}
