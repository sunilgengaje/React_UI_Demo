// src/pages/Dashboard.tsx
import React, { useState } from 'react'
import { useSelector, useDispatch } from 'react-redux'
import type { RootState } from '../app/store'
import { useNavigate } from 'react-router-dom'
import './Dashboard.css'
import type { Product } from '../features/ecommerce/productSlice'
import { updateProduct, removeProduct, addProduct } from '../features/ecommerce/productSlice'
import { setOrderStatus } from '../features/ecommerce/orderSlice'
import type { Order } from '../features/ecommerce/orderSlice'

const Dashboard: React.FC = () => {
  const navigate = useNavigate()
  const products = useSelector((s: RootState) => s.products.products)
  const categories = useSelector((s: RootState) => s.products.categories)
  const orders = useSelector((s: RootState) => s.orders.orders)

  const dispatch = useDispatch()
  const totalProducts = products.length
  const totalOrders = orders.length
  const totalSales = orders.reduce((sum, o) => sum + (o.total || 0), 0)

  // Local state for admin modals/forms
  const [showEditModal, setShowEditModal] = useState(false)
  const [editingProduct, setEditingProduct] = useState<Product | null>(null)
  const [form, setForm] = useState({ name: '', category: '', price: 0, originalPrice: 0, discount: 0, description: '' })
  const [isCreating, setIsCreating] = useState(false)
  const [showOrderModal, setShowOrderModal] = useState(false)
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null)

  return (
    <div className="dashboard-container">
      <div className="dashboard-header">
        <div className="header-left">
          <h1>Store Dashboard</h1>
          <p className="header-subtitle">Admin overview of products and orders</p>
        </div>
        <div style={{ display: 'flex', gap: 12 }}>
          <button
            className="action-btn"
            onClick={() => {
              setForm({ name: '', category: 'Casual Wear', price: 0, originalPrice: 0, discount: 0, description: '' })
              setEditingProduct(null)
              setShowEditModal(true)
              setIsCreating(true)
            }}
          >
            + Add Product
          </button>
          <button className="logout-btn" onClick={() => navigate('/shop')}>Visit Store</button>
        </div>
      </div>

      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon balance-icon">🛍️</div>
          <div className="stat-content">
            <p className="stat-label">Products</p>
            <h2 className="stat-value">{totalProducts}</h2>
            <p className="stat-change positive">{categories.length} categories</p>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon income-icon">📦</div>
          <div className="stat-content">
            <p className="stat-label">Orders</p>
            <h2 className="stat-value">{totalOrders}</h2>
            <p className="stat-change positive">Recent activity</p>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon expense-icon">💰</div>
          <div className="stat-content">
            <p className="stat-label">Total Sales</p>
            <h2 className="stat-value">₹{totalSales.toLocaleString('en-IN')}</h2>
            <p className="stat-change positive">All-time</p>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon savings-icon">🧾</div>
          <div className="stat-content">
            <p className="stat-label">Recent Orders</p>
            <h2 className="stat-value">{orders.slice(0,3).length}</h2>
            <p className="stat-change positive">Top recent orders</p>
          </div>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 420px', gap: 24 }}>
        <div>
          <div className="transactions-section">
            <div className="section-header">
              <h3>Product Catalog</h3>
              <a href="#" className="view-all" onClick={(e)=>{e.preventDefault(); navigate('/shop')}}>View Store</a>
            </div>

            <div className="products-grid" style={{ marginTop: 12 }}>
              {products.map((p) => (
                <div key={p.id} className="product-card">
                  <div className="product-image">{p.image}</div>
                  <div className="product-info">
                    <h4>{p.name}</h4>
                    <p className="category-text">{p.category}</p>
                    <div className="price-section">
                      <span className="current-price">₹{p.price.toLocaleString('en-IN')}</span>
                      <span className="original-price">₹{p.originalPrice.toLocaleString('en-IN')}</span>
                      <span className="discount-badge">{p.discount}% OFF</span>
                    </div>
                    <div style={{ marginTop: 8, display: 'flex', gap: 8 }}>
                      <button
                        className="action-btn"
                        onClick={() => {
                          setEditingProduct(p)
                          setShowEditModal(true)
                        }}
                      >
                        Edit
                      </button>

                      <button
                        className="action-btn"
                        onClick={() => {
                          if (confirm(`Delete product "${p.name}"? This cannot be undone.`)) {
                            dispatch(removeProduct(p.id))
                          }
                        }}
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div>
          <div className="transactions-section">
            <div className="section-header">
              <h3>Recent Orders</h3>
              <a href="#" className="view-all">View All</a>
            </div>

            <div style={{ marginTop: 12 }}>
              {orders.slice().reverse().slice(0,6).map((o) => (
                <div key={o.orderId} style={{ padding: 12, borderBottom: '1px solid #e2e8f0' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <div>
                      <strong>Order {o.orderId}</strong>
                      <div style={{ fontSize: 13, color: '#718096' }}>{new Date(o.createdAt).toLocaleString('en-IN')}</div>
                    </div>
                    <div style={{ textAlign: 'right' }}>
                      <div style={{ fontWeight: 700 }}>₹{o.total.toLocaleString('en-IN')}</div>
                      <div style={{ fontSize: 12 }}>{o.orderStatus}</div>
                      <div style={{ marginTop: 8 }}>
                        <button
                          className="action-btn"
                          onClick={() => {
                            setSelectedOrder(o)
                            setShowOrderModal(true)
                          }}
                        >
                          View Details
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
      {/* Edit / Add Product Modal */}
      {showEditModal && (
        <div className="modal-overlay">
          <div className="modal">
            <h3>{isCreating ? 'Add Product' : 'Edit Product'}</h3>
            <div style={{ display: 'grid', gap: 8 }}>
              <label>
                Name
                <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
              </label>
              <label>
                Category
                <input value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} />
              </label>
              <label>
                Price
                <input type="number" value={form.price} onChange={(e) => setForm({ ...form, price: Number(e.target.value) })} />
              </label>
              <label>
                Original Price
                <input type="number" value={form.originalPrice} onChange={(e) => setForm({ ...form, originalPrice: Number(e.target.value) })} />
              </label>
              <label>
                Discount
                <input type="number" value={form.discount} onChange={(e) => setForm({ ...form, discount: Number(e.target.value) })} />
              </label>
              <label>
                Description
                <textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
              </label>
              <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
                <button onClick={() => { setShowEditModal(false); setIsCreating(false); }} className="action-btn">Cancel</button>
                <button
                  onClick={() => {
                    if (isCreating) {
                      const newProd: Product = {
                        id: `p-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
                        name: form.name || 'Untitled',
                        category: form.category || 'Casual Wear',
                        price: form.price || 0,
                        originalPrice: form.originalPrice || form.price || 0,
                        discount: form.discount || 0,
                        image: '🆕',
                        description: form.description || '',
                        rating: 0,
                        reviews: 0,
                        sizes: ['S', 'M', 'L'],
                        colors: ['Default'],
                      }
                      dispatch(addProduct(newProd))
                    } else if (editingProduct) {
                      const updated: Product = {
                        ...editingProduct,
                        name: form.name,
                        category: form.category,
                        price: form.price,
                        originalPrice: form.originalPrice,
                        discount: form.discount,
                        description: form.description,
                      }
                      dispatch(updateProduct(updated))
                    }
                    setShowEditModal(false)
                    setIsCreating(false)
                  }}
                >
                  Save
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Order Details Modal */}
      {showOrderModal && selectedOrder && (
        <div className="modal-overlay">
          <div className="modal">
            <h3>Order {selectedOrder.orderId}</h3>
            <div style={{ fontSize: 13, color: '#4a5568' }}>{new Date(selectedOrder.createdAt).toLocaleString('en-IN')}</div>
            <div style={{ marginTop: 12 }}>
              {selectedOrder.items.map((it) => (
                <div key={it.id} style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0', borderBottom: '1px solid #edf2f7' }}>
                  <div>
                    <div style={{ fontWeight: 700 }}>{it.name}</div>
                    <div style={{ fontSize: 13, color: '#718096' }}>{it.selectedSize} • {it.selectedColor}</div>
                  </div>
                  <div>
                    <div>Qty: {it.quantity}</div>
                    <div>₹{(it.price * it.quantity).toLocaleString('en-IN')}</div>
                  </div>
                </div>
              ))}
            </div>
            <div style={{ marginTop: 12 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div style={{ fontWeight: 700 }}>Total: ₹{selectedOrder.total.toLocaleString('en-IN')}</div>
                <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                  <label style={{ fontSize: 13, color: '#4a5568' }}>Status</label>
                  <select
                    value={selectedOrder.orderStatus}
                    onChange={(e) => {
                      const newStatus = e.target.value as Order['orderStatus']
                      dispatch(setOrderStatus({ orderId: selectedOrder.orderId, status: newStatus }))
                      setSelectedOrder({ ...selectedOrder, orderStatus: newStatus })
                    }}
                  >
                    <option value="confirmed">confirmed</option>
                    <option value="processing">processing</option>
                    <option value="shipped">shipped</option>
                    <option value="delivered">delivered</option>
                    <option value="cancelled">cancelled</option>
                  </select>
                </div>
              </div>
            </div>
            <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 12, gap: 8 }}>
              <button onClick={() => setShowOrderModal(false)} className="action-btn">Close</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default Dashboard
