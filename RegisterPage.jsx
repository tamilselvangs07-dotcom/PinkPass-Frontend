import React, { useState } from 'react';
import { Shield, UserPlus, GraduationCap, Phone, School, Award, ShieldAlert, ArrowLeft, ArrowRight, Building } from 'lucide-react';

export default function RegisterPage({ onRegisterSuccess, onSwitchToLogin }) {
  const [formData, setFormData] = useState({
    name: '',
    regNo: '',
    phone: '',
    department: 'Computer Science & Engineering',
    yearOfStudy: '2nd Year',
    collegeName: 'Hindusthan College of Eng & Tech',
    parentPhone: '',
    advisorId: 'ADV2026',
    wardenId: 'WRD2026',
    password: ''
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      await onRegisterSuccess(formData);
    } catch (err) {
      setError(err.message || 'Registration failed. Please check your details.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '24px 16px' }}>
      <div className="bg-glow bg-glow-1" />
      <div className="bg-glow bg-glow-2" />

      <div style={{ width: '100%', maxWidth: 620 }}>
        {/* Brand Header */}
        <div style={{ textAlign: 'center', marginBottom: 20 }}>
          <div style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', width: 50, height: 50, borderRadius: '50%', background: 'linear-gradient(135deg, #4f46e5, #06b6d4)', boxShadow: '0 8px 24px rgba(99, 102, 241, 0.4)', marginBottom: 10 }}>
            <Shield size={26} color="#ffffff" />
          </div>
          <h1 style={{ fontFamily: 'var(--font-heading)', fontSize: 26, fontWeight: 800, color: '#ffffff' }}>
            Student Account Registration
          </h1>
          <p style={{ fontSize: 13, color: 'var(--text-muted)' }}>
            Register your institutional hostel outpass profile
          </p>
        </div>

        {/* Card */}
        <div className="card" style={{ padding: 26 }}>
          {error && (
            <div style={{ background: 'rgba(239, 68, 68, 0.15)', border: '1px solid #ef4444', padding: '10px 14px', borderRadius: 8, color: '#fca5a5', marginBottom: 16, fontSize: 13, textAlign: 'center' }}>
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit}>
            <div className="form-row">
              <div className="form-group">
                <label>Student Full Name</label>
                <input
                  type="text"
                  name="name"
                  className="form-control"
                  value={formData.name}
                  onChange={handleChange}
                  placeholder="e.g. Pooja"
                  required
                />
              </div>
              <div className="form-group">
                <label>Student Reg Number</label>
                <input
                  type="text"
                  name="regNo"
                  className="form-control"
                  value={formData.regNo}
                  onChange={handleChange}
                  placeholder="e.g. 2026MT7042"
                  required
                />
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label>Department</label>
                <input
                  type="text"
                  name="department"
                  className="form-control"
                  value={formData.department}
                  onChange={handleChange}
                  placeholder="e.g. Mechatronics"
                  required
                />
              </div>
              <div className="form-group">
                <label>Year of Study</label>
                <select
                  name="yearOfStudy"
                  className="form-control"
                  value={formData.yearOfStudy}
                  onChange={handleChange}
                >
                  <option value="1st Year">1st Year</option>
                  <option value="2nd Year">2nd Year</option>
                  <option value="3rd Year">3rd Year</option>
                  <option value="4th Year">4th Year</option>
                </select>
              </div>
            </div>

            <div className="form-group">
              <label><Building size={13} /> College Name</label>
              <input
                type="text"
                name="collegeName"
                className="form-control"
                value={formData.collegeName}
                onChange={handleChange}
                placeholder="e.g. Hindusthan College of Eng & Tech"
                required
              />
            </div>

            <div className="form-row">
              <div className="form-group">
                <label><Phone size={13} /> Student Mobile Number</label>
                <input
                  type="tel"
                  name="phone"
                  className="form-control"
                  value={formData.phone}
                  onChange={handleChange}
                  placeholder="e.g. 9876543210"
                  required
                />
              </div>
              <div className="form-group">
                <label><Phone size={13} /> Parent Contact Number (For Advisor to Call)</label>
                <input
                  type="tel"
                  name="parentPhone"
                  className="form-control"
                  value={formData.parentPhone}
                  onChange={handleChange}
                  placeholder="e.g. 9876543210"
                  required
                />
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label><School size={13} /> Class Advisor Number / ID</label>
                <input
                  type="text"
                  name="advisorId"
                  className="form-control"
                  value={formData.advisorId}
                  onChange={handleChange}
                  placeholder="e.g. ADV2026"
                  required
                />
              </div>
              <div className="form-group">
                <label><ShieldAlert size={13} /> Hostel Warden Number / ID (Default)</label>
                <input
                  type="text"
                  name="wardenId"
                  className="form-control"
                  value={formData.wardenId}
                  onChange={handleChange}
                  placeholder="e.g. WRD2026"
                  required
                />
              </div>
            </div>

            <div className="form-group">
              <label>Choose Account Password</label>
              <input
                type="password"
                name="password"
                className="form-control"
                value={formData.password}
                onChange={handleChange}
                placeholder="Password"
                required
              />
            </div>

            <div style={{ display: 'flex', gap: 12, marginTop: 22 }}>
              <button
                type="button"
                className="btn btn-sm"
                style={{ background: 'rgba(255, 255, 255, 0.05)', color: 'var(--text-muted)' }}
                onClick={onSwitchToLogin}
              >
                <ArrowLeft size={16} /> Back to Sign In
              </button>
              <button
                type="submit"
                className="btn btn-primary flex-1 btn-lg"
                disabled={loading}
                style={{ boxShadow: '0 4px 18px var(--primary-glow)' }}
              >
                <UserPlus size={16} /> {loading ? 'Registering Account...' : 'Complete Registration'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
