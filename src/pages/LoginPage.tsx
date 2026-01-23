// src/pages/LoginPage.tsx

import React, { useState } from 'react';
import { useDispatch } from 'react-redux';
import { setCredentials } from '../features/auth/authSlice';
import { useNavigate } from 'react-router-dom';
import Input from '../components/Input';
import Button from '../components/Button';
import { validateLoginForm } from '../utils/validations';
import '../LoginCard.css';

// Barcode SVG (modern, minimal)
const BarcodeSVG = () => (
  <svg width="80" height="40" viewBox="0 0 80 40" fill="none" xmlns="http://www.w3.org/2000/svg" style={{ marginBottom: 12 }}>
    <rect x="2" y="2" width="76" height="36" rx="6" fill="#fff" stroke="#e0e0e0" strokeWidth="2"/>
    <rect x="8" y="8" width="2" height="24" fill="#222"/>
    <rect x="12" y="8" width="1" height="24" fill="#222"/>
    <rect x="15" y="8" width="3" height="24" fill="#222"/>
    <rect x="20" y="8" width="1" height="24" fill="#222"/>
    <rect x="23" y="8" width="2" height="24" fill="#222"/>
    <rect x="27" y="8" width="1" height="24" fill="#222"/>
    <rect x="30" y="8" width="2" height="24" fill="#222"/>
    <rect x="34" y="8" width="1" height="24" fill="#222"/>
    <rect x="37" y="8" width="3" height="24" fill="#222"/>
    <rect x="42" y="8" width="1" height="24" fill="#222"/>
    <rect x="45" y="8" width="2" height="24" fill="#222"/>
    <rect x="49" y="8" width="1" height="24" fill="#222"/>
    <rect x="52" y="8" width="2" height="24" fill="#222"/>
    <rect x="56" y="8" width="1" height="24" fill="#222"/>
    <rect x="59" y="8" width="3" height="24" fill="#222"/>
    <rect x="64" y="8" width="1" height="24" fill="#222"/>
    <rect x="67" y="8" width="2" height="24" fill="#222"/>
    <rect x="71" y="8" width="1" height="24" fill="#222"/>
  </svg>
);


const LoginPage: React.FC = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState<{ username?: string; password?: string }>({});
  const [touched, setTouched] = useState<{ username?: boolean; password?: boolean }>({});
  const [showRegister, setShowRegister] = useState(false);
  // Registration multi-step state
  const [regForm, setRegForm] = useState({ name: '', mobile: '', email: '', password: '' });
  const [regErrors, setRegErrors] = useState<{ name?: string; mobile?: string; email?: string; password?: string; otp?: string }>({});
  const [regStep, setRegStep] = useState<'details' | 'otp' | 'password'>('details');
  const [otpSent, setOtpSent] = useState(false);
  const [otp, setOtp] = useState('');
  const [otpInput, setOtpInput] = useState('');

  const handleBlur = (field: 'username' | 'password') => {
    setTouched((prev) => ({ ...prev, [field]: true }));
    validateField(field);
  };

  const validateField = (field: 'username' | 'password') => {
    const { errors: newErrors } = validateLoginForm(username, password);
    setErrors((prev) => ({
      ...prev,
      [field]: newErrors[field] || null,
    }));
  };

  // Login API logic
  const [loginLoading, setLoginLoading] = useState(false);
  const [loginError, setLoginError] = useState('');
  const LOGIN_API_URL = 'http://localhost:1111/api/login'; // Use backend port 1111 for login

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    console.log('Login button clicked');
    setLoginError('');
    setLoginLoading(true);
    const { isValid, errors: formErrors } = validateLoginForm(username, password);
    if (!isValid) {
      setErrors(formErrors);
      setTouched({ username: true, password: true });
      setLoginLoading(false);
      return;
    }
    try {
      // The backend expects 'username' as either username or email
      const res = await fetch(LOGIN_API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          data: {
            username, // can be username or email
            password,
          },
        }),
      });
      let result = null;
      try {
        result = await res.json();
      } catch {
        setLoginError('Server error. Please try again.');
        setLoginLoading(false);
        return;
      }
      if (!res.ok || result.status !== 'success') {
        setLoginError(result?.message || 'Invalid credentials');
        setLoginLoading(false);
        return;
      }
      // Only proceed if backend says success
      // If backend returns demo login, optionally show a warning or handle as needed
      if (result.message === 'Demo login' && result.data?.user?.id === '1' && result.data?.user?.role === 'user') {
        // Optionally, show a warning or info for demo login
        // setLoginError('You are logging in as a demo user.');
        // return; // Uncomment to block demo login navigation
      }
      // Normalize role: if backend returns 'sale', set to 'offline' for route guard
      const user = { ...result.data.user };
      if (user.role === 'sale') user.role = 'offline';
      dispatch(
        setCredentials({
          accessToken: result.data.accessToken,
          user,
        })
      );
      localStorage.setItem('accessToken', result.data.accessToken);
      setLoginLoading(false);
      // Always use backend-provided dashboard path if present
      const dashboard = result.data.dashboard;
      if (dashboard) {
        if (dashboard.startsWith('http')) {
          window.location.href = dashboard;
        } else {
          navigate(dashboard);
        }
      } else {
        // Fallback for demo user or if dashboard not provided
        const role = result.data.user?.role;
        if (role === 'admin') {
          navigate('/admin/dashboard');
        } else if (role === 'offline' || role === 'sale') {
          navigate('/offline-sale');
        } else if (role === 'wholesale' || role === 'wholesaler') {
          navigate('/wholesale-dashboard');
        } else if (role === 'user') {
          window.location.href = 'http://localhost:5174/shop';
        } else {
          navigate('/shop');
        }
      }
    } catch (err) {
      setLoginError('Network error');
      setLoginLoading(false);
    }
  };

  // Registration multi-step logic with backend API
  const [loading, setLoading] = useState(false);
  const [showRegSuccess, setShowRegSuccess] = useState(false);
  const API_URL = 'http://localhost:1111/api/register'; // Use full backend URL

  const handleRegDetailsSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setRegErrors({});
    try {
      const res = await fetch(API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          data: {
            step: 'details',
            name: regForm.name,
            mobile: regForm.mobile,
            email: regForm.email,
          }
        }),
      });
      let result = null;
      try {
        result = await res.json();
      } catch {
        setRegErrors({ general: 'Server error. Please try again.' });
        setLoading(false);
        return;
      }
      if (!res.ok) {
        setRegErrors({ general: result?.message || 'Server error. Please try again.' });
        setLoading(false);
        return;
      }
      if (result.status === 'error') {
        let errs = {};
        try { errs = JSON.parse(result.message); } catch { errs = { general: result.message }; }
        setRegErrors(errs);
        setLoading(false);
        return;
      }
      setRegStep('otp');
      setLoading(false);
    } catch (err) {
      setRegErrors({ general: 'Network error' });
      setLoading(false);
    }
  };

  const handleOtpSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setRegErrors({});
    try {
      const res = await fetch(API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          data: {
            step: 'otp',
            email: regForm.email,
            otp: otpInput,
          }
        }),
      });
      const result = await res.json();
      if (result.status === 'error') {
        setRegErrors({ otp: result.message });
        setLoading(false);
        return;
      }
      setRegStep('password');
      setLoading(false);
    } catch (err) {
      setRegErrors({ otp: 'Network error' });
      setLoading(false);
    }
  };

  const handlePasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setRegErrors({});
    try {
      const res = await fetch(API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          data: {
            step: 'password',
            email: regForm.email,
            password: regForm.password,
          }
        }),
      });
      const result = await res.json();
      if (result.status === 'error') {
        setRegErrors({ password: result.message });
        setLoading(false);
        return;
      }
      // Registration success: show popup and reset form
      setShowRegSuccess(true);
      setShowRegister(false);
      setRegStep('details');
      setOtpSent(false);
      setOtp('');
      setOtpInput('');
      setRegForm({ name: '', mobile: '', email: '', password: '' });
      setLoading(false);
    } catch (err) {
      setRegErrors({ password: 'Network error' });
      setLoading(false);
    }
  };

  // Guest login
  const handleGuestLogin = () => {
    dispatch(
      setCredentials({
        accessToken: 'guest-token',
        user: { id: 'guest', email: 'guest@demo.com', role: 'guest' },
      })
    );
    navigate('/shop');
  };

  return (
    <div
      style={{
        minHeight: '100vh',
        background: 'linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      <div
        style={{
          background: '#fff',
          borderRadius: 18,
          boxShadow: '0 8px 32px 0 rgba(31, 38, 135, 0.18)',
          padding: '2.5rem 2.5rem 2rem 2.5rem',
          minWidth: 340,
          maxWidth: 370,
          width: '100%',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          position: 'relative',
        }}
      >
        <BarcodeSVG />
        <h2
          style={{
            fontWeight: 700,
            fontSize: 26,
            marginBottom: 18,
            color: '#222',
            letterSpacing: 1.2,
          }}
        >
          Welcome Back
        </h2>
        <form
          style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: 18 }}
          onSubmit={handleLogin}
        >
          <div style={{ marginBottom: 6 }}>
            <label htmlFor="username" style={{ fontWeight: 500, color: '#444', fontSize: 15 }}>
              Username
            </label>
            <Input
              id="username"
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              onBlur={() => handleBlur('username')}
              placeholder="Enter your username or email"
              className={`input ${touched.username && errors.username ? 'input-error' : ''}`}
              style={{
                marginTop: 4,
                borderRadius: 8,
                border: '1.5px solid #e0e0e0',
                padding: '10px 12px',
                fontSize: 15,
                background: '#f9f9fb',
                width: '100%',
                outline: 'none',
                transition: 'border 0.2s',
              }}
            />
            {touched.username && errors.username && (
              <span style={{ color: '#e53935', fontSize: 13, marginTop: 2, display: 'block' }}>{errors.username}</span>
            )}
          </div>
          <div style={{ marginBottom: 6 }}>
            <label htmlFor="password" style={{ fontWeight: 500, color: '#444', fontSize: 15 }}>
              Password
            </label>
            <Input
              id="password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              onBlur={() => handleBlur('password')}
              placeholder="Enter your password"
              className={`input ${touched.password && errors.password ? 'input-error' : ''}`}
              style={{
                marginTop: 4,
                borderRadius: 8,
                border: '1.5px solid #e0e0e0',
                padding: '10px 12px',
                fontSize: 15,
                background: '#f9f9fb',
                width: '100%',
                outline: 'none',
                transition: 'border 0.2s',
              }}
            />
            {touched.password && errors.password && (
              <span style={{ color: '#e53935', fontSize: 13, marginTop: 2, display: 'block' }}>{errors.password}</span>
            )}
          </div>
          {loginError && (
            <span style={{ color: '#e53935', fontSize: 13, marginTop: 2, display: 'block', textAlign: 'center' }}>{loginError}</span>
          )}
          <button
            type="submit"
            className="login-btn"
            style={{
              marginTop: 10,
              borderRadius: 8,
              background: 'linear-gradient(90deg, #4f8cff 0%, #3358e6 100%)',
              color: '#fff',
              fontWeight: 600,
              fontSize: 16,
              padding: '12px 0',
              boxShadow: '0 2px 8px 0 rgba(79,140,255,0.10)',
              border: 'none',
              cursor: 'pointer',
              letterSpacing: 1.1,
              transition: 'background 0.2s',
            }}
            disabled={loginLoading}
            onClick={(e) => {
              // Ensure form submit is triggered
              e.preventDefault();
              handleLogin(e);
            }}
          >
            {loginLoading ? 'Logging in...' : 'Login'}
          </button>
        </form>
        <div style={{ marginTop: 22, color: '#888', fontSize: 13, textAlign: 'center' }}>
          <span style={{ fontWeight: 500 }}>Demo Users:</span>
          <div style={{ marginTop: 4 }}>
            <span style={{ color: '#4f8cff', fontWeight: 600 }}>admin / admin123@</span> (Admin)<br />
            <span style={{ color: '#4f8cff', fontWeight: 600 }}>sale / sale123</span> (Offline Sale)
          </div>
        </div>
        {/* Registration & Guest Login Labels */}
        <div style={{ marginTop: 18, textAlign: 'center' }}>
          <button
            type="button"
            style={{
              background: 'none',
              border: 'none',
              color: '#2563eb',
              fontWeight: 600,
              fontSize: 15,
              cursor: 'pointer',
              textDecoration: 'underline',
              marginRight: 18,
            }}
            onClick={() => setShowRegister(true)}
          >
            Create New Account
          </button>
          <button
            type="button"
            style={{
              background: 'none',
              border: 'none',
              color: '#059669',
              fontWeight: 600,
              fontSize: 15,
              cursor: 'pointer',
              textDecoration: 'underline',
            }}
            onClick={handleGuestLogin}
          >
            Login as Guest
          </button>
        </div>
        {/* Registration Modal - Multi-step with OTP (hardcoded) */}
        {showRegister && (
          <div className="modal-overlay" style={{ position: 'fixed', top: 0, left: 0, width: '100vw', height: '100vh', background: 'rgba(0,0,0,0.18)', zIndex: 99, display: 'flex', alignItems: 'center', justifyContent: 'center' }} onClick={() => { setShowRegister(false); setRegStep('details'); setOtpSent(false); setOtp(''); setOtpInput(''); setRegForm({ name: '', mobile: '', email: '', password: '' }); setRegErrors({}); }}>
            <div className="modal" style={{ background: '#fff', borderRadius: 16, padding: '2rem 2.5rem', minWidth: 320, maxWidth: 370, width: '100%', boxShadow: '0 8px 32px 0 rgba(31,38,135,0.18)', position: 'relative' }} onClick={e => e.stopPropagation()}>
              <h3 style={{ fontWeight: 700, fontSize: 22, marginBottom: 18, color: '#222', textAlign: 'center' }}>Create New Account</h3>
              {regStep === 'details' && (
                <form style={{ display: 'flex', flexDirection: 'column', gap: 16 }} onSubmit={handleRegDetailsSubmit}>
                  <input
                    type="text"
                    placeholder="Full Name"
                    value={regForm.name}
                    onChange={e => setRegForm(f => ({ ...f, name: e.target.value }))}
                    style={{ padding: '10px 12px', borderRadius: 8, border: '1.5px solid #e0e0e0', fontSize: 15, background: '#f9f9fb' }}
                    required
                  />
                  {regErrors.name && <span style={{ color: '#e53935', fontSize: 13 }}>{regErrors.name}</span>}
                  <input
                    type="text"
                    placeholder="Mobile Number"
                    value={regForm.mobile}
                    onChange={e => setRegForm(f => ({ ...f, mobile: e.target.value }))}
                    style={{ padding: '10px 12px', borderRadius: 8, border: '1.5px solid #e0e0e0', fontSize: 15, background: '#f9f9fb' }}
                    required
                    maxLength={10}
                  />
                  {regErrors.mobile && <span style={{ color: '#e53935', fontSize: 13 }}>{regErrors.mobile}</span>}
                  <input
                    type="email"
                    placeholder="Email Address"
                    value={regForm.email}
                    onChange={e => setRegForm(f => ({ ...f, email: e.target.value }))}
                    style={{ padding: '10px 12px', borderRadius: 8, border: '1.5px solid #e0e0e0', fontSize: 15, background: '#f9f9fb' }}
                    required
                  />
                  {regErrors.email && <span style={{ color: '#e53935', fontSize: 13 }}>{regErrors.email}</span>}
                  {regErrors.general && <span style={{ color: '#e53935', fontSize: 13 }}>{regErrors.general}</span>}
                  <button type="submit" style={{ marginTop: 10, borderRadius: 8, background: 'linear-gradient(90deg, #4f8cff 0%, #3358e6 100%)', color: '#fff', fontWeight: 600, fontSize: 16, padding: '12px 0', boxShadow: '0 2px 8px 0 rgba(79,140,255,0.10)', border: 'none', cursor: 'pointer', letterSpacing: 1.1, transition: 'background 0.2s' }}>Send OTP</button>
                  <button type="button" style={{ marginTop: 8, borderRadius: 8, background: '#f3f4f6', color: '#222', fontWeight: 500, fontSize: 15, padding: '10px 0', border: 'none', cursor: 'pointer' }} onClick={() => { setShowRegister(false); setRegStep('details'); setOtpSent(false); setOtp(''); setOtpInput(''); setRegForm({ name: '', mobile: '', email: '', password: '' }); setRegErrors({}); }}>Cancel</button>
                </form>
              )}
              {regStep === 'otp' && (
                <form style={{ display: 'flex', flexDirection: 'column', gap: 16 }} onSubmit={handleOtpSubmit}>
                  <div style={{ textAlign: 'center', marginBottom: 8 }}>
                    <span style={{ color: '#222', fontSize: 15 }}>Enter the OTP sent to <b>{regForm.email}</b></span>
                    <div style={{ color: '#888', fontSize: 13, marginTop: 4 }}>(Use <b>123456</b> for demo)</div>
                  </div>
                  <input
                    type="text"
                    placeholder="Enter OTP"
                    value={otpInput}
                    onChange={e => setOtpInput(e.target.value)}
                    style={{ padding: '10px 12px', borderRadius: 8, border: '1.5px solid #e0e0e0', fontSize: 15, background: '#f9f9fb', textAlign: 'center', letterSpacing: 4 }}
                    required
                    maxLength={6}
                  />
                  {regErrors.otp && <span style={{ color: '#e53935', fontSize: 13 }}>{regErrors.otp}</span>}
                  <button type="submit" style={{ marginTop: 10, borderRadius: 8, background: 'linear-gradient(90deg, #4f8cff 0%, #3358e6 100%)', color: '#fff', fontWeight: 600, fontSize: 16, padding: '12px 0', boxShadow: '0 2px 8px 0 rgba(79,140,255,0.10)', border: 'none', cursor: 'pointer', letterSpacing: 1.1, transition: 'background 0.2s' }}>Verify OTP</button>
                  <button type="button" style={{ marginTop: 8, borderRadius: 8, background: '#f3f4f6', color: '#222', fontWeight: 500, fontSize: 15, padding: '10px 0', border: 'none', cursor: 'pointer' }} onClick={() => { setShowRegister(false); setRegStep('details'); setOtpSent(false); setOtp(''); setOtpInput(''); setRegForm({ name: '', mobile: '', email: '', password: '' }); setRegErrors({}); }}>Cancel</button>
                </form>
              )}
              {regStep === 'password' && (
                <form style={{ display: 'flex', flexDirection: 'column', gap: 16 }} onSubmit={handlePasswordSubmit}>
                  <div style={{ textAlign: 'center', marginBottom: 8 }}>
                    <span style={{ color: '#222', fontSize: 15 }}>Set your password for <b>{regForm.email}</b></span>
                  </div>
                  <input
                    type="password"
                    placeholder="Set Password"
                    value={regForm.password}
                    onChange={e => setRegForm(f => ({ ...f, password: e.target.value }))}
                    style={{ padding: '10px 12px', borderRadius: 8, border: '1.5px solid #e0e0e0', fontSize: 15, background: '#f9f9fb' }}
                    required
                    minLength={6}
                  />
                  {regErrors.password && <span style={{ color: '#e53935', fontSize: 13 }}>{regErrors.password}</span>}
                  <button type="submit" style={{ marginTop: 10, borderRadius: 8, background: 'linear-gradient(90deg, #4f8cff 0%, #3358e6 100%)', color: '#fff', fontWeight: 600, fontSize: 16, padding: '12px 0', boxShadow: '0 2px 8px 0 rgba(79,140,255,0.10)', border: 'none', cursor: 'pointer', letterSpacing: 1.1, transition: 'background 0.2s' }}>Create Account</button>
                  <button type="button" style={{ marginTop: 8, borderRadius: 8, background: '#f3f4f6', color: '#222', fontWeight: 500, fontSize: 15, padding: '10px 0', border: 'none', cursor: 'pointer' }} onClick={() => { setShowRegister(false); setRegStep('details'); setOtpSent(false); setOtp(''); setOtpInput(''); setRegForm({ name: '', mobile: '', email: '', password: '' }); setRegErrors({}); }}>Cancel</button>
                </form>
              )}
            </div>
          </div>
        )}
      {/* Registration Success Popup */}
      {showRegSuccess && (
        <div className="modal-overlay" style={{ position: 'fixed', top: 0, left: 0, width: '100vw', height: '100vh', background: 'rgba(0,0,0,0.18)', zIndex: 100, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <div className="modal" style={{ background: '#fff', borderRadius: 16, padding: '2rem 2.5rem', minWidth: 320, maxWidth: 370, width: '100%', boxShadow: '0 8px 32px 0 rgba(31,38,135,0.18)', position: 'relative', textAlign: 'center' }}>
            <h3 style={{ fontWeight: 700, fontSize: 22, marginBottom: 18, color: '#2563eb' }}>Account Created!</h3>
            <div style={{ color: '#222', fontSize: 16, marginBottom: 18 }}>Your account has been created successfully.<br/>Please login to continue.</div>
            <button
              type="button"
              style={{ borderRadius: 8, background: 'linear-gradient(90deg, #4f8cff 0%, #3358e6 100%)', color: '#fff', fontWeight: 600, fontSize: 16, padding: '12px 0', width: '100%', border: 'none', cursor: 'pointer', letterSpacing: 1.1, transition: 'background 0.2s' }}
              onClick={() => { setShowRegSuccess(false); navigate('/'); }}
            >
              Go to Login
            </button>
          </div>
        </div>
      )}
    </div>
  </div>
  );
};

export default LoginPage;
