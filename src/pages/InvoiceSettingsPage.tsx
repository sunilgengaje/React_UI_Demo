

import React, { useState, useRef } from 'react';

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

export const defaultSettings: InvoiceSettings = {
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
  const [form, setForm] = useState<InvoiceSettings>(() => {
    const saved = localStorage.getItem('invoiceSettings');
    return saved ? JSON.parse(saved) : defaultSettings;
  });
  const [saved, setSaved] = useState(false);
  const logoInputRef = useRef<HTMLInputElement>(null);
  const signatureInputRef = useRef<HTMLInputElement>(null);
  const stampInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>, key: keyof InvoiceSettings) => {
    const file = e.target.files && e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = ev => {
        setForm(f => ({ ...f, [key]: ev.target?.result as string }));
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSave = () => {
    localStorage.setItem('invoiceSettings', JSON.stringify(form));
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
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
              ref={logoInputRef}
              style={{ display: 'none' }}
              onChange={e => handleFileChange(e, 'logoUrl')}
            />
            <button type="button" className="save-btn" style={{ padding: '6px 16px', fontSize: 14 }} onClick={() => logoInputRef.current?.click()}>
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
              ref={signatureInputRef}
              style={{ display: 'none' }}
              onChange={e => handleFileChange(e, 'signatureUrl')}
            />
            <button type="button" className="save-btn" style={{ padding: '6px 16px', fontSize: 14 }} onClick={() => signatureInputRef.current?.click()}>
              Select Signature
            </button>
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
              ref={stampInputRef}
              style={{ display: 'none' }}
              onChange={e => handleFileChange(e, 'stampUrl')}
            />
            <button type="button" className="save-btn" style={{ padding: '6px 16px', fontSize: 14 }} onClick={() => stampInputRef.current?.click()}>
              Select Stamp
            </button>
            {form.stampUrl && (
              <img src={form.stampUrl} alt="Stamp preview" style={{ height: 40, borderRadius: 4, border: '1px solid #ccc' }} />
            )}
          </div>
        </div>
        <div style={{ display: 'flex', gap: 16, marginTop: 16 }}>
          <button className="save-btn" onClick={handleSave} style={{ flex: 1, background: '#4caf50', color: '#fff', fontWeight: 600, fontSize: 16, padding: '12px 0', borderRadius: 6 }}>Save</button>
        </div>
        {saved && <div style={{ color: '#388e3c', textAlign: 'center', marginTop: 8 }}>Settings saved!</div>}
      </div>
    </div>
  );
};

export default InvoiceSettingsPage;
