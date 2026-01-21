import React from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { logout } from '../features/auth/authSlice';
import type { RootState } from '../app/store';

interface HeaderProps {
  onProfile?: () => void;
  search?: string;
  setSearch?: (v: string) => void;
}

const Header: React.FC<HeaderProps> = ({ onProfile, search, setSearch }) => {
  const user = useSelector((state: RootState) => state.auth.user);
  const dispatch = useDispatch();
  const navigate = useNavigate();

  return (
    <header style={{
      width: '100%',
      background: 'linear-gradient(90deg, #4f8cff 0%, #3358e6 100%)',
      color: '#fff',
      padding: '0 0',
      boxShadow: '0 2px 12px 0 rgba(31,38,135,0.10)',
      position: 'sticky',
      top: 0,
      zIndex: 1000,
    }}>
      <div style={{
        maxWidth: 1200,
        margin: '0 auto',
        display: 'flex',
        alignItems: 'center',
        height: 68,
        padding: '0 32px',
        gap: 24,
      }}>
        {/* Logo */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, cursor: 'pointer', flexShrink: 0 }} onClick={() => navigate('/shop')}>
          <img src="/logo192.png" alt="Logo" style={{ height: 38, width: 38, borderRadius: 8, background: '#fff', boxShadow: '0 1px 4px #0001' }} />
          <span style={{ fontWeight: 700, fontSize: 24, letterSpacing: 1.2 }}>Fashionista</span>
        </div>
        {/* Search Bar */}
        {typeof search === 'string' && typeof setSearch === 'function' && (
          <div style={{ flex: 1, maxWidth: 480, margin: '0 32px' }}>
            <input
              type="text"
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Search for products, categories..."
              style={{
                width: '100%',
                padding: '10px 18px',
                borderRadius: 24,
                border: '1.5px solid var(--border)',
                fontSize: 16,
                background: '#f9f9fb',
                boxShadow: '0 1px 6px #0001',
                outline: 'none',
                color: 'var(--text-main)',
                transition: 'border 0.18s',
              }}
            />
          </div>
        )}
        {/* Cart Icon */}
        <nav style={{ display: 'flex', alignItems: 'center', gap: 28, marginLeft: 'auto' }}>
          <button onClick={() => navigate('/cart')} style={{
            ...navBtnStyle,
            background: 'none',
            border: 'none',
            padding: 0,
            margin: 0,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: 0,
          }} aria-label="Cart">
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="9" cy="21" r="1.5" />
              <circle cx="19" cy="21" r="1.5" />
              <path d="M2.5 4H4.5L6.5 17H19.5L21.5 8H7" />
            </svg>
          </button>
        </nav>
        {/* User Section */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginLeft: 16 }}>
          {user && (
            <>
              <span style={{ fontWeight: 500, fontSize: 16, color: '#fff', marginRight: 4 }}>Hi, {user.name}</span>
              <button onClick={onProfile} style={{ ...navBtnStyle, background: '#fff', color: '#2563eb', border: 'none', fontWeight: 600 }}>Profile</button>
              <button onClick={() => dispatch(logout())} style={{ ...navBtnStyle, background: '#e53935', color: '#fff', border: 'none', fontWeight: 600 }}>Logout</button>
            </>
          )}
          {!user && (
            <button onClick={() => navigate('/login')} style={{ ...navBtnStyle, background: '#fff', color: '#2563eb', border: 'none', fontWeight: 600 }}>Login</button>
          )}
        </div>
      </div>
    </header>
  );
};

const navBtnStyle: React.CSSProperties = {
  background: 'none',
  color: '#fff',
  border: 'none',
  fontSize: 16,
  fontWeight: 500,
  cursor: 'pointer',
  padding: '8px 12px',
  borderRadius: 6,
  transition: 'background 0.18s',
};

export default Header;
