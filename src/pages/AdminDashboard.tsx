import React, { useState, useEffect, useRef } from 'react'
import Autocomplete from '@mui/material/Autocomplete'
import TextField from '@mui/material/TextField'
import PrintLabels from './PrintLabels';
import jsPDF from 'jspdf'
import Barcode from 'react-barcode'
// import BarcodeScannerComponent from 'react-qr-barcode-scanner'
import { useSelector, useDispatch } from 'react-redux'
import type { RootState } from '../app/store'
import { useNavigate } from 'react-router-dom'
import { logout } from '../features/auth/authSlice'
import './Dashboard.css'
import type { Product } from '../features/ecommerce/productSlice'
import { updateProduct, removeProduct } from '../features/ecommerce/productSlice'
import { addProduct as addProductApi, getProducts } from '../api/products.api'
import { useQuery } from '@tanstack/react-query'
import { setOrderStatus } from '../features/ecommerce/orderSlice'
import type { Order } from '../features/ecommerce/orderSlice'

// Example vendor options
const top100Films = [
  { label: 'Vendor A', year: 1994 },
  { label: 'Vendor B', year: 1972 },
  { label: 'Vendor C', year: 1974 },
  { label: 'Vendor D', year: 2008 },
  { label: 'Vendor E', year: 1957 },
  // ...add more vendors as needed
]

const AdminDashboard: React.FC = () => {
  // Bulk Buy modal state
  const [showBulkBuyModal, setShowBulkBuyModal] = useState(false);
  const [bulkBuyVendor, setBulkBuyVendor] = useState<any>(null);
  const [bulkBuyQuantities, setBulkBuyQuantities] = useState<{ [key: number]: number }>({});
  const navigate = useNavigate()
  const dispatch = useDispatch()
  const { data: products = [], refetch: refetchProducts } = useQuery({
    queryKey: ['products'],
    queryFn: getProducts
  })
  const categories = useSelector((s: RootState) => s.products.categories)
  const orders = useSelector((s: RootState) => s.orders.orders)
  const user = useSelector((s: RootState) => s.auth.user)

  // Stats calculations
  const totalProducts = products.length
  const totalOrders = orders.length
  const totalSales = orders.reduce((sum, o) => sum + (o.total || 0), 0)
  const pendingOrders = orders.filter(o => o.orderStatus === 'confirmed').length
  const completedOrders = orders.filter(o => o.orderStatus === 'delivered').length
  const cancelledOrders = orders.filter(o => o.orderStatus === 'cancelled').length
  const avgOrderValue = totalOrders > 0 ? totalSales / totalOrders : 0

  // Local state for admin modals/forms
  const [showEditModal, setShowEditModal] = useState(false)
  const [editingProduct, setEditingProduct] = useState<Product | null>(null)
  const sizeOptions = ['XS','S','M','L','XL','XXL','3XL','4XL','5XL','6XL','7XL','8XL','9XL','10XL','Free Size'];
  const [form, setForm] = useState({
    vendor: null as null | { label: string; year: number },
    name: '',
    category: '',
    price: 0,
    originalPrice: 0,
    purchasePrice: 0,
    discount: 0,
    description: '',
    barcode: '',
    color: '#000000',
    is_set: false,
    sizes: [] as string[], // for set mode: selected sizes
    setCount: 1, // for set mode: number of sets
    sizeQuantities: {} as Record<string, number>, // for non-set mode: {size: quantity}
  })

  // Vendor modal state and vendor list
  const [showVendorModal, setShowVendorModal] = useState(false)
  const [vendorForm, setVendorForm] = useState({
    vendorId: '',
    vendorName: '',
    mobileNumber: '',
    city: '',
    status: 'Active',
    gstNumber: '',
    panNumber: '',
    paymentMode: '',
    creditDays: '',
    openingBalance: '',
    products: [
      { productCategory: '', brandName: '' }
    ],
    remarks: '',
  })
  const [vendors, setVendors] = useState([
    {
      vendorId: 'V001',
      vendorName: 'Vendor A',
      mobileNumber: '9876543210',
      city: 'Mumbai',
      status: 'Active',
      gstNumber: '27ABCDE1234F1Z5',
      panNumber: 'ABCDE1234F',
      paymentMode: 'Cash',
      creditDays: '15',
      openingBalance: '10000',
      products: [
        { productCategory: 'Kurtis', brandName: 'BrandX' },
        { productCategory: 'Sarees', brandName: 'BrandY' }
      ],
      remarks: 'Trusted vendor',
    },
    {
      vendorId: 'V002',
      vendorName: 'Vendor B',
      mobileNumber: '9123456789',
      city: 'Delhi',
      status: 'Inactive',
      gstNumber: '',
      panNumber: '',
      paymentMode: 'UPI',
      creditDays: '30',
      openingBalance: '5000',
      products: [
        { productCategory: 'Tops', brandName: '' }
      ],
      remarks: '',
    },
  ])
  // Vendor add handler
  const handleAddVendor = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!vendorForm.vendorId.trim() || !vendorForm.vendorName.trim()) {
      alert('Please enter Vendor ID and Name')
      return
    }
    setVendors(prev => [...prev, { ...vendorForm }])
    setShowVendorModal(false)
    setVendorForm({
      vendorId: '',
      vendorName: '',
      mobileNumber: '',
      city: '',
      status: 'Active',
      gstNumber: '',
      panNumber: '',
      paymentMode: '',
      creditDays: '',
      openingBalance: '',
      products: [ { productCategory: '', brandName: '' } ],
      remarks: '',
    })
  }
    // For download label after create
    const [showDownloadLabel, setShowDownloadLabel] = useState(false)
    const [downloadLabelProduct, setDownloadLabelProduct] = useState<Product | null>(null)
    // Ref for barcode canvas
    const barcodeCanvasRef = useRef<HTMLCanvasElement>(null)
  const [isCreating, setIsCreating] = useState(false)
  const [showOrderModal, setShowOrderModal] = useState(false)
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null)
  const [activeTab, setActiveTab] = useState('overview');
  const [newCategory, setNewCategory] = useState('')
  const [showLabelModal, setShowLabelModal] = useState(false)
  const [labelProduct, setLabelProduct] = useState<Product | null>(null)
  const [allCategories, setAllCategories] = useState(categories)

  const handleEditProduct = (product: Product) => {
    setEditingProduct(product)
    setForm({
      vendor: (product as any).vendor || null,
      name: product.name,
      category: product.category,
      price: product.price,
      originalPrice: product.originalPrice,
      purchasePrice: product.purchasePrice || 0,
      discount: product.discount,
      description: product.description || '',
      barcode: product.barcode || '',
      color: product.color || '#000000',
      is_set: product.is_set || false,
      sizes: product.sizes || [],
      setCount: product.setCount || 1,
      sizeQuantities: product.sizeQuantities || {},
    })
    setShowEditModal(true)
    setIsCreating(false)
  }



  // Auto-generate barcode for add product, and update on category change (add mode only)
  useEffect(() => {
    if (showEditModal && isCreating) {
      setForm(f => ({ ...f, barcode: generateBarcode(f.category) }))
    }
    // eslint-disable-next-line
  }, [showEditModal, isCreating])

  // Regenerate barcode if category changes in add mode
  useEffect(() => {
    if (showEditModal && isCreating) {
      setForm(f => ({ ...f, barcode: generateBarcode(f.category) }))
    }
    // eslint-disable-next-line
  }, [form.category])

  // Helper to generate a unique barcode
  const generateBarcode = (category: string) => {
    const catCode = category.replace(/\s+/g, '').toUpperCase().slice(0, 8)
    const ts = Math.floor(Date.now() / 1000)
    const rand = Math.floor(1000 + Math.random() * 9000)
    return `${catCode}-${ts}-${rand}`
  }

  const handleSaveProduct = async () => {
    let barcode = form.barcode?.trim()
    if (!barcode) {
      const catCode = (form.category || 'GENERIC').replace(/\s+/g, '').toUpperCase().slice(0, 8)
      const ts = Math.floor(Date.now() / 1000)
      const rand = Math.floor(1000 + Math.random() * 9000)
      barcode = `${catCode}-${ts}-${rand}`
    }
    let sizes: string[] = [];
    let sizeQuantities: Record<string, number> = {};
    let setCount = 1;
    if (form.is_set) {
      sizes = form.sizes;
      setCount = form.setCount;
      // Each selected size counts as 1 per set, total quantity = sizes.length * setCount
      sizeQuantities = {};
      sizes.forEach(size => {
        sizeQuantities[size] = setCount;
      });
    } else {
      // Non-set: user enters quantity per size
      sizeQuantities = form.sizeQuantities;
      sizes = Object.keys(sizeQuantities).filter(size => sizeQuantities[size] > 0);
      setCount = 1;
    }
    if (isCreating) {
      const newProduct = {
        id: Date.now().toString(),
        name: form.name,
        category: form.category,
        price: form.price,
        originalPrice: form.originalPrice,
        purchasePrice: form.purchasePrice,
        discount: form.discount,
        description: form.description,
        barcode,
        color: form.color,
        is_set: form.is_set,
        sizes,
        setCount,
        sizeQuantities,
      }
      try {
        const created = await addProductApi(newProduct)
        setDownloadLabelProduct(created)
        setShowDownloadLabel(true)
        await refetchProducts()
      } catch (err) {
        alert('Failed to add product: ' + (err as Error).message)
        return
      }
    } else if (editingProduct) {
      dispatch(updateProduct({
        ...editingProduct,
        ...form,
        barcode,
        sizes,
        setCount,
        sizeQuantities,
      }))
    }
    setShowEditModal(false)
    setForm({
      vendor: null,
      name: '',
      category: '',
      price: 0,
      originalPrice: 0,
      purchasePrice: 0,
      discount: 0,
      description: '',
      barcode: '',
      color: '#000000',
      is_set: false,
      sizes: [],
      setCount: 1,
      sizeQuantities: {},
    })
  }

  const handleDeleteProduct = (id: string) => {
    if (confirm('Are you sure you want to delete this product?')) {
      dispatch(removeProduct(id))
    }
  }

  const handleUpdateOrderStatus = (order: Order, status: 'confirmed' | 'processing' | 'shipped' | 'delivered' | 'cancelled') => {
    dispatch(setOrderStatus({ orderId: order.orderId, status }))
    setShowOrderModal(false)
  }

  const handleLogout = () => {
    dispatch(logout())
    navigate('/login')
  }

  return (
    <div className="dashboard-container">
      {/* Header */}
      <div className="dashboard-header">
        <div className="header-left">
          <h1>Admin Dashboard</h1>
          <p className="header-subtitle">Welcome, {user?.email || 'Admin'} | Manage products, orders & system</p>
        </div>
        <div style={{ display: 'flex', gap: 12 }}>
          <button className="logout-btn" onClick={handleLogout}>
            Logout
          </button>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="stats-section">
        <div className="stat-card">
          <div className="stat-icon">📦</div>
          <div className="stat-content">
            <h3>Total Products</h3>
            <p className="stat-number">{totalProducts}</p>
            <small>Active in catalog</small>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon">📊</div>
          <div className="stat-content">
            <h3>Total Orders</h3>
            <p className="stat-number">{totalOrders}</p>
            <small>{pendingOrders} pending</small>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon">💰</div>
          <div className="stat-content">
            <h3>Total Sales</h3>
            <p className="stat-number">${totalSales.toFixed(2)}</p>
            <small>Revenue generated</small>
          </div>
        </div>
      </div>

      {/* Tab Navigation */}
      <div className="tab-navigation">
        <button
          className={`tab-btn ${activeTab === 'overview' ? 'active' : ''}`}
          onClick={() => setActiveTab('overview')}
        >
          📊 Overview
        </button>
        <button
          className={`tab-btn ${activeTab === 'vendors' ? 'active' : ''}`}
          onClick={() => setActiveTab('vendors')}
        >
          🏢 Vendors
        </button>
        <button
          className={`tab-btn ${activeTab === 'products' ? 'active' : ''}`}
          onClick={() => setActiveTab('products')}
        >
          📦 Products
        </button>
        <button
          className={`tab-btn ${activeTab === 'orders' ? 'active' : ''}`}
          onClick={() => setActiveTab('orders')}
        >
          📋 Orders
        </button>
        <button
          className={`tab-btn ${activeTab === 'users' ? 'active' : ''}`}
          onClick={() => setActiveTab('users')}
        >
          👥 Users
        </button>
        <button
          className={`tab-btn ${activeTab === 'analytics' ? 'active' : ''}`}
          onClick={() => setActiveTab('analytics')}
        >
          📈 Analytics
        </button>
        <button
          className={`tab-btn ${activeTab === 'settings' ? 'active' : ''}`}
          onClick={() => setActiveTab('settings')}
        >
          ⚙️ Settings
        </button>
        <button
          className={`tab-btn ${activeTab === 'printLabels' ? 'active' : ''}`}
          onClick={() => setActiveTab('printLabels')}
        >
          🏷️ Print All Labels
        </button>
        {/* Removed Sales tab */}
      </div>

      {/* Vendors Section */}
      {activeTab === 'vendors' && (
        <div className="admin-section">
          <h2>Vendor Management</h2>
          <div style={{ maxWidth: 900, margin: '0 auto', background: '#fff', borderRadius: 12, boxShadow: '0 2px 12px rgba(0,0,0,0.06)', padding: 24 }}>
            {/* Add Vendor Button */}
            <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: 16 }}>
              <button className="action-btn" onClick={() => setShowVendorModal(true)}>
                + Add Vendor
              </button>
            </div>
            {/* Vendor List Table */}
            <div style={{ marginBottom: 24 }}>
              <h3>Vendors List</h3>
              {vendors.length === 0 ? (
                <div style={{ color: '#888', margin: '12px 0' }}>No vendors found.</div>
              ) : (
                <div style={{ overflowX: 'auto', width: '100%' }}>
                  <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 14, minWidth: 1100 }}>
                    <thead>
                      <tr style={{ background: '#f3f4f6' }}>
                        <th style={{ padding: '10px 8px', minWidth: 60 }}>ID</th>
                        <th style={{ padding: '10px 8px', minWidth: 120 }}>Name</th>
                        <th style={{ padding: '10px 8px', minWidth: 110 }}>Mobile</th>
                        <th style={{ padding: '10px 8px', minWidth: 90 }}>City</th>
                        <th style={{ padding: '10px 8px', minWidth: 80 }}>Status</th>
                        <th style={{ padding: '10px 8px', minWidth: 120 }}>GST</th>
                        <th style={{ padding: '10px 8px', minWidth: 110 }}>PAN</th>
                        <th style={{ padding: '10px 8px', minWidth: 90 }}>Payment</th>
                        <th style={{ padding: '10px 8px', minWidth: 90 }}>Credit Days</th>
                        <th style={{ padding: '10px 8px', minWidth: 100 }}>Opening</th>
                        <th style={{ padding: '10px 8px', minWidth: 180 }}>Products</th>
                        <th style={{ padding: '10px 8px', minWidth: 120 }}>Remarks</th>
                        <th style={{ padding: '10px 8px', minWidth: 100 }}>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {vendors.map((v, idx) => (
                        <tr key={idx} style={{ borderBottom: '1px solid #eee' }}>
                          <td style={{ padding: '8px 6px' }}>{v.vendorId}</td>
                          <td style={{ padding: '8px 6px' }}>{v.vendorName}</td>
                          <td style={{ padding: '8px 6px' }}>{v.mobileNumber}</td>
                          <td style={{ padding: '8px 6px' }}>{v.city}</td>
                          <td style={{ padding: '8px 6px' }}>{v.status}</td>
                          <td style={{ padding: '8px 6px' }}>{v.gstNumber}</td>
                          <td style={{ padding: '8px 6px' }}>{v.panNumber}</td>
                          <td style={{ padding: '8px 6px' }}>{v.paymentMode}</td>
                          <td style={{ padding: '8px 6px' }}>{v.creditDays}</td>
                          <td style={{ padding: '8px 6px' }}>{v.openingBalance}</td>
                          <td style={{ padding: '8px 6px' }}>
                            {Array.isArray(v.products) && v.products.length > 0 ? (
                              <ul style={{ margin: 0, paddingLeft: 16 }}>
                                {v.products.map((p, i) => (
                                  <li key={i}>{p.productCategory}{p.brandName ? ` (${p.brandName})` : ''}</li>
                                ))}
                              </ul>
                            ) : null}
                          </td>
                          <td style={{ padding: '8px 6px' }}>{v.remarks}</td>
                          <td style={{ padding: '8px 6px' }}>
                            <button className="action-btn" style={{ fontSize: 13, padding: '4px 10px' }} onClick={() => {
                              setBulkBuyVendor({ ...v, idx });
                              setBulkBuyQuantities({});
                              setShowBulkBuyModal(true);
                            }}>
                              Bulk Buy
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
            {/* Bulk Buy Modal rendered outside table to avoid JSX tag mismatch */}
            {showBulkBuyModal && bulkBuyVendor && (
              <div className="modal-overlay" onClick={() => setShowBulkBuyModal(false)}>
                <div className="modal" onClick={e => e.stopPropagation()} style={{ maxWidth: 480 }}>
                  <h2>Bulk Buy from {bulkBuyVendor.vendorName}</h2>
                  <form onSubmit={e => {
                    e.preventDefault();
                    alert('Bulk buy order placed! (Demo only)\n' +
                      bulkBuyVendor.products
                        .map((p: any, i: number) =>
                          `${p.productCategory}${p.brandName ? ` (${p.brandName})` : ''}: ${bulkBuyQuantities[i] || 0}`
                        ).join('\n')
                    );
                    setShowBulkBuyModal(false);
                  }}>
                    <div style={{ marginBottom: 16 }}>
                      <strong>Select quantities for each product/brand:</strong>
                    </div>
                    {bulkBuyVendor.products.map((p: any, i: number) => (
                      <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 10 }}>
                        <span style={{ minWidth: 120 }}>{p.productCategory}{p.brandName ? ` (${p.brandName})` : ''}</span>
                        <input
                          type="number"
                          min={0}
                          value={bulkBuyQuantities[i] || ''}
                          onChange={e => {
                            const val = Math.max(0, Number(e.target.value));
                            setBulkBuyQuantities(q => ({ ...q, [i]: val }));
                          }}
                          style={{ width: 70 }}
                          placeholder="Qty"
                        />
                      </div>
                    ))}
                    <div className="modal-actions" style={{ marginTop: 18 }}>
                      <button type="submit" className="save-btn">Confirm Purchase</button>
                      <button type="button" className="cancel-btn" onClick={() => setShowBulkBuyModal(false)}>Cancel</button>
                    </div>
                  </form>
                </div>
              </div>
            )}
            {/* Vendor Registration Form Modal */}
            {showVendorModal && (
              <div className="modal-overlay" onClick={() => setShowVendorModal(false)}>
                <div className="modal" onClick={e => e.stopPropagation()} style={{ maxWidth: 540 }}>
                  <h2>Add New Vendor</h2>
                  <form onSubmit={handleAddVendor}>
                    {/* 1. Basic Details */}
                    <div className="form-group">
                      <label>Vendor ID *</label>
                      <input
                        type="text"
                        value={vendorForm.vendorId}
                        onChange={e => setVendorForm(f => ({ ...f, vendorId: e.target.value }))}
                        required
                        placeholder="e.g., V001"
                      />
                    </div>
                    <div className="form-group">
                      <label>Vendor Name *</label>
                      <input
                        type="text"
                        value={vendorForm.vendorName}
                        onChange={e => setVendorForm(f => ({ ...f, vendorName: e.target.value }))}
                        required
                        placeholder="e.g., ABC Wholesellers"
                      />
                    </div>
                    <div className="form-group">
                      <label>Mobile Number</label>
                      <input
                        type="text"
                        value={vendorForm.mobileNumber}
                        onChange={e => setVendorForm(f => ({ ...f, mobileNumber: e.target.value }))}
                        placeholder="e.g., 9876543210"
                      />
                    </div>
                    <div className="form-group">
                      <label>City</label>
                      <input
                        type="text"
                        value={vendorForm.city}
                        onChange={e => setVendorForm(f => ({ ...f, city: e.target.value }))}
                        placeholder="e.g., Mumbai"
                      />
                    </div>
                    <div className="form-group">
                      <label>Status</label>
                      <select value={vendorForm.status} onChange={e => setVendorForm(f => ({ ...f, status: e.target.value }))}>
                        <option value="Active">Active</option>
                        <option value="Inactive">Inactive</option>
                      </select>
                    </div>
                    {/* 2. Business & GST */}
                    <div className="form-group">
                      <label>GST Number</label>
                      <input
                        type="text"
                        value={vendorForm.gstNumber}
                        onChange={e => setVendorForm(f => ({ ...f, gstNumber: e.target.value }))}
                        placeholder="e.g., 27ABCDE1234F1Z5"
                      />
                    </div>
                    <div className="form-group">
                      <label>PAN Number</label>
                      <input
                        type="text"
                        value={vendorForm.panNumber}
                        onChange={e => setVendorForm(f => ({ ...f, panNumber: e.target.value }))}
                        placeholder="e.g., ABCDE1234F"
                      />
                    </div>
                    {/* 3. Payment & Credit */}
                    <div className="form-group">
                      <label>Payment Mode</label>
                      <select value={vendorForm.paymentMode} onChange={e => setVendorForm(f => ({ ...f, paymentMode: e.target.value }))}>
                        <option value="">-- Select --</option>
                        <option value="Cash">Cash</option>
                        <option value="UPI">UPI</option>
                        <option value="Bank">Bank</option>
                      </select>
                    </div>
                    <div className="form-group">
                      <label>Credit Days</label>
                      <select value={vendorForm.creditDays} onChange={e => setVendorForm(f => ({ ...f, creditDays: e.target.value }))}>
                        <option value="">-- Select --</option>
                        <option value="15">15</option>
                        <option value="30">30</option>
                        <option value="45">45</option>
                      </select>
                    </div>
                    <div className="form-group">
                      <label>Opening Balance</label>
                      <input
                        type="number"
                        value={vendorForm.openingBalance}
                        onChange={e => setVendorForm(f => ({ ...f, openingBalance: e.target.value }))}
                        placeholder="e.g., 10000"
                      />
                    </div>
                    {/* 4. Product Info - Dynamic List */}
                    <div className="form-group">
                      <label>Products & Brands</label>
                      {vendorForm.products.map((p, idx) => (
                        <div key={idx} style={{ display: 'flex', gap: 8, marginBottom: 8, alignItems: 'center' }}>
                          <select
                            value={p.productCategory}
                            onChange={e => {
                              const products = vendorForm.products.map((item, i) => i === idx ? { ...item, productCategory: e.target.value } : item)
                              setVendorForm(f => ({ ...f, products }))
                            }}
                          >
                            <option value="">-- Category --</option>
                            <option value="Kurtis">Kurtis</option>
                            <option value="Sarees">Sarees</option>
                            <option value="Tops">Tops</option>
                          </select>
                          <input
                            type="text"
                            value={p.brandName}
                            onChange={e => {
                              const products = vendorForm.products.map((item, i) => i === idx ? { ...item, brandName: e.target.value } : item)
                              setVendorForm(f => ({ ...f, products }))
                            }}
                            placeholder="Brand Name"
                            style={{ width: 120 }}
                          />
                          {vendorForm.products.length > 1 && (
                            <button type="button" className="remove-btn" onClick={() => {
                              setVendorForm(f => ({ ...f, products: f.products.filter((_, i) => i !== idx) }))
                            }}>✕</button>
                          )}
                        </div>
                      ))}
                      <button type="button" className="action-btn" style={{ marginTop: 4 }} onClick={() => setVendorForm(f => ({ ...f, products: [...f.products, { productCategory: '', brandName: '' }] }))}>
                        + Add Product
                      </button>
                    </div>
                    {/* 5. Notes */}
                    <div className="form-group">
                      <label>Remarks</label>
                      <textarea
                        value={vendorForm.remarks}
                        onChange={e => setVendorForm(f => ({ ...f, remarks: e.target.value }))}
                        rows={2}
                        placeholder="Quality, trust notes, etc."
                      />
                    </div>
                    <div className="modal-actions">
                      <button type="submit" className="save-btn">Add Vendor</button>
                      <button type="button" className="cancel-btn" onClick={() => setShowVendorModal(false)}>Cancel</button>
                    </div>
                  </form>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Print All Labels Section */}
      {activeTab === 'printLabels' && (
        <div className="admin-section">
          <PrintLabels />
        </div>
      )}

      {/* Products Section */}
      {activeTab === 'products' && (
        <div className="admin-section">
          <div className="section-header">
            <h2>Product Management</h2>
            <div style={{ display: 'flex', gap: 12 }}>
              <button
                className="action-btn"
                onClick={() => {
                  setForm({ name: '', category: 'Casual Wear', price: 0, originalPrice: 0, purchasePrice: 0, discount: 0, description: '', barcode: '', color: '#000000', is_set: false, sizes: [], setCount: 1, sizeQuantities: {}, vendor: null })
                  setEditingProduct(null)
                  setShowEditModal(true)
                  setIsCreating(true)
                }}
              >
                + Add Product
              </button>
            </div>
          </div>
          {/* Vendor Add Modal removed from Products section */}

          <div className="products-table">
            <table>
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Category</th>
                  <th>Price</th>
                  <th>Discount</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {Array.isArray(products) && products.length > 0 ? (
                  products.map((product) => (
                    <tr key={product.id}>
                      <td>{product.name}</td>
                      <td>{product.category}</td>
                      <td>${product.price}</td>
                      <td>{product.discount}%</td>
                      <td>
                        <button
                          className="edit-btn"
                          onClick={() => handleEditProduct(product)}
                        >
                          Edit
                        </button>
                        <button
                          className="delete-btn"
                          onClick={() => handleDeleteProduct(product.id)}
                        >
                          Delete
                        </button>
                        <button
                          className="print-btn"
                          onClick={() => {
                            setLabelProduct(product)
                            setShowLabelModal(true)
                          }}
                          style={{ marginLeft: 6 }}
                        >
                          Print Price Label
                        </button>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={5} style={{ textAlign: 'center', color: '#888' }}>
                      No products found.
                    </td>
                  </tr>
                )}
                    {/* Price Label Modal */}
                    {showLabelModal && labelProduct && (
                      <div className="modal-overlay" onClick={() => setShowLabelModal(false)}>
                        <div className="modal print-label-modal price-label-border" onClick={e => e.stopPropagation()} style={{ width: 350, textAlign: 'center' }}>
                          <h3>Price Label</h3>
                          <div style={{ margin: '12px 0' }}>
                            <strong>{labelProduct.name}</strong>
                            <div style={{ fontSize: 13, color: '#555' }}>{labelProduct.category}</div>
                          </div>
                          <div style={{ margin: '12px 0' }}>
                            <Barcode value={labelProduct.barcode || ''} width={2} height={60} displayValue format="CODE128" />
                          </div>
                          <div style={{ fontSize: 18, fontWeight: 600, margin: '12px 0' }}>
                            ${labelProduct.price}
                          </div>
                          <button className="save-btn" onClick={() => window.print()} style={{ marginRight: 8 }}>Print</button>
                          <button className="cancel-btn print-hide" onClick={() => setShowLabelModal(false)}>Close</button>
                        </div>
                      </div>
                    )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Orders Section */}
      {activeTab === 'orders' && (
        <div className="admin-section">
          <div className="section-header">
            <h2>Order Management</h2>
          </div>

          <div className="orders-table">
            <table>
              <thead>
                <tr>
                  <th>Order ID</th>
                  <th>Items</th>
                  <th>Total</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {orders.map((order) => (
                  <tr key={order.orderId}>
                    <td>{order.orderId}</td>
                    <td>{order.items?.length || 0}</td>
                    <td>${order.total?.toFixed(2) || '0.00'}</td>
                    <td>
                      <span className={`status-badge status-${order.orderStatus}`}>
                        {order.orderStatus}
                      </span>
                    </td>
                    <td>
                      <button
                        className="edit-btn"
                        onClick={() => {
                          setSelectedOrder(order)
                          setShowOrderModal(true)
                        }}
                      >
                        Update
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Users Section */}
      {activeTab === 'users' && (
        <div className="admin-section">
          <div className="section-header">
            <h2>User Management</h2>
            <button className="action-btn">
              + Add User
            </button>
          </div>
          <div className="users-table">
            <table>
              <thead>
                <tr>
                  <th>User ID</th>
                  <th>Email</th>
                  <th>Role</th>
                  <th>Orders</th>
                  <th>Total Spent</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>1</td>
                  <td>john@example.com</td>
                  <td><span className="role-badge user">User</span></td>
                  <td>5</td>
                  <td>$2,450.00</td>
                  <td>
                    <button className="edit-btn">Edit</button>
                    <button className="delete-btn">Remove</button>
                  </td>
                </tr>
                <tr>
                  <td>2</td>
                  <td>jane@example.com</td>
                  <td><span className="role-badge user">User</span></td>
                  <td>8</td>
                  <td>$3,890.00</td>
                  <td>
                    <button className="edit-btn">Edit</button>
                    <button className="delete-btn">Remove</button>
                  </td>
                </tr>
                <tr>
                  <td>3</td>
                  <td>mike@example.com</td>
                  <td><span className="role-badge user">User</span></td>
                  <td>3</td>
                  <td>$1,200.00</td>
                  <td>
                    <button className="edit-btn">Edit</button>
                    <button className="delete-btn">Remove</button>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Analytics Section */}
      {activeTab === 'analytics' && (
        <div className="admin-section">
          <h2>Sales Analytics & Reports</h2>
          <div className="analytics-grid">
            <div className="analytics-card">
              <h3>Sales Overview</h3>
              <div className="metric">
                <span className="metric-label">Total Revenue:</span>
                <span className="metric-value">${totalSales.toFixed(2)}</span>
              </div>
              <div className="metric">
                <span className="metric-label">Average Order Value:</span>
                <span className="metric-value">${avgOrderValue.toFixed(2)}</span>
              </div>
              <div className="metric">
                            <div className="modal-actions">
                              <button type="submit" className="save-btn">
                                {isCreating ? 'Create Product' : 'Update Product'}
                              </button>
                              <button
                                type="button"
                                className="cancel-btn"
                                onClick={() => setShowEditModal(false)}
                              >
                                Cancel
                              </button>
                            </div>
                <span className="metric-label">Delivered:</span>
                <span className="metric-value">{completedOrders}</span>
              </div>
              <div className="metric">
                <span className="metric-label">Cancelled:</span>
                <span className="metric-value">{cancelledOrders}</span>
              </div>
            </div>

            <div className="analytics-card">
              <h3>Product Insights</h3>
              <div className="metric">
                <span className="metric-label">Total Products:</span>
                <span className="metric-value">{totalProducts}</span>
              </div>
              <div className="metric">
                <span className="metric-label">Categories:</span>
                <span className="metric-value">{categories.length}</span>
              </div>
              <div className="metric">
                <span className="metric-label">Avg Discount:</span>
                <span className="metric-value">{(products.reduce((sum, p) => sum + p.discount, 0) / Math.max(totalProducts, 1)).toFixed(1)}%</span>
              </div>
            </div>

            <div className="analytics-card">
              <h3>Performance Metrics</h3>
              <div className="metric">
                <span className="metric-label">Conversion Rate:</span>
                <span className="metric-value">24.5%</span>
              </div>
              <div className="metric">
                <span className="metric-label">Customer Retention:</span>
                <span className="metric-value">68.3%</span>
              </div>
              <div className="metric">
                <span className="metric-label">Avg Satisfaction:</span>
                <span className="metric-value">4.6/5.0</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Settings Section */}
      {activeTab === 'settings' && (
        <div className="admin-section">
          <h2>System Settings</h2>
          <div className="settings-grid">
            <div className="settings-card">
              <h3>📂 Category Management</h3>
              <div className="category-management">
                <div className="add-category">
                  <input
                    type="text"
                    placeholder="e.g., Formal Wear, Accessories, Footwear"
                    value={newCategory}
                    onChange={(e) => setNewCategory(e.target.value)}
                  />
                  <button
                    className="action-btn"
                    onClick={() => {
                      if (newCategory.trim() && !allCategories.includes(newCategory)) {
                        setAllCategories([...allCategories, newCategory])
                        setNewCategory('')
                      } else if (allCategories.includes(newCategory)) {
                        alert('This category already exists')
                      } else {
                        alert('Please enter a category name')
                      }
                    }}
                  >
                    + Add Category
                  </button>
                </div>
                <small className="hint" style={{ marginTop: '8px', display: 'block' }}>Add new product categories to organize your catalog</small>

                <div className="categories-list" style={{ marginTop: '16px' }}>
                  <h4>Existing Categories ({allCategories.length})</h4>
                  <div className="category-badges">
                    {allCategories.map((cat, idx) => (
                      <div key={idx} className="category-badge-item">
                        <span>{cat}</span>
                        <button
                          className="remove-btn"
                          onClick={() => {
                            if (products.some(p => p.category === cat)) {
                              alert(`Cannot delete "${cat}" - it has ${products.filter(p => p.category === cat).length} product(s)`)
                            } else {
                              setAllCategories(allCategories.filter(c => c !== cat))
                            }
                          }}
                        >
                          ✕
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            <div className="settings-card">
              <h3>Store Configuration</h3>
              <div className="setting-item">
                <label>Store Name</label>
                <input type="text" defaultValue="Financial App Store" />
              </div>
              <div className="setting-item">
                <label>Store Email</label>
                <input type="email" defaultValue="store@financial-app.com" />
              </div>
              <div className="setting-item">
                <label>Store Phone</label>
                <input type="text" defaultValue="+1 (555) 123-4567" />
              </div>
              <button className="save-btn" style={{ marginTop: 'auto' }}>💾 Save Changes</button>
            </div>

            <div className="settings-card">
              <h3>Notification Settings</h3>
              <div className="setting-toggle">
                <label>Email Notifications</label>
                <input type="checkbox" defaultChecked />
              </div>
              <div className="setting-toggle">
                <label>Order Alerts</label>
                <input type="checkbox" defaultChecked />
              </div>
              <div className="setting-toggle">
                <label>Low Stock Warnings</label>
                <input type="checkbox" defaultChecked />
              </div>
              <button className="save-btn" style={{ marginTop: 'auto' }}>💾 Save Preferences</button>
            </div>

            <div className="settings-card">
              <h3>Security Settings</h3>
              <div className="setting-item">
                <label>Current Password</label>
                <input type="password" />
              </div>
              <div className="setting-item">
                <label>New Password</label>
                <input type="password" />
              </div>
              <div className="setting-item">
                <label>Confirm Password</label>
                <input type="password" />
              </div>
              <button className="save-btn" style={{ marginTop: 'auto' }}>🔐 Update Password</button>
            </div>

            <div className="settings-card">
              <h3>Advanced Options</h3>
              <div className="setting-item">
                <label>Tax Rate (%)</label>
                <input type="number" defaultValue="10" step="0.1" />
              </div>
              <div className="setting-item">
                <label>Shipping Cost</label>
                <input type="number" defaultValue="50" />
              </div>
              <div className="setting-item">
                <label>Free Shipping Above</label>
                <input type="number" defaultValue="500" />
              </div>
              <button className="save-btn" style={{ marginTop: 'auto' }}>⚙️ Update Configuration</button>
            </div>
          </div>
        </div>
      )}

      {/* Overview Section */}
      {activeTab === 'overview' && (
        <div className="admin-section">
          <h2>Dashboard Overview</h2>
          <div className="overview-grid">
            <div className="overview-card">
              <h3>Quick Stats</h3>
              <ul>
                <li>Total Products: <strong>{totalProducts}</strong></li>
                <li>Active Orders: <strong>{totalOrders}</strong></li>
                <li>Pending Orders: <strong>{pendingOrders}</strong></li>
                <li>Total Revenue: <strong>${totalSales.toFixed(2)}</strong></li>
              </ul>
            </div>
            <div className="overview-card">
              <h3>System Info</h3>
              <ul>
                <li>Admin User: <strong>{user?.email}</strong></li>
                <li>Total Categories: <strong>{categories.length}</strong></li>
                <li>Completed Orders: <strong>{orders.filter(o => o.orderStatus === 'delivered').length}</strong></li>
                <li>Cancelled Orders: <strong>{orders.filter(o => o.orderStatus === 'cancelled').length}</strong></li>
              </ul>
            </div>
          </div>
        </div>
      )}

      {/* Edit Product Modal */}
      {showEditModal && (
        <div className="modal-overlay" onClick={() => setShowEditModal(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <h2>{isCreating ? 'Add New Product' : 'Edit Product'}</h2>
            <p className="modal-subtitle">{isCreating ? 'Create a new product and add it to your catalog' : 'Update the product information'}</p>
            <form
              onSubmit={(e) => {
                e.preventDefault()
                if (!form.vendor) {
                  alert('Please select a vendor')
                  return
                }
                if (!form.name.trim()) {
                  alert('Please enter a product name')
                  return
                }
                if (form.price <= 0) {
                  alert('Price must be greater than 0')
                  return
                }
                handleSaveProduct()
              }}
            >
              {/* Vendor Select (MUI Autocomplete) */}
              <div className="form-group">
                <label>Vendor *</label>
                <Autocomplete
                  disablePortal
                  options={top100Films}
                  value={form.vendor}
                  onChange={(_, newValue) => setForm(f => ({ ...f, vendor: newValue }))}
                  sx={{ width: 300, marginBottom: 2 }}
                  renderInput={(params) => <TextField {...params} label="Vendor" required />}
                />
                <small className="hint">Select the wholeseller/vendor you are buying from</small>
              </div>
              <div className="form-group">
                <label>Product Name *</label>
                <input
                  type="text"
                  placeholder="e.g., Casual Summer Dress, Premium Cotton T-Shirt"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  required
                />
                <small className="hint">Enter a descriptive product name (50 chars max recommended)</small>
              </div>

              <div className="form-group">
                <label>Category *</label>
                <select
                  value={form.category}
                  onChange={(e) => setForm({ ...form, category: e.target.value })}
                  required
                >
                  <option value="">-- Select a Category --</option>
                  {allCategories.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
                <small className="hint">Select the appropriate category. Use Settings to manage categories.</small>
              </div>


              <div className="form-row">
                <div className="form-group">
                  <label>Price (Current) *</label>
                  <input
                    type="number"
                    placeholder="e.g., 1299"
                    value={form.price}
                    onChange={(e) => setForm({ ...form, price: Number(e.target.value) })}
                    required
                    min="1"
                    step="0.01"
                  />
                  <small className="hint">Current selling price (in your currency)</small>
                </div>
                <div className="form-group">
                  <label>Original Price</label>
                  <input
                    type="number"
                    placeholder="e.g., 2499"
                    value={form.originalPrice}
                    onChange={(e) => setForm({ ...form, originalPrice: Number(e.target.value) })}
                    min="0"
                    step="0.01"
                  />
                  <small className="hint">Price before discount (for display only)</small>
                </div>
                <div className="form-group">
                  <label>Purchase Price</label>
                  <input
                    type="number"
                    placeholder="e.g., 1000"
                    value={form.purchasePrice}
                    onChange={(e) => setForm({ ...form, purchasePrice: Number(e.target.value) })}
                    min="0"
                    step="0.01"
                  />
                  <small className="hint">Purchase price (cost to you)</small>
                </div>
              </div>

              <div className="form-group">
                <label>Discount Percentage</label>
                <input
                  type="number"
                  placeholder="e.g., 20"
                  value={form.discount}
                  onChange={(e) => setForm({ ...form, discount: Number(e.target.value) })}
                  min="0"
                  max="100"
                  step="0.1"
                />
                <small className="hint">Discount percentage (0-100). Auto-calculated if original price is set.</small>
              </div>


              <div className="form-group">
                <label>Description</label>
                <textarea
                  placeholder="e.g., Lightweight and comfortable summer dress perfect for casual outings. Made from breathable fabric, ideal for warm weather. Features adjustable straps and a flattering fit."
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  rows={4}
                />
                <small className="hint">Provide detailed information about the product (200 chars recommended)</small>
              </div>

              <div className="form-group">
                <label>Color</label>
                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  <input
                    type="color"
                    value={form.color || '#000000'}
                    onChange={e => setForm({ ...form, color: e.target.value })}
                    style={{ width: 40, height: 40, border: 'none', background: 'none', cursor: 'pointer', borderRadius: 8, boxShadow: '0 1px 4px rgba(0,0,0,0.08)' }}
                  />
                  <span style={{ fontSize: 15, color: '#334155', fontWeight: 500 }}>{form.color || '#000000'}</span>
                </div>
                <small className="hint">Pick a color for the product (for display or filtering)</small>
              </div>

              <div className="form-group">
                <label>Sizes & Quantity</label>
                {form.is_set ? (
                  <>
                    <div style={{ marginBottom: 8 }}>
                      <span style={{ fontWeight: 500 }}>Select Sizes for Set:</span>
                    </div>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 12 }}>
                      {sizeOptions.map(size => (
                        <button
                          key={size}
                          type="button"
                          className={form.sizes.includes(size) ? 'size-btn selected' : 'size-btn'}
                          style={{
                            padding: '6px 14px',
                            borderRadius: 6,
                            border: form.sizes.includes(size) ? '2px solid #2563eb' : '1px solid #ccc',
                            background: form.sizes.includes(size) ? '#e0e7ff' : '#fff',
                            color: form.sizes.includes(size) ? '#1e293b' : '#222',
                            fontWeight: 500,
                            cursor: 'pointer',
                          }}
                          onClick={() => {
                            setForm(f => f.sizes.includes(size)
                              ? { ...f, sizes: f.sizes.filter(s => s !== size) }
                              : { ...f, sizes: [...f.sizes, size] }
                            )
                          }}
                        >
                          {size}
                        </button>
                      ))}
                    </div>
                    <div style={{ marginBottom: 8 }}>
                      <label>Set Count: </label>
                      <input
                        type="number"
                        min={1}
                        value={form.setCount}
                        onChange={e => setForm({ ...form, setCount: Math.max(1, Number(e.target.value)) })}
                        style={{ width: 60, marginLeft: 8 }}
                      />
                      <span style={{ marginLeft: 12, color: '#555' }}>
                        Total Quantity: <strong>{form.sizes.length * form.setCount}</strong>
                      </span>
                    </div>
                    <small className="hint">Select sizes for the set. 1 set = 1 of each selected size. Set count multiplies total quantity.</small>
                  </>
                ) : (
                  <>
                    <div style={{ marginBottom: 8 }}>
                      <span style={{ fontWeight: 500 }}>Enter Quantity for Each Size:</span>
                    </div>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 16, justifyContent: 'flex-start', alignItems: 'stretch' }}>
                      {sizeOptions.map(size => (
                        <div key={size} style={{
                          display: 'flex',
                          flexDirection: 'column',
                          alignItems: 'center',
                          justifyContent: 'center',
                          background: '#f8fafc',
                          borderRadius: 12,
                          boxShadow: '0 2px 8px rgba(37,99,235,0.08)',
                          padding: '10px 6px 12px 6px',
                          minWidth: 70,
                          maxWidth: 80,
                          margin: '0 12px 16px 0',
                        }}>
                          <span style={{ fontWeight: 700, color: '#2563eb', fontSize: 15, marginBottom: 6, letterSpacing: 1 }}>{size}</span>
                          <input
                            type="number"
                            min={0}
                            value={(form.sizeQuantities && form.sizeQuantities[size]) || 0}
                            onChange={e => {
                              const val = Math.max(0, Number(e.target.value));
                              setForm(f => ({
                                ...f,
                                sizeQuantities: {
                                  ...(f.sizeQuantities || {}),
                                  [size]: val
                                }
                              }))
                            }}
                            style={{
                              width: 40,
                              height: 28,
                              textAlign: 'center',
                              fontSize: 16,
                              fontWeight: 600,
                              border: '1.2px solid #2563eb',
                              borderRadius: 8,
                              background: '#fff',
                              color: '#1e293b',
                              outline: 'none',
                              boxShadow: '0 1px 3px rgba(37,99,235,0.04)',
                              transition: 'border 0.2s',
                              marginTop: 4,
                            }}
                          />
                        </div>
                      ))}
                    </div>
                    <div style={{ marginTop: 8, color: '#555' }}>
                      Total Quantity: <strong>{Object.values(form.sizeQuantities || {}).reduce((a, b) => a + (b || 0), 0)}</strong>
                    </div>
                    <small className="hint">Set quantity for each size individually. Only sizes with quantity &gt; 0 will be included.</small>
                  </>
                )}
              </div>

              <div className="form-group">
                <label>
                  <input
                    type="checkbox"
                    checked={form.is_set}
                    onChange={e => setForm({ ...form, is_set: e.target.checked })}
                  />{' '}
                  Is Set Product?
                </label>
                <small className="hint">Check if this product is a set (multi-size/color set)</small>
              </div>


              <div className="form-group">
                <label>Barcode</label>
                <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                  <input
                    type="text"
                    value={form.barcode}
                    readOnly
                    style={{ background: '#f5f5f5', fontWeight: 600 }}
                  />
                  {/* Barcode SVG for UI, Canvas for PDF */}
                  {form.barcode ? (
                    <Barcode value={form.barcode} width={1.5} height={40} displayValue={false} />
                  ) : (
                    <span style={{ color: '#aaa', fontSize: 12 }}>Generating barcode…</span>
                  )}
                  {/* Hidden canvas for PDF export */}
                  <canvas ref={barcodeCanvasRef} style={{ display: 'none' }} width={180} height={40} />
                </div>
                <small className="hint">Barcode is auto-generated and unique for each product</small>
              </div>
                                  {/* Download Price Label Modal (after create) */}
                                  {showDownloadLabel && downloadLabelProduct && (
                                    <div className="modal-overlay" onClick={() => setShowDownloadLabel(false)}>
                                      <div className="modal" onClick={e => e.stopPropagation()} style={{ width: 350, textAlign: 'center' }}>
                                        <h3>Download Price Label</h3>
                                        <div style={{ margin: '12px 0' }}>
                                          <strong>{downloadLabelProduct.name}</strong>
                                          <div style={{ fontSize: 13, color: '#555' }}>{downloadLabelProduct.category}</div>
                                        </div>
                                        <div style={{ margin: '12px 0' }}>
                                          {downloadLabelProduct.barcode ? (
                                            <Barcode value={downloadLabelProduct.barcode} width={2} height={60} displayValue format="CODE128" />
                                          ) : (
                                            <span style={{ color: '#aaa', fontSize: 12 }}>Generating barcode…</span>
                                          )}
                                        </div>
                                        <div style={{ fontSize: 18, fontWeight: 600, margin: '12px 0' }}>
                                          ${downloadLabelProduct.price}
                                        </div>
                                        <button className="save-btn" onClick={async () => {
                                          // Render barcode to canvas for PDF
                                          const canvas = barcodeCanvasRef.current
                                          if (canvas && downloadLabelProduct) {
                                            // Dynamically import JsBarcode to render to canvas
                                            const JsBarcode = (await import('jsbarcode')).default
                                            // Clear canvas before drawing
                                            const ctx = canvas.getContext('2d')
                                            if (ctx) ctx.clearRect(0, 0, canvas.width, canvas.height)
                                            // Draw barcode
                                            JsBarcode(canvas, downloadLabelProduct.barcode || '', { width: 2, height: 40, displayValue: false })
                                            // Wait a tick to ensure canvas is rendered
                                            await new Promise(res => setTimeout(res, 100))
                                            const doc = new jsPDF({ unit: 'pt', format: [220, 140] })
                                            // Draw all details
                                            doc.setFontSize(14)
                                            doc.text(downloadLabelProduct.name, 16, 24)
                                            doc.setFontSize(10)
                                            doc.text(downloadLabelProduct.category, 16, 40)
                                            // Add barcode image from canvas
                                            const image64 = canvas.toDataURL('image/png')
                                            doc.addImage(image64, 'PNG', 16, 48, 180, 40)
                                            doc.setFontSize(16)
                                            doc.text(`$${downloadLabelProduct.price}`, 16, 110)
                                            doc.save(`${downloadLabelProduct.name}-label.pdf`)
                                          }
                                        }} style={{ marginRight: 8 }}>Download</button>
                                        <button className="save-btn print-hide" style={{ marginRight: 8 }} onClick={() => {
                                          window.print();
                                        }}>Print</button>
                                        <button className="cancel-btn print-hide" onClick={() => setShowDownloadLabel(false)}>Close</button>
                                      </div>
                                    </div>
                                  )}
                            <div className="form-group info-box">
                              <strong>💡 Tips:</strong>
                              <ul>
                                <li>Use clear, descriptive product names</li>
                                <li>Set both current and original prices for discount display</li>
                                <li>Add detailed descriptions to improve SEO and customer understanding</li>
                                <li>Organize products into proper categories</li>
                              </ul>
                            </div>
                            <div className="modal-actions">
                              <button type="submit" className="save-btn">
                                {isCreating ? 'Create Product' : 'Update Product'}
                              </button>
                              <button
                                type="button"
                                className="cancel-btn"
                                onClick={() => setShowEditModal(false)}
                              >
                                Cancel
                              </button>
                            </div>
                          </form>
                        </div>
                      </div>

                    )}

      {/* Update Order Modal */}

      {/* Update Order Modal */}
      {showOrderModal && selectedOrder && (
        <div className="modal-overlay" onClick={() => setShowOrderModal(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <h2>Update Order Status</h2>
            <p>Order ID: {selectedOrder.orderId}</p>
            <p>Current Status: <strong>{selectedOrder.orderStatus}</strong></p>
            <div className="order-actions">
              {['confirmed', 'processing', 'shipped', 'delivered', 'cancelled'].map((status) => (
                <button
                  key={status}
                  className={`status-btn ${selectedOrder.orderStatus === status ? 'active' : ''}`}
                  onClick={() => handleUpdateOrderStatus(selectedOrder, status as 'confirmed' | 'processing' | 'shipped' | 'delivered' | 'cancelled')}
                >
                  {status.charAt(0).toUpperCase() + status.slice(1)}
                </button>
              ))}
            </div>
            <button
              className="cancel-btn"
              onClick={() => setShowOrderModal(false)}
              style={{ marginTop: '20px', width: '100%' }}
            >
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

export default AdminDashboard