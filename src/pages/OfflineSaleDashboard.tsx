// Helper to get invoice settings from localStorage
import type { InvoiceSettings } from './InvoiceSettingsPage';
function getInvoiceSettings(): InvoiceSettings {
  const saved = localStorage.getItem('invoiceSettings');
  return saved ? JSON.parse(saved) : {
    businessName: 'HAIR & SKIN SALON',
    owner: 'PANKAJ DANGE',
    phone: '90493 38568',
    gstin: '27BLGPD6514A1ZN',
    address: 'Yugvy Mangal Complex, Shop No.2, Near Swapnashilp Society, Ganesh Nagar, Pune-38',
    ccst: 9,
    sgst: 9,
    logoUrl: '',
  };
}
// import { useNavigate } from 'react-router-dom';
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import jsPDF from 'jspdf';
import Barcode from 'react-barcode';
// import BarcodeScannerComponent from 'react-qr-barcode-scanner';

import { useSelector } from 'react-redux';
import { useAppDispatch } from '../hooks/reduxHooks';
import { updateProduct } from '../features/ecommerce/productSlice';
import type { RootState } from '../app/store';
import './Dashboard.css';


const OfflineSaleDashboard: React.FC = () => {
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const products = useSelector((s: RootState) => s.products.products);
  const [foundProduct, setFoundProduct] = useState<any | null>(null);
  // Barcode input state
  const [barcodeInput, setBarcodeInput] = useState('');
  const [barcodeError, setBarcodeError] = useState('');
  const [showManualEntry, setShowManualEntry] = useState(false);
  const [showSaleForm, setShowSaleForm] = useState(false);
  const [pendingSaleProduct, setPendingSaleProduct] = useState<any | null>(null);
  const [customer, setCustomer] = useState({ name: '', mobile: '', paymentType: 'cash', utr: '' });
  const [bills, setBills] = useState<any[]>([]);
  const [showBarcodeCreate, setShowBarcodeCreate] = useState(false);
  const [barcodeProduct, setBarcodeProduct] = useState<any | null>(null);
  const [newBarcode, setNewBarcode] = useState('');

  // --- Invoice Settings State & Auto-Refresh ---
  const [invoiceSettings, setInvoiceSettings] = useState<InvoiceSettings>(() => getInvoiceSettings());
  useEffect(() => {
    const handleFocus = () => {
      setInvoiceSettings(getInvoiceSettings());
    };
    window.addEventListener('focus', handleFocus);
    return () => window.removeEventListener('focus', handleFocus);
  }, []);



  // Utility: Generate a unique barcode (8-digit random number, not used by any product)
  function generateUniqueBarcode(): string {
    let code: string;
    do {
      code = Math.floor(10000000 + Math.random() * 90000000).toString();
    } while (products.some(p => p.barcode && p.barcode.trim() === code));
    return code;
  }

  // --- Bill Edit/Delete Logic ---
  const [editingBill, setEditingBill] = useState<any | null>(null);
  function handleDeleteBill(billId: string) {
    setBills(bills => bills.filter(b => b.id !== billId));
  }
  function handleSaveBill() {
    if (!editingBill) return;
    setBills(bills => bills.map(b => b.id === editingBill.id ? editingBill : b));
    setEditingBill(null);
  }

  // Removed unused barcode/lookup logic

  return (
    <>


      <div className="dashboard-container" style={{
        minHeight: '100vh',
        width: '100vw',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'stretch',
        background: '#f4f6fb',
        padding: 0,
        boxSizing: 'border-box',
        overflowX: 'hidden',
      }}>
        {/* Header at the very top, centered */}
        <div className="dashboard-header" style={{
          width: '100%',
          maxWidth: 1400,
          margin: '32px auto 32px auto',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          background: '#fff',
          borderRadius: 0,
          boxShadow: '0 2px 12px rgba(0,0,0,0.06)',
          padding: '28px 48px',
          position: 'relative',
          boxSizing: 'border-box',
        }}>
          <h2 style={{ margin: 0, fontWeight: 700, fontSize: 30, letterSpacing: 1, flex: 1, textAlign: 'center', color: '#2d2d2d' }}>Offline Sale Dashboard</h2>
          <button
            style={{ position: 'absolute', left: 32, top: 28, padding: '10px 22px', background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', color: 'white', border: 'none', borderRadius: 8, fontWeight: 600, fontSize: 16, cursor: 'pointer', boxShadow: '0 1px 4px rgba(102,126,234,0.08)' }}
            onClick={() => navigate('/invoice-settings')}
          >Print Settings</button>
          <button
            className="logout-btn"
            style={{ position: 'absolute', right: 32, top: 28, padding: '10px 22px', background: '#e74c3c', color: 'white', border: 'none', borderRadius: 8, fontWeight: 600, fontSize: 16, cursor: 'pointer', boxShadow: '0 1px 4px rgba(231,76,60,0.08)' }}
            onClick={() => {
              localStorage.removeItem('accessToken');
              window.location.href = '/login';
            }}
          >Log out</button>
        </div>


        {/* Product Lookup + Create Barcode Side by Side */}

        <div
          style={{
            width: '100%',
            display: 'flex',
            flexDirection: 'row',
            alignItems: 'stretch',
            justifyContent: 'center',
            margin: '0 0 32px 0',
            gap: 40,
            boxSizing: 'border-box',
            flexWrap: 'wrap',
            padding: '0 32px',
          }}
        >
          {/* Product Lookup Card */}
          <div
            style={{
              flex: '0 1 380px',
              minWidth: 320,
              maxWidth: 420,
              minHeight: 340,
              padding: 28,
              border: '1px solid #eee',
              borderRadius: 16,
              background: '#f7f8fa',
              boxShadow: '0 2px 12px rgba(0,0,0,0.06)',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              margin: '0 auto',
            }}
          >
            <h3 style={{ marginBottom: 18, fontWeight: 600, fontSize: 22 }}>Product Lookup</h3>
            {!showManualEntry ? (
              <>
                <input
                  type="text"
                  placeholder="Enter or scan barcode"
                  value={barcodeInput}
                  onChange={e => setBarcodeInput(e.target.value.replace(/[^0-9]/g, '').slice(0, 8))}
                  style={{ fontSize: 18, padding: 10, width: '100%', marginBottom: 14, borderRadius: 6, border: '1px solid #ccc' }}
                />
                <div style={{ display: 'flex', gap: 10, marginBottom: 14 }}>
                  <button
                    style={{ padding: '7px 18px', background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', color: 'white', border: 'none', borderRadius: 6, fontWeight: 500, cursor: 'pointer' }}
                    onClick={() => {
                      setBarcodeInput('');
                      setBarcodeError('Scan feature not implemented.');
                    }}
                  >Scan Barcode</button>
                </div>
                <button
                  style={{ padding: '7px 28px', background: '#2ecc40', color: 'white', border: 'none', borderRadius: 6, fontWeight: 600, fontSize: 16, cursor: 'pointer', marginBottom: 8 }}
                  onClick={() => {
                    setBarcodeError('');
                    if (!barcodeInput || barcodeInput.length < 4) {
                      setBarcodeError('Please enter a valid barcode.');
                      return;
                    }
                    const prod = products.find(p => p.barcode === barcodeInput);
                    if (prod) {
                      setFoundProduct(prod);
                      setBarcodeError('');
                    } else {
                      setFoundProduct(null);
                      setBarcodeError('Product not found. You can enter manually.');
                    }
                  }}
                >Submit</button>
                {barcodeError && <div style={{ color: 'red', marginTop: 4 }}>{barcodeError}</div>}
              </>
            ) : (
              <>
                <select
                  style={{ fontSize: 18, padding: 10, width: '100%', marginBottom: 14, borderRadius: 6, border: '1px solid #ccc' }}
                  value={foundProduct ? foundProduct.id : ''}
                  onChange={e => {
                    const selected = products.find(p => p.id === e.target.value);
                    setFoundProduct(selected || null);
                    setBarcodeError('');
                  }}
                >
                  <option value="">-- Select Product --</option>
                  {products.map(p => (
                    <option key={p.id} value={p.id}>{p.name} (₹{p.price})</option>
                  ))}
                </select>
                <button
                  style={{ padding: '7px 18px', background: '#888', color: 'white', border: 'none', borderRadius: 6, fontWeight: 500, cursor: 'pointer', marginBottom: 8 }}
                  onClick={() => setShowManualEntry(false)}
                >Back to Barcode</button>
              </>
            )}
          </div>
          {/* Create Barcode Card beside Lookup */}
          {showBarcodeCreate && barcodeProduct && (
            <div
              style={{
                flex: '0 1 380px',
                minWidth: 320,
                maxWidth: 420,
                minHeight: 340,
                padding: 28,
                border: '1px solid #eee',
                borderRadius: 16,
                background: '#fff',
                boxShadow: '0 2px 12px rgba(0,0,0,0.06)',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                margin: '0 auto',
              }}
            >
              <h2 style={{ fontSize: 22, fontWeight: 600, marginBottom: 10 }}>Create Barcode</h2>
              <p>Product: <b>{barcodeProduct.name}</b></p>
              <input
                type="text"
                value={newBarcode}
                onChange={e => setNewBarcode(e.target.value.replace(/[^0-9]/g, '').slice(0, 8))}
                placeholder="Enter or generate 8-digit barcode"
                style={{ marginBottom: 8, fontSize: 18, padding: 6, width: 180, borderRadius: 6, border: '1px solid #ccc' }}
              />
              <button
                style={{ marginLeft: 8, padding: '6px 16px', background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', color: 'white', border: 'none', borderRadius: 5, fontWeight: 500, cursor: 'pointer' }}
                onClick={() => setNewBarcode(generateUniqueBarcode())}
              >Auto Generate</button>
              {newBarcode && (
                <div style={{ margin: '16px 0' }}>
                  <Barcode value={newBarcode} height={60} width={2} fontSize={16} displayValue />
                </div>
              )}
              <div style={{ marginTop: 12 }}>
                <button
                  className="save-btn"
                  style={{ marginRight: 8, padding: '6px 16px', background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', color: 'white', border: 'none', borderRadius: 5, fontWeight: 500, cursor: 'pointer' }}
                  disabled={newBarcode.length !== 8 || products.some(p => p.barcode === newBarcode)}
                  onClick={() => {
                    dispatch(updateProduct({ ...barcodeProduct, barcode: newBarcode }));
                    setShowBarcodeCreate(false);
                    setBarcodeProduct(null);
                    setNewBarcode('');
                    if (foundProduct && foundProduct.id === barcodeProduct.id) {
                      setFoundProduct({ ...barcodeProduct, barcode: newBarcode });
                    }
                  }}
                >Save Barcode</button>
                <button className="cancel-btn" style={{ padding: '6px 16px', background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', color: 'white', border: 'none', borderRadius: 5, fontWeight: 500, cursor: 'pointer' }} onClick={() => {
                  setShowBarcodeCreate(false);
                  setBarcodeProduct(null);
                  setNewBarcode('');
                }}>Cancel</button>
              </div>
              {newBarcode.length === 8 && products.some(p => p.barcode === newBarcode) && (
                <div style={{ color: 'red', marginTop: 8 }}>This barcode already exists. Please generate a unique one.</div>
              )}
            </div>
          )}
          {/* Selected Product Card beside Lookup (and Create Barcode) */}
          {foundProduct && !Array.isArray(foundProduct) && !showBarcodeCreate && (
            <div
              style={{
                flex: '0 1 380px',
                minWidth: 320,
                maxWidth: 420,
                minHeight: 340,
                padding: 28,
                border: '1px solid #eee',
                borderRadius: 16,
                background: '#fff',
                boxShadow: '0 2px 12px rgba(0,0,0,0.06)',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                margin: '0 auto',
              }}
            >
              <div style={{ fontSize: 32, marginBottom: 8 }}>{foundProduct.image}</div>
              <h3>{foundProduct.name}</h3>
              <p>Price: ₹{foundProduct.price}</p>
              <p>Barcode: {foundProduct.barcode || 'N/A'}</p>
              {foundProduct.barcode && (
                <div style={{ margin: '12px 0' }}>
                  <Barcode value={foundProduct.barcode} height={60} width={2} fontSize={16} displayValue />
                </div>
              )}
              <div style={{ display: 'flex', gap: 16, marginTop: 8 }}>
                {!foundProduct.barcode && (
                  <button
                    className="action-btn"
                    style={{ padding: '6px 16px', background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', color: 'white', border: 'none', borderRadius: 5, fontWeight: 500, cursor: 'pointer' }}
                    onClick={() => {
                      setBarcodeProduct(foundProduct);
                      setShowBarcodeCreate(true);
                    }}
                  >Create Barcode</button>
                )}
                <button
                  className="save-btn"
                  style={{ padding: '6px 16px', background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', color: 'white', border: 'none', borderRadius: 5, fontWeight: 500, cursor: 'pointer' }}
                  onClick={() => {
                    setPendingSaleProduct(foundProduct);
                    setShowSaleForm(true);
                  }}
                  disabled={!foundProduct.barcode}
                >Sale</button>
              </div>
              {!foundProduct.barcode && <div style={{ color: 'red', marginTop: 8 }}>Please create a barcode before selling.</div>}
            </div>
          )}
        </div>

        {/* Product Grid */}
        <div
          className="product-list"
          style={{
            width: '100%',
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
            gap: 32,
            margin: '0 0 32px 0',
            background: 'transparent',
            boxSizing: 'border-box',
            padding: '0 32px',
          }}
        >
          {products.map((prod: any) => (
            <div key={prod.id} className="product-info" style={{
              border: '1px solid #eee',
              borderRadius: 12,
              padding: 18,
              background: '#fff',
              boxShadow: '0 2px 8px rgba(0,0,0,0.04)',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              minHeight: 220,
            }}>
              <div style={{ fontSize: 40, marginBottom: 10 }}>{prod.image}</div>
              <h3 style={{ margin: '0 0 6px 0', fontSize: 20 }}>{prod.name}</h3>
              <p style={{ margin: 0, fontWeight: 500 }}>Price: ₹{prod.price}</p>
              <p style={{ margin: '4px 0 10px 0', color: '#888' }}>Barcode: {prod.barcode || 'N/A'}</p>
              <button
                className="action-btn"
                style={{ padding: '6px 16px', background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', color: 'white', border: 'none', borderRadius: 5, fontWeight: 500, cursor: 'pointer' }}
                onClick={() => setFoundProduct(prod)}
              >
                {foundProduct && foundProduct.id === prod.id ? 'Selected' : 'Select'}
              </button>
            </div>
          ))}
        </div>

        {/* Product Lookup/Selection */}
        {showBarcodeCreate && barcodeProduct && (
          <div className="modal-overlay" style={{ display: 'flex' }}>
            <div className="modal">
              <h2>Create Barcode</h2>
              <p>Product: <b>{barcodeProduct.name}</b></p>
              <input
                type="text"
                value={newBarcode}
                onChange={e => setNewBarcode(e.target.value.replace(/[^0-9]/g, '').slice(0, 8))}
                placeholder="Enter or generate 8-digit barcode"
                style={{ marginBottom: 8, fontSize: 18, padding: 6, width: 180 }}
              />
              <button
                style={{ marginLeft: 8, padding: '6px 16px', background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', color: 'white', border: 'none', borderRadius: 5, fontWeight: 500, cursor: 'pointer' }}
                onClick={() => setNewBarcode(generateUniqueBarcode())}
              >Auto Generate</button>
              {newBarcode && (
                <div style={{ margin: '16px 0' }}>
                  <Barcode value={newBarcode} height={60} width={2} fontSize={16} displayValue />
                </div>
              )}
              <div style={{ marginTop: 12 }}>
                <button
                  className="save-btn"
                  style={{ marginRight: 8, padding: '6px 16px', background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', color: 'white', border: 'none', borderRadius: 5, fontWeight: 500, cursor: 'pointer' }}
                  disabled={newBarcode.length !== 8 || products.some(p => p.barcode === newBarcode)}
                  onClick={() => {
                    // Update product in Redux store
                    dispatch(updateProduct({ ...barcodeProduct, barcode: newBarcode }));
                    setShowBarcodeCreate(false);
                    setBarcodeProduct(null);
                    setNewBarcode('');
                    // Optionally, update foundProduct if it was the same product
                    if (foundProduct && foundProduct.id === barcodeProduct.id) {
                      setFoundProduct({ ...barcodeProduct, barcode: newBarcode });
                    }
                  }}
                >Save Barcode</button>
                <button className="cancel-btn" style={{ padding: '6px 16px', background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', color: 'white', border: 'none', borderRadius: 5, fontWeight: 500, cursor: 'pointer' }} onClick={() => {
                  setShowBarcodeCreate(false);
                  setBarcodeProduct(null);
                  setNewBarcode('');
                }}>Cancel</button>
              </div>
              {newBarcode.length === 8 && products.some(p => p.barcode === newBarcode) && (
                <div style={{ color: 'red', marginTop: 8 }}>This barcode already exists. Please generate a unique one.</div>
              )}
            </div>
          </div>
        )}

        {/* Only show these blocks if not rendering the selected product beside lookup */}
        <>
          {Array.isArray(foundProduct) && foundProduct.length > 1 ? (
            <div style={{ marginTop: 16 }}>
              <h4>Multiple products found with this barcode:</h4>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 16 }}>
                {foundProduct.map((prod: any) => (
                  <div key={prod.id} className="product-info" style={{ border: '1px solid #eee', borderRadius: 8, padding: 12, minWidth: 220 }}>
                    <div style={{ fontSize: 32, marginBottom: 8 }}>{prod.image}</div>
                    <h3>{prod.name}</h3>
                    <p>Price: ₹{prod.price}</p>
                    <p>Barcode: {prod.barcode || 'N/A'}</p>
                    <button className="action-btn" style={{ padding: '6px 16px', background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', color: 'white', border: 'none', borderRadius: 5, fontWeight: 500, cursor: 'pointer' }} onClick={() => setFoundProduct(prod)}>Add to Cart</button>
                  </div>
                ))}
              </div>
            </div>
          ) : null}
        </>

        {/* Cart logic removed: single sale mode */}
        {showSaleForm && pendingSaleProduct && (
          <div className="modal-overlay" style={{ display: 'flex' }}>
            <div className="modal">
              <h2>Customer Details</h2>
              <input
                type="text"
                placeholder="Customer Name"
                value={customer.name}
                onChange={e => setCustomer({ ...customer, name: e.target.value })}
                style={{ marginBottom: 8 }}
              />
              <input
                type="text"
                placeholder="Mobile Number"
                value={customer.mobile}
                onChange={e => setCustomer({ ...customer, mobile: e.target.value })}
                style={{ marginBottom: 8 }}
              />
              <select
                value={customer.paymentType}
                onChange={e => setCustomer({ ...customer, paymentType: e.target.value })}
                style={{ marginBottom: 8 }}
              >
                <option value="cash">Cash</option>
                <option value="online">Online</option>
              </select>
              {customer.paymentType === 'online' && (
                <input
                  type="text"
                  placeholder="UTR ID"
                  value={customer.utr}
                  onChange={e => setCustomer({ ...customer, utr: e.target.value })}
                  style={{ marginBottom: 8 }}
                />
              )}
              <button
                className="save-btn"
                style={{ padding: '6px 16px', background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', color: 'white', border: 'none', borderRadius: 5, fontWeight: 500, cursor: 'pointer' }}
                disabled={!customer.name.trim() || !customer.mobile.trim()}
                onClick={() => {
                  // Save bill to database (simulate with setBills)
                  const bill = {
                    id: 'BILL-' + Date.now(),
                    items: [pendingSaleProduct],
                    customer,
                    date: new Date().toLocaleString(),
                    total: pendingSaleProduct.price,
                  };
                  setBills([bill, ...bills]);
                  // Generate and print PDF using dynamic settings
                  const settings = invoiceSettings;
                  // 5.5 x 8.5 inches = 140 x 216 mm
                  const doc = new jsPDF({
                    orientation: 'portrait',
                    unit: 'mm',
                    format: [140, 216],
                  });
                  // Header with logo and business details
                  // Layout for 140mm x 216mm (5.5 x 8.5 inches)
                  const pageWidth = 140;
                  let y = 18;
                  if (settings.logoUrl) {
                    // Center logo at top (max width 40, height 40)
                    doc.addImage(settings.logoUrl, 'PNG', (pageWidth-40)/2, 8, 40, 40);
                    y = 52;
                  }
                  doc.setFontSize(18);
                  doc.text(settings.businessName, pageWidth/2, y, { align: 'center' });
                  y += 8;
                  doc.setFontSize(11);
                  doc.text(`BY: ${settings.owner}`, pageWidth/2, y, { align: 'center' });
                  y += 7;
                  doc.text(`GSTIN: ${settings.gstin}   Phone: ${settings.phone}`, pageWidth/2, y, { align: 'center' });
                  y += 7;
                  doc.setFontSize(10);
                  doc.text(settings.address, pageWidth/2, y, { align: 'center', maxWidth: 120 });
                  y += 10;
                  doc.setFontSize(13);
                  doc.text('CASH MEMO', 10, y);
                  doc.setFontSize(11);
                  doc.text('No.: ' + bill.id, pageWidth-50, y);
                  y += 7;
                  doc.text('Date: ' + bill.date, pageWidth-50, y);
                  y += 10;
                  // Customer
                  doc.setFontSize(11);
                  doc.text('Name: ' + customer.name, 10, y);
                  doc.text('Mob.: ' + customer.mobile, pageWidth-60, y);
                  y += 8;
                  // Table header
                  doc.setFillColor(200, 120, 170);
                  doc.rect(10, y, pageWidth-20, 8, 'F');
                  doc.setTextColor(255,255,255);
                  doc.text('Sr.No.', 14, y+6);
                  doc.text('Particulars', 40, y+6);
                  doc.text('Amount', pageWidth-20, y+6, { align: 'right' });
                  doc.setTextColor(0,0,0);
                  // Table row (single product)
                  y += 12;
                  doc.text('1', 16, y);
                  doc.text(pendingSaleProduct.name, 40, y);
                  doc.text(`Rs. ${pendingSaleProduct.price}`, pageWidth-20, y, { align: 'right' });
                  // Taxes and total
                  y += 10;
                  doc.text(`CCST ${settings.ccst}%`, pageWidth-40, y);
                  y += 8;
                  doc.text(`SGST ${settings.sgst}%`, pageWidth-40, y);
                  y += 8;
                  doc.setFontSize(13);
                  doc.text('Total Amount', pageWidth-60, y);
                  doc.text(`Rs. ${bill.total}`, pageWidth-20, y, { align: 'right' });
                  // Print preview
                  window.open(doc.output('bloburl'), '_blank');
                  setShowSaleForm(false);
                  setPendingSaleProduct(null);
                  setFoundProduct(null);
                  setCustomer({ name: '', mobile: '', paymentType: 'cash', utr: '' });
                }}
              >Generate & Print Bill</button>
              <button className="cancel-btn" style={{ padding: '6px 16px', background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', color: 'white', border: 'none', borderRadius: 5, fontWeight: 500, cursor: 'pointer', marginLeft: 8 }} onClick={() => setShowSaleForm(false)}>Cancel</button>
            </div>
          </div>
        )}

        <div style={{
          marginTop: 32,
          width: '100%',
          maxWidth: 1400,
          marginLeft: 'auto',
          marginRight: 'auto',
          padding: '0 32px',
          boxSizing: 'border-box',
        }}>
          <h3 style={{ fontWeight: 700, fontSize: 24, marginBottom: 18, color: '#2d2d2d' }}>Account (Bills)</h3>
          <div style={{
            background: '#fff',
            borderRadius: 14,
            boxShadow: '0 2px 12px rgba(0,0,0,0.06)',
            overflow: 'hidden',
            padding: 0,
          }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 16 }}>
              <thead style={{ background: 'linear-gradient(90deg, #667eea 0%, #764ba2 100%)', color: 'white' }}>
                <tr>
                  <th style={{ padding: '14px 8px', textAlign: 'left' }}>Bill ID</th>
                  <th style={{ padding: '14px 8px', textAlign: 'left' }}>Date</th>
                  <th style={{ padding: '14px 8px', textAlign: 'left' }}>Customer</th>
                  <th style={{ padding: '14px 8px', textAlign: 'left' }}>Total</th>
                  <th style={{ padding: '14px 8px', textAlign: 'left' }}>Payment</th>
                  <th style={{ padding: '14px 8px', textAlign: 'center' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {bills.map((bill, idx) => (
                  <tr key={bill.id} style={{ borderBottom: '1px solid #eee', background: idx % 2 === 0 ? '#fafbfc' : '#fff' }}>
                    <td style={{ padding: '12px 8px', fontWeight: 500 }}>{bill.id}</td>
                    <td style={{ padding: '12px 8px' }}>{bill.date}</td>
                    <td style={{ padding: '12px 8px' }}>{bill.customer.name}</td>
                    <td style={{ padding: '12px 8px', fontWeight: 600 }}>₹{bill.total}</td>
                    <td style={{ padding: '12px 8px' }}>{bill.customer.paymentType === 'cash' ? 'Cash' : `Online (${bill.customer.utr})`}</td>
                    <td style={{ padding: '12px 8px', textAlign: 'center' }}>
                      <button style={{ marginRight: 8, padding: '6px 14px', background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', color: 'white', border: 'none', borderRadius: 5, fontWeight: 500, cursor: 'pointer' }} onClick={() => setEditingBill(bill)}>Edit</button>
                      <button style={{ padding: '6px 14px', background: '#e74c3c', color: 'white', border: 'none', borderRadius: 5, fontWeight: 500, cursor: 'pointer' }} onClick={() => handleDeleteBill(bill.id)}>Delete</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {/* Edit Bill Modal */}
          {editingBill && (
            <div className="modal-overlay" style={{ display: 'flex' }}>
              <div className="modal" style={{ minWidth: 340, maxWidth: 420 }}>
                <h2>Edit Bill</h2>
                <label style={{ fontWeight: 500 }}>Customer Name</label>
                <input
                  type="text"
                  value={editingBill.customer.name}
                  onChange={e => setEditingBill({ ...editingBill, customer: { ...editingBill.customer, name: e.target.value } })}
                  style={{ marginBottom: 8 }}
                />
                <label style={{ fontWeight: 500 }}>Product Name</label>
                <input
                  type="text"
                  value={editingBill.items[0].name}
                  onChange={e => setEditingBill({ ...editingBill, items: [{ ...editingBill.items[0], name: e.target.value }] })}
                  style={{ marginBottom: 8 }}
                />
                <label style={{ fontWeight: 500 }}>Price</label>
                <input
                  type="number"
                  value={editingBill.items[0].price}
                  onChange={e => setEditingBill({ ...editingBill, items: [{ ...editingBill.items[0], price: Number(e.target.value) }] })}
                  style={{ marginBottom: 8 }}
                />
                <label style={{ fontWeight: 500 }}>Quantity</label>
                <input
                  type="number"
                  value={editingBill.items[0].quantity || 1}
                  min={1}
                  onChange={e => setEditingBill({ ...editingBill, items: [{ ...editingBill.items[0], quantity: Number(e.target.value) }], total: Number(e.target.value) * (editingBill.items[0].price || 0) })}
                  style={{ marginBottom: 8 }}
                />
                <div style={{ marginTop: 12 }}>
                  <button className="save-btn" style={{ marginRight: 8, padding: '6px 16px', background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', color: 'white', border: 'none', borderRadius: 5, fontWeight: 500, cursor: 'pointer' }} onClick={handleSaveBill}>Save</button>
                  <button className="cancel-btn" style={{ padding: '6px 16px', background: '#888', color: 'white', border: 'none', borderRadius: 5, fontWeight: 500, cursor: 'pointer' }} onClick={() => setEditingBill(null)}>Cancel</button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </>
  );
};

export default OfflineSaleDashboard;
