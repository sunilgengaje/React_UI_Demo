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
import { useNavigate } from 'react-router-dom';
import React, { useState } from 'react';
import jsPDF from 'jspdf';
import Barcode from 'react-barcode';
import BarcodeScannerComponent from 'react-qr-barcode-scanner';

import { useSelector } from 'react-redux';
import { useAppDispatch } from '../hooks/reduxHooks';
import { updateProduct } from '../features/ecommerce/productSlice';
import type { RootState } from '../app/store';
import './Dashboard.css';

const OfflineSaleDashboard: React.FC = () => {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const products = useSelector((s: RootState) => s.products.products);
  const [barcode, setBarcode] = useState('');
  const [showBarcodeScanner, setShowBarcodeScanner] = useState(false);
  const [foundProduct, setFoundProduct] = useState<any | null>(null);
  // const [cart, setCart] = useState<any[]>([]); // (Unused for single sale now, but kept for bill history)
  const [showSaleForm, setShowSaleForm] = useState(false);
  const [pendingSaleProduct, setPendingSaleProduct] = useState<any | null>(null);
  const [customer, setCustomer] = useState({ name: '', mobile: '', paymentType: 'cash', utr: '' });
  const [bills, setBills] = useState<any[]>([]);
  const [showBarcodeCreate, setShowBarcodeCreate] = useState(false);
  const [barcodeProduct, setBarcodeProduct] = useState<any | null>(null);
  const [newBarcode, setNewBarcode] = useState('');

  // Utility: Generate a unique barcode (8-digit random number, not used by any product)
  function generateUniqueBarcode(): string {
    let code: string;
    do {
      code = Math.floor(10000000 + Math.random() * 90000000).toString();
    } while (products.some(p => p.barcode && p.barcode.trim() === code));
    return code;
  }


  // Find all products with the same barcode (case-insensitive, trimmed)
  const handleLookup = () => {
    const trimmedBarcode = barcode.trim().toLowerCase();
    // Find by id or barcode
    const matches = products.filter(
      p =>
        p.id === barcode.trim() ||
        (p.barcode && p.barcode.trim().toLowerCase() === trimmedBarcode)
    );
    setFoundProduct(matches.length === 1 ? matches[0] : matches.length > 1 ? matches : null);
  };


  return (
    <>
      <div className="dashboard-container">
        {/* Header with title and logout button */}
        <div className="dashboard-header" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 24 }}>
          <h2 style={{ margin: 0 }}>Offline Sale Dashboard</h2>
          <button
            className="logout-btn"
            style={{ padding: '8px 18px', background: '#e74c3c', color: 'white', border: 'none', borderRadius: 6, fontWeight: 600, cursor: 'pointer' }}
            onClick={() => {
              localStorage.removeItem('accessToken');
              window.location.href = '/login';
            }}
          >Log out</button>
        </div>

        {/* Product List/Grid at the top */}
        <div className="product-list" style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
          gap: 24,
          marginBottom: 32,
        }}>
          {products.map((prod: any) => (
            <div key={prod.id} className="product-info" style={{
              border: '1px solid #eee',
              borderRadius: 10,
              padding: 16,
              background: '#fafbfc',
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
        ) : foundProduct ? (
          <div className="product-info" style={{ marginTop: 16 }}>
            <div style={{ fontSize: 32, marginBottom: 8 }}>{foundProduct.image}</div>
            <h3>{foundProduct.name}</h3>
            <p>Price: ₹{foundProduct.price}</p>
            <p>Barcode: {foundProduct.barcode || 'N/A'}</p>
            {foundProduct.barcode && (
              <div style={{ margin: '12px 0' }}>
                <Barcode value={foundProduct.barcode} height={60} width={2} fontSize={16} displayValue />
              </div>
            )}
            {!foundProduct.barcode && (
              <button
                className="action-btn"
                style={{ marginRight: 8, padding: '6px 16px', background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', color: 'white', border: 'none', borderRadius: 5, fontWeight: 500, cursor: 'pointer' }}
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
            {!foundProduct.barcode && <div style={{ color: 'red', marginTop: 8 }}>Please create a barcode before selling.</div>}
          </div>
        ) : (
          <div style={{ marginTop: 16 }}>
            <label htmlFor="manual-product-select">{barcode ? 'Product not found. Select manually:' : 'Select product to sell:'}</label>
            <select
              id="manual-product-select"
              style={{ marginLeft: 8, minWidth: 200 }}
              value={''}
              onChange={e => {
                const selected = products.find(p => p.id === e.target.value);
                setFoundProduct(selected || null);
              }}
            >
              <option value="">-- Select Product --</option>
              {products.map(p => (
                <option key={p.id} value={p.id}>
                  {p.name} (₹{p.price})
                </option>
              ))}
            </select>
          </div>
        )}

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
                  const settings = getInvoiceSettings();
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

        <div style={{ marginTop: 32 }}>
          <h3>Account (Bills)</h3>
          <table style={{ width: '100%', background: 'white', borderRadius: 8 }}>
            <thead>
              <tr>
                <th>Bill ID</th>
                <th>Date</th>
                <th>Customer</th>
                <th>Total</th>
                <th>Payment</th>
              </tr>
            </thead>
            <tbody>
              {bills.map(bill => (
                <tr key={bill.id}>
                  <td>{bill.id}</td>
                  <td>{bill.date}</td>
                  <td>{bill.customer.name}</td>
                  <td>₹{bill.total}</td>
                  <td>{bill.customer.paymentType === 'cash' ? 'Cash' : 'Online (' + bill.customer.utr + ')'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
};

export default OfflineSaleDashboard;
