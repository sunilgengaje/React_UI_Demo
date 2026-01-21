import React, { useState } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import type { RootState } from '../app/store';
import { logout } from '../features/auth/authSlice';
import { Link } from 'react-router-dom';

const ProfileScreen: React.FC = () => {
  const user = useSelector((state: RootState) => state.auth.user);
  const dispatch = useDispatch();
  const [edit, setEdit] = useState<{ mobile: boolean }>({ mobile: false });
  const [mobile, setMobile] = useState(user?.mobile || '');
  const [accountOpen, setAccountOpen] = useState(true);
  // Gender and other fields can be added as needed

  return (
    <div style={{ background: '#f5f7fa', minHeight: '100vh', padding: '0', width: '100vw' }}>
      <div style={{ maxWidth: 1100, margin: '0 auto', display: 'flex', gap: 32, padding: '40px 0' }}>
        {/* Sidebar */}
        <aside style={{ width: 270, background: '#fff', borderRadius: 14, boxShadow: '0 2px 12px #0001', padding: 24, height: 'fit-content' }}>
          <div style={{ fontWeight: 700, fontSize: 20, marginBottom: 24 }}>Hello</div>
          <nav style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <Link
              to="/account/orders"
              style={{
                ...navItemStyle,
                display: 'flex',
                alignItems: 'center',
                textDecoration: 'none',
                color: '#212121',
                fontWeight: 500,
                padding: '8px 0',
                borderRadius: 6,
                transition: 'background 0.2s',
              }}
              activeclassname="active"
            >
              <span style={{ marginRight: 10, display: 'flex', alignItems: 'center' }}>
                {/* Shopping bag icon */}
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <rect x="3" y="7" width="18" height="13" rx="3" stroke="#2874f0" strokeWidth="2"/>
                  <path d="M7 7V5a5 5 0 0 1 10 0v2" stroke="#2874f0" strokeWidth="2"/>
                  <circle cx="9" cy="12" r="1" fill="#2874f0"/>
                  <circle cx="15" cy="12" r="1" fill="#2874f0"/>
                </svg>
              </span>
              MY ORDERS
            </Link>
            <div
              style={{
                fontWeight: 600,
                color: '#2563eb',
                margin: '18px 0 4px 0',
                fontSize: 15,
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                userSelect: 'none',
              }}
              onClick={() => setAccountOpen((v) => !v)}
            >
              Account Settings
              <span style={{ marginLeft: 8, transition: 'transform 0.3s', transform: accountOpen ? 'rotate(90deg)' : 'rotate(0deg)' }}>
                ▶
              </span>
            </div>
            <div
              style={{
                marginLeft: 16,
                display: 'flex',
                flexDirection: 'column',
                gap: 2,
                overflow: 'hidden',
                maxHeight: accountOpen ? 120 : 0,
                transition: 'max-height 0.35s cubic-bezier(0.4,0,0.2,1)',
              }}
            >
              <span style={{ ...navItemStyle, color: '#2563eb', fontWeight: 600, opacity: accountOpen ? 1 : 0, transition: 'opacity 0.2s 0.1s' }}>Profile Information</span>
              <span style={{ ...navItemStyle, opacity: accountOpen ? 1 : 0, transition: 'opacity 0.2s 0.13s' }}>Manage Addresses</span>
              <span style={{ ...navItemStyle, opacity: accountOpen ? 1 : 0, transition: 'opacity 0.2s 0.16s' }}>PAN Card Information</span>
            </div>
            <div style={{ fontWeight: 600, color: '#2563eb', margin: '18px 0 4px 0', fontSize: 15 }}>Payments</div>
            <span style={navItemStyle}>Gift Cards</span>
            <span style={navItemStyle}>Saved UPI</span>
            <span style={navItemStyle}>Saved Cards</span>
            <div style={{ fontWeight: 600, color: '#2563eb', margin: '18px 0 4px 0', fontSize: 15 }}>My Stuff</div>
            <span style={navItemStyle}>My Coupons</span>
            <span style={navItemStyle}>My Reviews & Ratings</span>
            <span style={navItemStyle}>All Notifications</span>
            <span style={navItemStyle}>My Wishlist</span>
            <button onClick={() => dispatch(logout())} style={{ marginTop: 24, background: '#e53935', color: '#fff', border: 'none', borderRadius: 8, padding: '10px 0', fontWeight: 600, fontSize: 16, cursor: 'pointer' }}>Logout</button>
          </nav>
        </aside>
        {/* Main Content */}
        <main style={{ flex: 1, background: '#fff', borderRadius: 14, boxShadow: '0 2px 12px #0001', padding: '32px 40px', minHeight: 600 }}>
          <h2 style={{ fontWeight: 700, fontSize: 22, marginBottom: 24 }}>Personal Information</h2>
          <form style={{ display: 'flex', flexDirection: 'column', gap: 24, maxWidth: 500 }}>
            {/* Gender (optional) */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 18 }}>
              <label style={{ fontWeight: 500, fontSize: 15 }}>Your Gender</label>
              <label><input type="radio" name="gender" value="male" disabled /> Male</label>
              <label><input type="radio" name="gender" value="female" disabled /> Female</label>
            </div>
            {/* Email */}
            <div>
              <label style={labelStyle}>Email Address</label>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <input type="email" value={user?.email || ''} disabled style={inputStyle} />
                <span style={editLinkStyle}>Edit</span>
              </div>
            </div>
            {/* Mobile */}
            <div>
              <label style={labelStyle}>Mobile Number</label>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <input
                  type="text"
                  value={mobile}
                  disabled={!edit.mobile}
                  onChange={e => setMobile(e.target.value)}
                  style={inputStyle}
                />
                {edit.mobile ? (
                  <button type="button" style={editLinkStyle} onClick={() => setEdit(e => ({ ...e, mobile: false }))}>Save</button>
                ) : (
                  <span style={editLinkStyle} onClick={() => setEdit(e => ({ ...e, mobile: true }))}>Edit</span>
                )}
              </div>
            </div>
          </form>
          {/* FAQ Section */}
          <div style={{ marginTop: 40 }}>
            <h3 style={{ fontWeight: 600, fontSize: 17, marginBottom: 10 }}>FAQs</h3>
            <div style={{ color: '#444', fontSize: 15, lineHeight: 1.7 }}>
              <p>What happens when I update my email address (or mobile number)?<br />
                Your login email id or mobile number (changed). Likewise, you'll receive all your account related communication on your updated email address for mobile number.</p>
              <p>When will Flipkart account be updated with the new email address or mobile number?<br />
                It happens as soon as you confirm the verification code sent to your email (or mobile) and save the changes.</p>
              <p>What happens to my account if I update my email address for mobile number?<br />
                Updating your email address for mobile number doesn't invalidate your account. Your account remains fully functional. You'll continue seeing your order history, saved information and personal details.</p>
              <p>Does my Seller account get affected when I update my email address?<br />
                Flipkart has a single sign-on policy. Any changes will reflect in your Seller account also.</p>
            </div>
            <div style={{ marginTop: 24, display: 'flex', gap: 18 }}>
              <button style={{ background: 'none', color: '#2563eb', border: 'none', fontWeight: 600, cursor: 'pointer' }}>Deactivate Account</button>
              <button style={{ background: 'none', color: '#e53935', border: 'none', fontWeight: 600, cursor: 'pointer' }}>Delete Account</button>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
};

const navItemStyle: React.CSSProperties = {
  fontWeight: 500,
  color: '#222',
  fontSize: 15,
  padding: '6px 0',
  cursor: 'pointer',
  borderRadius: 6,
  transition: 'background 0.15s',
};

const labelStyle: React.CSSProperties = {
  fontWeight: 500,
  fontSize: 15,
  marginBottom: 6,
  display: 'block',
};

const inputStyle: React.CSSProperties = {
  border: '1.5px solid #e0e0e0',
  borderRadius: 8,
  padding: '10px 12px',
  fontSize: 15,
  background: '#f9f9fb',
  width: 260,
  outline: 'none',
};

const editLinkStyle: React.CSSProperties = {
  color: '#2563eb',
  fontWeight: 600,
  fontSize: 15,
  cursor: 'pointer',
  background: 'none',
  border: 'none',
  padding: 0,
};

export default ProfileScreen;
