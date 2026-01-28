import OrderPage from '../pages/OrderPage';
import ProfileScreen from '../pages/ProfileScreen'
// src/routes/ProtectedRoute.tsx
import React from 'react'
import { Routes, Route, Navigate } from 'react-router-dom'
import { useSelector } from 'react-redux'
import type { RootState } from '../app/store'
// Home page import kept for reference; root now redirects to /shop
import LoginPage from '../pages/LoginPage'
// import Dashboard from '../pages/Dashboard'
import Shop from '../pages/Shop.tsx'
import Cart from '../pages/Cart'
import Checkout from '../pages/Checkout'
import OrderReceipt from '../pages/OrderReceipt'


import AdminDashboard from '../pages/AdminDashboard'
import SaleDashboard from '../pages/SaleDashboard'
import OfflineSaleDashboard from '../pages/OfflineSaleDashboard'
import PrintLabels from '../pages/PrintLabels'

import InvoiceSettingsPage from '../pages/InvoiceSettingsPage'
import WholesalerDashboard from '../pages/WholesalerDashboard'
import WholesalerDashboardHome from '../pages/WholesalerDashboardHome'
import AddStockMenu from '../pages/AddStockMenu'


const RequireOffline: React.FC<{ children: React.ReactElement }> = ({ children }) => {
  const token = useSelector((s: RootState) => s.auth.accessToken)
  const user = useSelector((s: RootState) => s.auth.user)
  if (!token) return <Navigate to="/login" replace />
  if (!user || user.role !== 'offline') return <Navigate to="/shop" replace />
  return children;
}

const RequireAuth: React.FC<{ children: React.ReactElement }> = ({ children }) => {
  const token = useSelector((s: RootState) => s.auth.accessToken)
  if (!token) return <Navigate to="/login" replace />
  return children
}

const RequireAdmin: React.FC<{ children: React.ReactElement }> = ({ children }) => {
  const token = useSelector((s: RootState) => s.auth.accessToken)
  const user = useSelector((s: RootState) => s.auth.user)
  if (!token) return <Navigate to="/login" replace />
  if (!user || user.role !== 'admin') return <Navigate to="/shop" replace />
  return children
}

const DashboardEntry: React.FC = () => {
  const user = useSelector((s: RootState) => s.auth.user)
  if (user && user.role === 'admin') return <Navigate to="/admin/dashboard" replace />
  return <Navigate to="/shop" replace />
}

const AppRoutes: React.FC = () => {
  return (
    <Routes>
      <Route path="/" element={<LoginPage />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/shop" element={<Shop />} />
      <Route path="/cart" element={<Cart />} />
      <Route path="/checkout" element={<Checkout />} />
      <Route path="/order-receipt" element={<OrderReceipt />} />
      <Route path="/invoice-settings" element={<InvoiceSettingsPage />} />
      <Route path="/account/orders" element={<RequireAuth><OrderPage /></RequireAuth>} />
      <Route
        path="/profile"
        element={
          <RequireAuth>
            <ProfileScreen />
          </RequireAuth>
        }
      />
      <Route
        path="/dashboard"
        element={
          <RequireAuth>
            <DashboardEntry />
          </RequireAuth>
        }
      />
      <Route
        path="/offline-sale"
        element={
          <RequireOffline>
            <OfflineSaleDashboard />
          </RequireOffline>
        }
      />
      <Route
        path="/admin/dashboard"
        element={
          <RequireAdmin>
            <AdminDashboard />
          </RequireAdmin>
        }
      />
      <Route
        path="/sales"
        element={
          <RequireAdmin>
            <SaleDashboard />
          </RequireAdmin>
        }
      />
      <Route
        path="/WholesalerDashboard"
        element={
          <RequireAuth>
            <WholesalerDashboard />
          </RequireAuth>
        }
      />
      <Route
        path="/wholesale-dashboard"
        element={
          <RequireAuth>
            <WholesalerDashboardHome />
          </RequireAuth>
        }
      />
      <Route
        path="/wholesale-dashboard/add-product"
        element={
          <RequireAuth>
            <AddStockMenu />
          </RequireAuth>
        }
      />
        <Route
          path="/print-labels"
          element={
            <RequireAuth>
              <PrintLabels />
            </RequireAuth>
          }
        />
      {/* 404 */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}

export default AppRoutes
