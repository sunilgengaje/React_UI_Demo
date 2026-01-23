// Image cell component to handle error state per image
type ProductImageCellProps = { image_api_url?: string; image_base64?: string; name: string; large?: boolean };
const ProductImageCell: React.FC<ProductImageCellProps> = ({ image_api_url, image_base64, name, large }) => {
    // Debug: log props on every render
    console.log('ProductImageCell props:', { image_api_url, image_base64, name, large });
  const [imgSrc, setImgSrc] = React.useState('/default-product.png');
  const apiBaseUrl = import.meta.env.VITE_API_BASE_URL || 'http://localhost:1111';
  const accessToken = localStorage.getItem('accessToken'); // Or get from Redux if needed

  React.useEffect(() => {
    if (image_base64) {
      setImgSrc(image_base64.startsWith('data:') ? image_base64 : `data:image/png;base64,${image_base64}`);
    } else if (image_api_url && accessToken) {
      // Debug log for troubleshooting
      console.log('ProductImageCell fetch:', {
        url: `${apiBaseUrl}${image_api_url}`,
        token: accessToken
      });
      fetch(`${apiBaseUrl}${image_api_url}`, {
        headers: { Authorization: `Bearer ${accessToken}` }
      })
        .then(res => {
          console.log('ProductImageCell fetch response:', {
            url: `${apiBaseUrl}${image_api_url}`,
            status: res.status,
            ok: res.ok
          });
          return res.ok ? res.blob() : null;
        })
        .then(blob => {
          if (blob) {
            setImgSrc(URL.createObjectURL(blob));
          } else {
            setImgSrc('/default-product.png');
          }
        })
        .catch((err) => {
          console.log('ProductImageCell fetch error:', err);
          setImgSrc('/default-product.png');
        });
    } else {
      setImgSrc('/default-product.png');
    }
  }, [image_api_url, image_base64, accessToken, apiBaseUrl]);

  return (
    <img
      src={imgSrc}
      alt={name}
      style={large
        ? { height: 120, width: 120, borderRadius: 10, objectFit: 'cover', background: '#f3f4f6', marginBottom: 12 }
        : { height: 40, width: 40, borderRadius: 6, objectFit: 'cover', background: '#f3f4f6' }
      }
      onError={() => setImgSrc('/default-product.png')}
    />
  );
};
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
import { addProductApi, getProducts } from '../api/products.api'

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
  // Local state for admin modals/forms
  const [showEditModal, setShowEditModal] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const sizeOptions = ['XS','S','M','L','XL','XXL','3XL','4XL','5XL','6XL','7XL','8XL','9XL','10XL','Free Size'];
  // State for product details modal
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [detailProduct, setDetailProduct] = useState<Product | null>(null);
  const navigate = useNavigate()
  const dispatch = useDispatch()
  const {
    data: productsResponse,
    refetch: refetchProducts,
    isFetching: productsLoading,
    isError: productsError,
  } = useQuery({
    queryKey: ['products'],
    queryFn: getProducts
  });
  // Support both Product[] and DynamicResponse
  let products: Product[] = [];
  if (Array.isArray(productsResponse)) {
    products = productsResponse;
  } else if (
    productsResponse &&
    typeof productsResponse === 'object' &&
    'data' in productsResponse &&
    Array.isArray((productsResponse as any).data)
  ) {
    products = (productsResponse as any).data;
  }





  const categories = useSelector((s: RootState) => s.products.categories)
  const orders = useSelector((s: RootState) => s.orders.orders)
  const user = useSelector((s: RootState) => s.auth.user)

  // Stats calculations (must be after products/orders are defined and assigned)
  const totalProducts = products.length;
  const totalOrders = orders.length;
  const totalSales = orders.reduce((sum: number, o: Order) => sum + (o.total || 0), 0);
  const pendingOrders = orders.filter(o => o.orderStatus === 'confirmed').length;
  const completedOrders = orders.filter(o => o.orderStatus === 'delivered').length;
  const cancelledOrders = orders.filter(o => o.orderStatus === 'cancelled').length;
  const avgOrderValue = totalOrders > 0 ? totalSales / totalOrders : 0;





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
    image: undefined as string | undefined // add image to form state
  });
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
      vendor: null,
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
      image: (product as any).image || undefined,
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
    let barcode = form.barcode?.trim();
    if (!barcode) {
      const catCode = (form.category || 'GENERIC').replace(/\s+/g, '').toUpperCase().slice(0, 8);
      const ts = Math.floor(Date.now() / 1000);
      const rand = Math.floor(1000 + Math.random() * 9000);
      barcode = `${catCode}-${ts}-${rand}`;
    }
    let sizes: string[] = [];
    let sizeQuantities: Record<string, number> = {};
    let setCount = 1;
    if (form.is_set) {
      sizes = form.sizes;
      setCount = form.setCount;
      sizeQuantities = {};
      sizes.forEach(size => {
        sizeQuantities[size] = setCount;
      });
    } else {
      sizeQuantities = form.sizeQuantities;
      sizes = Object.keys(sizeQuantities).filter(size => sizeQuantities[size] > 0);
      setCount = 1;
    }
    if (isCreating) {
      const newProduct = {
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
        vendor: form.vendor,
        image: form.image || null,
      };
      try {
        const created = await addProductApi(newProduct);
        setDownloadLabelProduct(created.data || created);
        setShowDownloadLabel(true);
        await refetchProducts();
      } catch (err: any) {
        alert('Failed to add product: ' + (err?.response?.data?.detail || err.message || err));
        return;
      }
    } else if (editingProduct) {
      dispatch(updateProduct({
        ...editingProduct,
        ...form,
        barcode,
        sizes,
        setCount,
        sizeQuantities,
      }));
    }
    setShowEditModal(false);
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
      image: undefined,
    });
  };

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

      {/* Print All Labels Section */}
      {activeTab === 'printLabels' && (
        <div className="admin-section">
          <PrintLabels />
        </div>
      )}

      {/* Products Section */}
      {activeTab === 'products' && (
        <div className="admin-section">

          <div className="section-header" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 16 }}>
            <h2>Product Management</h2>
            <div style={{ display: 'flex', gap: 10 }}>
              <button
                className="action-btn"
                onClick={async () => {
                  await refetchProducts();
                }}
                style={{ background: '#2563eb', color: '#fff', fontWeight: 600, borderRadius: 6, padding: '7px 18px', fontSize: 15, boxShadow: '0 1px 4px rgba(37,99,235,0.10)' }}
                title="Refresh product list"
              >
                ⟳ Refresh
              </button>
              <button
                className="action-btn"
                onClick={() => {
                  setForm({ vendor: null, name: '', category: 'Casual Wear', price: 0, originalPrice: 0, purchasePrice: 0, discount: 0, description: '', barcode: '', color: '#000000', is_set: false, sizes: [], setCount: 1, sizeQuantities: {}, image: undefined })
                  setEditingProduct(null)
                  setShowEditModal(true)
                  setIsCreating(true)
                }}
              >
                + Add Product
              </button>
            </div>
          </div>

          <div className="products-table">
            <table>
              <thead>
                <tr>
                  <th>Image</th>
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
                      <td>
                        <ProductImageCell image_api_url={(product as any).image_api_url} image_base64={(product as any).image_base64} name={product.name} />
                      </td>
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
                        <button
                          className="details-btn"
                          style={{ marginLeft: 6, background: '#f1f5f9', color: '#2563eb', border: '1px solid #2563eb', borderRadius: 5, padding: '4px 10px', fontWeight: 600, fontSize: 14, cursor: 'pointer' }}
                          onClick={async () => {
                            const apiBaseUrl = import.meta.env.VITE_API_BASE_URL || 'http://localhost:1111';
                            const token = localStorage.getItem('accessToken');
                            const headers = { Authorization: `Bearer ${token}` };
                            console.log('Details fetch token:', token);
                            console.log('Details fetch headers:', headers);
                            try {
                              const res = await fetch(`${apiBaseUrl}/api/products/${product.id}`, {
                                headers
                              });
                              console.log('Details fetch response status:', res.status);
                              const data = await res.json();
                              setDetailProduct(data.data);
                            } catch (e) {
                              setDetailProduct(product); // fallback
                            }
                            setShowDetailModal(true);
                          }}
                        >
                          Details
                        </button>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={6} style={{ textAlign: 'center', color: '#888' }}>
                      {productsLoading ? (
                        <span>Loading products...</span>
                      ) : productsError ? (
                        <span>Error loading products.</span>
                      ) : (
                        <>
                          No products found.<br />
                          <button
                            className="action-btn"
                            style={{ marginTop: 10, background: '#2563eb', color: '#fff', fontWeight: 600, borderRadius: 6, padding: '7px 18px', fontSize: 15, boxShadow: '0 1px 4px rgba(37,99,235,0.10)' }}
                            onClick={async () => {
                              await refetchProducts();
                            }}
                          >
                            ⟳ Try to reload
                          </button>
                        </>
                      )}
                    </td>
                  </tr>
                )}
                          {/* Product Details Modal */}
                          {showDetailModal && detailProduct && (
                            <div className="modal-overlay" onClick={() => setShowDetailModal(false)}>
                              <div className="modal" onClick={e => e.stopPropagation()} style={{ maxWidth: 420, padding: 24 }}>
                                <h2>Product Details</h2>
                                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', marginBottom: 16 }}>
                                <ProductImageCell image_api_url={(detailProduct as any)?.image_api_url} image_base64={(detailProduct as any)?.image_base64} name={detailProduct?.name || ''} large={true} />
                                  // Image cell component to handle error state per image
                                  <div style={{ fontWeight: 600, fontSize: 20 }}>{detailProduct.name}</div>
                                  <div style={{ color: '#64748b', fontSize: 15 }}>{detailProduct.category}</div>
                                </div>
                                <div style={{ marginBottom: 10 }}><strong>Category:</strong> {detailProduct.category}</div>
                                <div style={{ marginBottom: 10 }}><strong>Color:</strong> <span style={{ background: detailProduct.color, padding: '2px 10px', borderRadius: 6 }}>{detailProduct.color}</span></div>
                                <div style={{ marginBottom: 10 }}><strong>Purchase Price:</strong> {detailProduct.purchase_price}</div>
                                <div style={{ marginBottom: 10 }}><strong>Price:</strong> ${detailProduct.price}</div>
                                <div style={{ marginBottom: 10 }}><strong>Original Price:</strong> {detailProduct.original_price}</div>
                                <div style={{ marginBottom: 10 }}><strong>Discount:</strong> {detailProduct.discount}%</div>
                                <div style={{ marginBottom: 10 }}><strong>Barcode:</strong> {detailProduct.barcode}</div>
                                <div style={{ marginBottom: 10 }}><strong>Description:</strong> {detailProduct.description || 'N/A'}</div>
                                <div style={{ marginBottom: 10 }}><strong>Is Set:</strong> {detailProduct.is_set ? 'Yes' : 'No'}</div>
                                <div style={{ marginBottom: 10 }}><strong>Sizes:</strong> {Array.isArray(detailProduct.sizes) ? detailProduct.sizes.join(', ') : detailProduct.sizes}</div>
                                <div style={{ marginBottom: 10 }}><strong>Set Count:</strong> {detailProduct.set_count}</div>
                                <div style={{ marginBottom: 10 }}><strong>Size Quantities:</strong> {JSON.stringify(detailProduct.size_quantities)}</div>
                                <div style={{ marginBottom: 10 }}><strong>Vendor ID:</strong> {detailProduct.vendor_id}</div>
                                <div style={{ marginBottom: 10 }}><strong>Image URL:</strong> {detailProduct.image_url}</div>
                                <button className="cancel-btn" style={{ marginTop: 18 }} onClick={() => setShowDetailModal(false)}>Close</button>
                              </div>
                            </div>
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
                <span className="metric-value">{(products.reduce((sum: number, p: Product) => sum + (p.discount || 0), 0) / Math.max(totalProducts, 1)).toFixed(1)}%</span>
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
                            if (products.some((p: Product) => p.category === cat)) {
                              alert(`Cannot delete "${cat}" - it has ${products.filter((p: Product) => p.category === cat).length} product(s)`)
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
          <div className="modal" onClick={(e) => e.stopPropagation()} style={{ background: '#fff', borderRadius: 16, boxShadow: '0 8px 32px rgba(0,0,0,0.18)' }}>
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
                  style={{ width: 'auto', maxWidth: 340 }}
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
                    style={{ width: 140 }}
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
                    style={{ width: 140 }}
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
                    style={{ width: 140 }}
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
                  style={{ width: 140 }}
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
                  style={{ width: 340 }}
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
                            {/* Image Upload Section (below Tips) */}
                            <div className="form-group" style={{
                              background: '#f8fafc',
                              borderRadius: 12,
                              boxShadow: '0 2px 8px rgba(37,99,235,0.08)',
                              padding: '18px 18px 14px 18px',
                              margin: '18px 0 0 0',
                              maxWidth: 400,
                              display: 'flex',
                              flexDirection: 'column',
                              alignItems: 'flex-start',
                            }}>
                              <label style={{
                                fontWeight: 700,
                                fontSize: '1.08rem',
                                color: '#1e293b',
                                marginBottom: 10,
                                display: 'block',
                                letterSpacing: 0.2,
                                background: 'rgba(230,240,255,0.7)',
                                padding: '4px 10px',
                                borderRadius: 6,
                                boxShadow: '0 1px 4px rgba(37,99,235,0.07)'
                              }}>Product Image</label>
                              <div style={{ display: 'flex', alignItems: 'center', gap: 18, width: '100%' }}>
                                <input
                                  id="product-image-upload"
                                  type="file"
                                  accept="image/*"
                                  style={{ display: 'none' }}
                                  onChange={e => {
                                    const file = e.target.files && e.target.files[0];
                                    if (file) {
                                      const reader = new FileReader();
                                      reader.onload = ev => {
                                        setForm(f => ({ ...f, image: ev.target?.result as string }));
                                      };
                                      reader.readAsDataURL(file);
                                    }
                                  }}
                                />
                                <label htmlFor="product-image-upload" className="browse-btn" style={{
                                  display: 'inline-block',
                                  padding: '8px 22px',
                                  background: '#2563eb',
                                  color: '#fff',
                                  borderRadius: 6,
                                  cursor: 'pointer',
                                  fontWeight: 600,
                                  marginBottom: 0,
                                  marginRight: 10,
                                  fontSize: 16,
                                  boxShadow: '0 1px 4px rgba(37,99,235,0.10)'
                                }}>
                                  Browse
                                </label>
                                {form.image && (
                                  <img src={form.image} alt="Preview" style={{ height: 54, borderRadius: 8, border: '1.5px solid #2563eb', marginLeft: 8, boxShadow: '0 2px 8px rgba(37,99,235,0.10)' }} />
                                )}
                              </div>
                              {form.image && (
                                <div style={{ marginTop: 8, color: '#2563eb', fontWeight: 500, fontSize: 13 }}>
                                  Image selected
                                </div>
                              )}
                              {!form.image && (
                                <div style={{ marginTop: 8, color: '#64748b', fontSize: 13 }}>
                                  No image selected
                                </div>
                              )}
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