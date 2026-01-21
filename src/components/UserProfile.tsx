import React, { useState } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import type { RootState } from '../app/store';
import { logout } from '../features/auth/authSlice';

const UserProfile: React.FC = () => {
  const user = useSelector((state: RootState) => state.auth.user);
  const dispatch = useDispatch();
  const [editMode, setEditMode] = useState(false);
  const [form, setForm] = useState({
    name: user?.name || '',
    email: user?.email || '',
    mobile: user?.mobile || '',
    altMobile: user?.altMobile || '',
    address: user?.address || '',
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleEdit = () => setEditMode(true);
  const handleCancel = () => {
    setEditMode(false);
    setForm({
      name: user?.name || '',
      email: user?.email || '',
      mobile: user?.mobile || '',
      altMobile: user?.altMobile || '',
      address: user?.address || '',
    });
  };

  // Save handler would call API in real app
  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    setEditMode(false);
    // TODO: API call to update user profile
  };

  if (!user) return null;

  return (
    <div className="user-profile-modal" style={{ padding: 24, minWidth: 320, background: '#fff', borderRadius: 12, boxShadow: '0 2px 12px rgba(0,0,0,0.08)' }}>
      <h2 style={{ marginBottom: 18 }}>User Profile</h2>
      <form onSubmit={handleSave} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        <label>
          Name
          <input name="name" value={form.name} onChange={handleChange} disabled={!editMode} style={{ width: '100%' }} />
        </label>
        <label>
          Email
          <input name="email" value={form.email} disabled style={{ width: '100%', background: '#f3f4f6' }} />
        </label>
        <label>
          Mobile
          <input name="mobile" value={form.mobile} onChange={handleChange} disabled={!editMode} style={{ width: '100%' }} />
        </label>
        <label>
          Alternate Mobile
          <input name="altMobile" value={form.altMobile} onChange={handleChange} disabled={!editMode} style={{ width: '100%' }} />
        </label>
        <label>
          Address
          <textarea name="address" value={form.address} onChange={handleChange} disabled={!editMode} style={{ width: '100%' }} />
        </label>
        <div style={{ display: 'flex', gap: 10, marginTop: 10 }}>
          {editMode ? (
            <>
              <button type="submit" style={{ background: '#2563eb', color: '#fff', border: 'none', borderRadius: 6, padding: '8px 18px', fontWeight: 600 }}>Save</button>
              <button type="button" onClick={handleCancel} style={{ background: '#f3f4f6', color: '#222', border: 'none', borderRadius: 6, padding: '8px 18px', fontWeight: 600 }}>Cancel</button>
            </>
          ) : (
            <button type="button" onClick={handleEdit} style={{ background: '#2563eb', color: '#fff', border: 'none', borderRadius: 6, padding: '8px 18px', fontWeight: 600 }}>Edit</button>
          )}
        </div>
      </form>
    </div>
  );
};

export default UserProfile;
