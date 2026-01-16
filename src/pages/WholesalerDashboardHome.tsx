import React, { useState } from 'react';
import { useAppSelector } from '../hooks/reduxHooks';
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
  const user = useAppSelector(state => state.auth.user);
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
    <div className="dashboard-container" style={{ minHeight: '100vh', background: 'linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%)', padding: 0, margin: 0 }}>
      {/* Header */}
      <div style={{
        width: '100%',
        background: 'linear-gradient(90deg, #2563eb 0%, #059669 100%)',
        padding: '24px 0 18px 0',
        borderRadius: '0 0 18px 18px',
        marginBottom: 32,
        boxShadow: '0 4px 24px #0001',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: 24,
        minHeight: 70
      }}>
        <div style={{ minWidth: 32 }} />
        <h1 style={{
          margin: 0,
          fontWeight: 900,
          fontSize: 38,
          letterSpacing: 2,
          textAlign: 'center',
          color: '#fff',
          textShadow: '0 2px 8px rgba(0,0,0,0.10)',
          flex: 1
        }}>Wholesaler Dashboard</h1>
        <div style={{ display: 'flex', alignItems: 'center', gap: 18, marginRight: 32 }}>
          <span style={{ color: '#fff', fontWeight: 700, fontSize: 18, letterSpacing: 1, background: 'rgba(0,0,0,0.10)', borderRadius: 8, padding: '6px 18px' }}>
            Hello, {user?.name || user?.email || 'User'}
          </span>
          <button style={{ padding: '8px 20px', borderRadius: 8, background: '#f43f5e', color: '#fff', fontWeight: 700, border: 'none', fontSize: 16, cursor: 'pointer', boxShadow: '0 2px 8px #0002', marginLeft: 4 }}>Logout</button>
        </div>
      </div>
      {/* Dashboard Cards */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
        gap: 28,
        margin: '0 auto 40px auto',
        maxWidth: 1100,
        padding: '0 4vw',
        alignItems: 'stretch',
      }}>
        {/* Orders Card */}
        <div className="card" style={{ background: '#f3f4f6', borderRadius: 16, padding: 28, boxShadow: '0 2px 8px #0001', textAlign: 'center', display: 'flex', flexDirection: 'column', justifyContent: 'center', minHeight: 140 }}>
          <div style={{ fontSize: 20, color: '#a21caf', fontWeight: 700 }}>Orders</div>
          <div style={{ fontSize: 36, fontWeight: 900, margin: '14px 0', color: '#2563eb' }}>0</div>
        </div>
        {/* Total Stock Card */}
        <div className="card" style={{ background: '#f3f4f6', borderRadius: 16, padding: 28, boxShadow: '0 2px 8px #0001', textAlign: 'center', display: 'flex', flexDirection: 'column', justifyContent: 'center', minHeight: 140 }}>
          <div style={{ fontSize: 20, color: '#2563eb', fontWeight: 700 }}>Total Stock</div>
          <div style={{ fontSize: 36, fontWeight: 900, margin: '14px 0', color: '#059669' }}>{totalStock}</div>
        </div>
      </div>
      {/* Add Product Form and Table below dashboard */}
      <div style={{ width: '100%', maxWidth: 1200, margin: '0 auto', padding: '0 4vw 64px 4vw' }}>
        <AddStockMenu />
      </div>
      {/* Show ItemCodeForm as modal */}
      {showItemCodeForm && (
        <div style={{ position: 'fixed', top: 0, left: 0, width: '100vw', height: '100vh', background: 'rgba(0,0,0,0.18)', zIndex: 1000, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <div style={{ background: '#fff', padding: 36, borderRadius: 20, minWidth: 420, boxShadow: '0 8px 32px #0002', position: 'relative', maxWidth: '90vw' }}>
            <button onClick={() => setShowItemCodeForm(false)} style={{ position: 'absolute', top: 12, right: 12, background: 'none', border: 'none', fontSize: 28, color: '#888', cursor: 'pointer', fontWeight: 700 }}>&times;</button>
            <ItemCodeForm />
          </div>
        </div>
      )}
    </div>
  );
};

export default WholesalerDashboardHome;
