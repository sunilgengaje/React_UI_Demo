import React, { useState } from 'react';
import './Dashboard.css';
import { Link } from 'react-router-dom';
import AddStockMenu from './AddStockMenu';
import ItemCodeForm from './ItemCodeForm';

// Dummy data for demonstration
const initialItems = [
  { code: 'ITEM001', name: 'Shirt', stock: 120 },
  { code: 'ITEM002', name: 'Jeans', stock: 80 },
  { code: 'ITEM003', name: 'Kurta', stock: 60 },
];

const WholesalerDashboardHome: React.FC = () => {
  const [items, setItems] = useState(initialItems);
  const [showAdd, setShowAdd] = useState(false);
  const [newItem, setNewItem] = useState({ code: '', name: '', stock: 0 });
  const [showItemCodeForm, setShowItemCodeForm] = useState(false);

  const totalStock = items.reduce((sum, item) => sum + item.stock, 0);

  const handleAddItem = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newItem.code || !newItem.name || newItem.stock <= 0) return;
    setItems([...items, newItem]);
    setNewItem({ code: '', name: '', stock: 0 });
    setShowAdd(false);
  };

  return (
    <div className="dashboard-container" style={{ width: '100vw', minHeight: '100vh', background: '#f9fafb', padding: '0', margin: 0 }}>
      <div style={{
        width: '100%',
        background: 'linear-gradient(90deg, #2563eb 0%, #059669 100%)',
        padding: '18px 0 12px 0',
        borderRadius: '12px 12px 0 0',
        marginBottom: 12
      }}>
        <h1 style={{
          margin: 0,
          fontWeight: 800,
          fontSize: 34,
          letterSpacing: 2,
          textAlign: 'center',
          color: '#fff',
          textShadow: '0 2px 8px rgba(0,0,0,0.08)'
        }}>Wholesaler Dashboard</h1>
      </div>
      <div style={{ display: 'flex', gap: 24, marginBottom: 32, flexWrap: 'wrap', justifyContent: 'center', padding: '0 4vw' }}>
        {/* Total Stock Card */}
        <div className="card" style={{ minWidth: 220, background: '#f3f4f6', borderRadius: 12, padding: 24, boxShadow: '0 2px 8px #0001', textAlign: 'center' }}>
          <div style={{ fontSize: 18, color: '#2563eb', fontWeight: 600 }}>Total Stock</div>
          <div style={{ fontSize: 32, fontWeight: 800, margin: '12px 0', color: '#059669' }}>{totalStock}</div>
        </div>
        {/* Create Item Code Card */}
        <div className="card" style={{ minWidth: 220, background: '#f3f4f6', borderRadius: 12, padding: 24, boxShadow: '0 2px 8px #0001', textAlign: 'center', cursor: 'pointer' }} onClick={() => setShowItemCodeForm(true)}>
          <div style={{ fontSize: 18, color: '#a21caf', fontWeight: 600 }}>Create Item Code</div>
          <button style={{ marginTop: 16, padding: '8px 20px', borderRadius: 8, background: '#2563eb', color: '#fff', fontWeight: 700, border: 'none', fontSize: 16, cursor: 'pointer' }}>Create Item Code</button>
        </div>
        {/* Item Code List Card */}
        <div className="card" style={{ minWidth: 320, background: '#f3f4f6', borderRadius: 12, padding: 24, boxShadow: '0 2px 8px #0001' }}>
          <div style={{ fontSize: 18, color: '#a21caf', fontWeight: 600, marginBottom: 8 }}>Item Code List</div>
          <table style={{ width: '100%', fontSize: 15, borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ color: '#888', fontWeight: 700 }}>
                <th style={{ textAlign: 'left', paddingBottom: 4 }}>Code</th>
                <th style={{ textAlign: 'left', paddingBottom: 4 }}>Name</th>
                <th style={{ textAlign: 'right', paddingBottom: 4 }}>Stock</th>
              </tr>
            </thead>
            <tbody>
              {items.map(item => (
                <tr key={item.code}>
                  <td style={{ padding: '2px 0' }}>{item.code}</td>
                  <td style={{ padding: '2px 0' }}>{item.name}</td>
                  <td style={{ textAlign: 'right', padding: '2px 0' }}>{item.stock}</td>
                </tr>
              ))}
              {items.length === 0 && (
                <tr><td colSpan={3} style={{ color: '#aaa', textAlign: 'center' }}>No items</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
      {/* Add Product Form and Table below dashboard */}
      <div style={{ width: '100%', maxWidth: 1100, margin: '0 auto', padding: '0 4vw 48px 4vw' }}>
        <AddStockMenu />
      </div>
      {/* Show ItemCodeForm as modal */}
      {showItemCodeForm && (
        <div style={{ position: 'fixed', top: 0, left: 0, width: '100vw', height: '100vh', background: '#0006', zIndex: 1000, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <div style={{ background: '#fff', padding: 32, borderRadius: 16, minWidth: 400, boxShadow: '0 4px 24px #0002', position: 'relative' }}>
            <button onClick={() => setShowItemCodeForm(false)} style={{ position: 'absolute', top: 12, right: 12, background: 'none', border: 'none', fontSize: 22, color: '#888', cursor: 'pointer' }}>&times;</button>
            <ItemCodeForm />
          </div>
        </div>
      )}
    </div>
  );
};

export default WholesalerDashboardHome;
