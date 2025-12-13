import React from 'react'
import '../Dashboard.css'

const AdminDashboard: React.FC = () => {
  return (
    <div className="dashboard-container">
      <div className="dashboard-header">
        <div className="header-left">
          <h1>Admin Dashboard</h1>
          <p className="header-subtitle">Manage users, products, and orders</p>
        </div>
      </div>

      <div className="dashboard-content">
        <div className="stats-grid">
          <div className="stat-card">
            <h2>Total Users</h2>
            <p>—</p>
          </div>
          <div className="stat-card">
            <h2>Total Products</h2>
            <p>—</p>
          </div>
          <div className="stat-card">
            <h2>Total Orders</h2>
            <p>—</p>
          </div>
        </div>
      </div>
    </div>
  )
}

export default AdminDashboard
