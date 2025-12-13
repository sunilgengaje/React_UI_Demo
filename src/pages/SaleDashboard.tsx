import React from 'react';
import './Dashboard.css';

// Mock sales data
const salesStats = {
  totalRevenue: 128900,
  totalOrders: 342,
  avgOrderValue: 377.78,
  bestDay: '2025-12-01',
  bestProduct: 'Premium Cotton T-Shirt',
};

const salesTable = [
  { id: 'ORD-001', date: '2025-12-10', customer: 'John Doe', amount: 1299, status: 'Completed' },
  { id: 'ORD-002', date: '2025-12-09', customer: 'Jane Smith', amount: 2499, status: 'Completed' },
  { id: 'ORD-003', date: '2025-12-09', customer: 'Mike Lee', amount: 899, status: 'Refunded' },
  { id: 'ORD-004', date: '2025-12-08', customer: 'Sara Kim', amount: 4999, status: 'Completed' },
  { id: 'ORD-005', date: '2025-12-08', customer: 'Alex Green', amount: 1999, status: 'Pending' },
];

const SaleDashboard: React.FC = () => {
  return (
    <div className="dashboard-container">
      <div className="dashboard-header">
        <h1>Sales Dashboard</h1>
        <p className="header-subtitle">Track revenue, orders, and sales performance</p>
      </div>
      <div className="stats-section">
        <div className="stat-card">
          <div className="stat-icon">💰</div>
          <div className="stat-content">
            <h3>Total Revenue</h3>
            <p className="stat-number">${salesStats.totalRevenue.toLocaleString()}</p>
            <small>All-time sales</small>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon">🛒</div>
          <div className="stat-content">
            <h3>Total Orders</h3>
            <p className="stat-number">{salesStats.totalOrders}</p>
            <small>Orders processed</small>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon">📈</div>
          <div className="stat-content">
            <h3>Avg Order Value</h3>
            <p className="stat-number">${salesStats.avgOrderValue.toFixed(2)}</p>
            <small>Per order</small>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon">🏆</div>
          <div className="stat-content">
            <h3>Best Day</h3>
            <p className="stat-number">{salesStats.bestDay}</p>
            <small>Highest sales</small>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon">🔥</div>
          <div className="stat-content">
            <h3>Top Product</h3>
            <p className="stat-number">{salesStats.bestProduct}</p>
            <small>Most sold</small>
          </div>
        </div>
      </div>
      <div className="admin-section">
        <h2>Recent Sales</h2>
        <div className="orders-table">
          <table>
            <thead>
              <tr>
                <th>Order ID</th>
                <th>Date</th>
                <th>Customer</th>
                <th>Amount</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {salesTable.map((row) => (
                <tr key={row.id}>
                  <td>{row.id}</td>
                  <td>{row.date}</td>
                  <td>{row.customer}</td>
                  <td>${row.amount}</td>
                  <td>{row.status}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default SaleDashboard;
