import React, { useState } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import type { RootState } from '../app/store';
import BarcodeScanner from '../components/BarcodeScanner';
import Barcode from 'react-barcode';
import jsPDF from 'jspdf';
import { updateProduct } from '../features/ecommerce/productSlice';

const SaleDashboard: React.FC = () => {
  const dispatch = useDispatch();
  const products = useSelector((s: RootState) => s.products.products);
  const [pendingSaleProduct, setPendingSaleProduct] = useState<any | null>(null);
  const [customer, setCustomer] = useState({ name: '', mobile: '', paymentType: 'cash', utr: '' });
  const [bills, setBills] = useState<any[]>([]);
  const [showSaleForm, setShowSaleForm] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Helper: Generate a unique barcode
  function generateUniqueBarcode(): string {
    let code: string;
    do {
      code = Math.floor(10000000 + Math.random() * 90000000).toString();
    } while (products.some(p => p.barcode && p.barcode.trim() === code));
    return code;
  }

  // Handle barcode detection
  const handleBarcodeDetected = (barcode: string) => {
    const found = products.filter((p: any) => p.barcode === barcode);
    if (found.length === 1) {
      setPendingSaleProduct(found[0]);
      setError(null);
    } else if (found.length > 1) {
      setPendingSaleProduct(found);
      setError('Multiple products found for this barcode. Please select.');
    } else {
      setPendingSaleProduct(null);
      setError('No product found for barcode: ' + barcode);
    }
  };

  // Handle manual barcode entry
  const handleManualBarcode = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      const barcode = (e.target as HTMLInputElement).value.trim();
      handleBarcodeDetected(barcode);
    }
  };

  // Handle sale
  const handleSale = () => {
    setShowSaleForm(true);
  };

  // Handle bill generation
  const handleGenerateBill = () => {
    if (!pendingSaleProduct) return;
    const bill = {
      id: 'BILL-' + Date.now(),
      items: [pendingSaleProduct],
      customer,
      date: new Date().toLocaleString(),
      total: pendingSaleProduct.price,
    };
    setBills([bill, ...bills]);
    // Generate PDF (simple)
    const doc = new jsPDF();
    doc.text('Bill', 10, 10);
    doc.text('Product: ' + pendingSaleProduct.name, 10, 20);
    doc.text('Price: ₹' + pendingSaleProduct.price, 10, 30);
    doc.text('Customer: ' + customer.name, 10, 40);
    doc.text('Mobile: ' + customer.mobile, 10, 50);
    doc.save('bill.pdf');
    setShowSaleForm(false);
    setPendingSaleProduct(null);
    setCustomer({ name: '', mobile: '', paymentType: 'cash', utr: '' });
  };

  return (
    <div style={{ maxWidth: 800, margin: '0 auto', padding: 24 }}>
      <h2>Sale Dashboard</h2>
      <div style={{ marginBottom: 16, color: '#888' }}>Products loaded: {products.length}</div>
      {error && <div style={{ color: 'red', marginBottom: 12 }}>{error}</div>}
      <div style={{ display: 'flex', gap: 32, marginBottom: 32 }}>
        <div>
          <BarcodeScanner onDetected={handleBarcodeDetected} />
        </div>
        <div>
          <input
            type="text"
            placeholder="Enter barcode manually"
            style={{ fontSize: 18, padding: 8, width: 200, marginBottom: 8 }}
            onKeyDown={handleManualBarcode}
          />
        </div>
      </div>
      {pendingSaleProduct && !Array.isArray(pendingSaleProduct) && (
        <div style={{ border: '1px solid #eee', borderRadius: 8, padding: 16, marginBottom: 16 }}>
          <h3>{pendingSaleProduct.name}</h3>
          <p>Price: ₹{pendingSaleProduct.price}</p>
          <p>Barcode: {pendingSaleProduct.barcode || 'N/A'}</p>
          {pendingSaleProduct.barcode && (
            <Barcode value={pendingSaleProduct.barcode} height={60} width={2} fontSize={16} displayValue />
          )}
          <button
            style={{ marginTop: 12, padding: '8px 24px', background: '#4f46e5', color: 'white', border: 'none', borderRadius: 6, fontWeight: 600, fontSize: 16, cursor: 'pointer' }}
            onClick={handleSale}
          >Sale</button>
        </div>
      )}
      {showSaleForm && (
        <div style={{ border: '1px solid #aaa', borderRadius: 8, padding: 16, marginBottom: 16, background: '#fafbfc' }}>
          <h4>Customer Details</h4>
          <input
            type="text"
            placeholder="Customer Name"
            value={customer.name}
            onChange={e => setCustomer({ ...customer, name: e.target.value })}
            style={{ marginBottom: 8, width: 200, padding: 6 }}
          />
          <input
            type="text"
            placeholder="Mobile Number"
            value={customer.mobile}
            onChange={e => setCustomer({ ...customer, mobile: e.target.value })}
            style={{ marginBottom: 8, width: 200, padding: 6 }}
          />
          <select
            value={customer.paymentType}
            onChange={e => setCustomer({ ...customer, paymentType: e.target.value })}
            style={{ marginBottom: 8, width: 200, padding: 6 }}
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
              style={{ marginBottom: 8, width: 200, padding: 6 }}
            />
          )}
          <button
            style={{ marginTop: 8, padding: '8px 24px', background: '#22c55e', color: 'white', border: 'none', borderRadius: 6, fontWeight: 600, fontSize: 16, cursor: 'pointer' }}
            onClick={handleGenerateBill}
            disabled={!customer.name.trim() || !customer.mobile.trim()}
          >Generate & Print Bill</button>
        </div>
      )}
      <div style={{ marginTop: 32 }}>
        <h4>Recent Bills</h4>
        <ul>
          {bills.map(bill => (
            <li key={bill.id}>{bill.id} - {bill.customer.name} - ₹{bill.total}</li>
          ))}
        </ul>
      </div>
    </div>
  );
};

export default SaleDashboard;
