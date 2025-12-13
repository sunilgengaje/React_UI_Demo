import React, { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';

export interface InvoiceSettings {
  businessName: string;
  owner: string;
  phone: string;
  gstin: string;
  address: string;
  ccst: number;
  sgst: number;
  logoUrl?: string;
  signatureUrl?: string;
  stampUrl?: string;
}

const defaultSettings: InvoiceSettings = {
  businessName: 'HAIR & SKIN SALON',
  owner: 'PANKAJ DANGE',
  phone: '90493 38568',
  gstin: '27BLGPD6514A1ZN',
  address: 'Yugvy Mangal Complex, Shop No.2, Near Swapnashilp Society, Ganesh Nagar, Pune-38',
  ccst: 9,
  sgst: 9,
  logoUrl: '',
  signatureUrl: '',
  stampUrl: '',
};


const InvoiceSettingsPage: React.FC = () => {
  const navigate = useNavigate();
  const [form, setForm] = useState<InvoiceSettings>(() => {
    const saved = localStorage.getItem('invoiceSettings');
    return saved ? JSON.parse(saved) : defaultSettings;
  });
  const [saved, setSaved] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleSave = () => {
    localStorage.setItem('invoiceSettings', JSON.stringify(form));
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  const handleSaveAndGo = () => {
    localStorage.setItem('invoiceSettings', JSON.stringify(form));
    navigate('/offline-sale');
  };

  return (
    <div style={{ maxWidth: 520, margin: '32px auto', background: '#fff', padding: 32, borderRadius: 12, boxShadow: '0 2px 16px #0001' }}>
      <h2 style={{ textAlign: 'center', marginBottom: 24 }}>Invoice Settings</h2>
      <div style={{ display: 'grid', gap: 16 }}>
        <div>
          <label style={{ fontWeight: 500 }}>Business Name</label>
          <input value={form.businessName} onChange={e => setForm({ ...form, businessName: e.target.value })} className="input" style={{ width: '100%' }} />
        </div>
        <div>
          <label style={{ fontWeight: 500 }}>Owner</label>
          <input value={form.owner} onChange={e => setForm({ ...form, owner: e.target.value })} className="input" style={{ width: '100%' }} />
        </div>
        <div>
          <label style={{ fontWeight: 500 }}>Phone</label>
          <input value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })} className="input" style={{ width: '100%' }} />
        </div>
        <div>
          <label style={{ fontWeight: 500 }}>GSTIN</label>
          <input value={form.gstin} onChange={e => setForm({ ...form, gstin: e.target.value })} className="input" style={{ width: '100%' }} />
        </div>
        <div>
          <label style={{ fontWeight: 500 }}>Address</label>
          <textarea value={form.address} onChange={e => setForm({ ...form, address: e.target.value })} className="input" style={{ width: '100%' }} />
        </div>
        <div style={{ display: 'flex', gap: 16 }}>
          <div style={{ flex: 1 }}>
            <label style={{ fontWeight: 500 }}>CCST (%)</label>
            <input type="number" value={form.ccst} onChange={e => setForm({ ...form, ccst: Number(e.target.value) })} className="input" style={{ width: '100%' }} />
          </div>
          <div style={{ flex: 1 }}>
            <label style={{ fontWeight: 500 }}>SGST (%)</label>
            <input type="number" value={form.sgst} onChange={e => setForm({ ...form, sgst: Number(e.target.value) })} className="input" style={{ width: '100%' }} />
          </div>
        </div>
        <div>
          <label style={{ fontWeight: 500 }}>Logo (optional)</label>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <input
              type="file"
              accept="image/*"
              ref={fileInputRef}
              style={{ display: 'none' }}
              onChange={e => {
                const file = e.target.files && e.target.files[0];
                if (file) {
                  const reader = new FileReader();
                  reader.onload = ev => {
                    setForm(f => ({ ...f, logoUrl: ev.target?.result as string }));
                  };
                  reader.readAsDataURL(file);
                }
              }}
            />
            <button type="button" className="save-btn" style={{ padding: '6px 16px', fontSize: 14 }} onClick={() => fileInputRef.current?.click()}>
              Select Logo
            </button>
            {form.logoUrl && (
              <img src={form.logoUrl} alt="Logo preview" style={{ height: 40, borderRadius: 4, border: '1px solid #ccc' }} />
            )}
          </div>
        </div>
        <div>
          <label style={{ fontWeight: 500 }}>Digital Signature (optional)</label>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <input
              type="file"
              accept="image/*"
              onChange={e => {
                const file = e.target.files && e.target.files[0];
                if (file) {
                  const reader = new FileReader();
                  reader.onload = ev => {
                    setForm(f => ({ ...f, signatureUrl: ev.target?.result as string }));
                  };
                  reader.readAsDataURL(file);
                }
              }}
            />
            {form.signatureUrl && (
              <img src={form.signatureUrl} alt="Signature preview" style={{ height: 40, borderRadius: 4, border: '1px solid #ccc' }} />
            )}
          </div>
        </div>
        <div>
          <label style={{ fontWeight: 500 }}>Stamp (optional)</label>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <input
              type="file"
              accept="image/*"
              onChange={e => {
                const file = e.target.files && e.target.files[0];
                if (file) {
                  const reader = new FileReader();
                  reader.onload = ev => {
                    setForm(f => ({ ...f, stampUrl: ev.target?.result as string }));
                  };
                  reader.readAsDataURL(file);
                }
              }}
            />
            {form.stampUrl && (
              <img src={form.stampUrl} alt="Stamp preview" style={{ height: 40, borderRadius: 4, border: '1px solid #ccc' }} />
            )}
          </div>
        </div>
        <div style={{ display: 'flex', gap: 16, marginTop: 16 }}>
          <button className="save-btn" onClick={handleSave} style={{ flex: 1, background: '#4caf50', color: '#fff', fontWeight: 600, fontSize: 16, padding: '12px 0', borderRadius: 6 }}>Save</button>
          <button className="save-btn" onClick={handleSaveAndGo} style={{ flex: 1, background: '#1976d2', color: '#fff', fontWeight: 600, fontSize: 16, padding: '12px 0', borderRadius: 6 }}>Save & Go to Offline Sale</button>
        </div>
        {saved && <div style={{ color: '#388e3c', textAlign: 'center', marginTop: 8 }}>Settings saved!</div>}
      </div>
    </div>
  );
};

export { defaultSettings };
export default InvoiceSettingsPage;
