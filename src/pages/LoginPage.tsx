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

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    const { isValid, errors: formErrors } = validateLoginForm(username, password);
    if (!isValid) {
      setErrors(formErrors);
      setTouched({ username: true, password: true });
      return;
    }
    // Validation passed - proceed with login
    if (username === 'admin' && password === 'admin123@') {
      dispatch(
        setCredentials({
          accessToken: 'admin-token',
          user: { id: 'admin', email: 'admin', role: 'admin' },
        })
      );
      navigate('/admin/dashboard');
      return;
    }
    if (username === 'sale' && password === 'sale123') {
      dispatch(
        setCredentials({
          accessToken: 'offline-sale-token',
          user: { id: 'sale', email: 'sale', role: 'offline' },
        })
      );
      navigate('/offline-sale');
      return;
    }
    if (username === 'wholesaler' && password === 'wh1234') {
      dispatch(
        setCredentials({
          accessToken: 'wholesaler-token',
          user: { id: 'wholesaler', email: 'wholesaler', role: 'user' },
        })
      );
      navigate('/wholesale-dashboard');
      return;
    }
    dispatch(
      setCredentials({
        accessToken: 'demo-token',
        user: { id: '1', email: username || 'demo@example.com', role: 'user' },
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
          <Button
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
          >
            Login
          </Button>
        </form>
        <div style={{ marginTop: 22, color: '#888', fontSize: 13, textAlign: 'center' }}>
          <span style={{ fontWeight: 500 }}>Demo Users:</span>
          <div style={{ marginTop: 4 }}>
            <span style={{ color: '#4f8cff', fontWeight: 600 }}>admin / admin123@</span> (Admin)<br />
            <span style={{ color: '#4f8cff', fontWeight: 600 }}>sale / sale123</span> (Offline Sale)
          </div>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
