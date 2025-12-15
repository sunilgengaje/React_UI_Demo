import React from 'react'
import { useSelector } from 'react-redux'
import type { RootState } from '../app/store'
import { useNavigate } from 'react-router-dom'
import '../styles/OrderReceipt.css'

interface InvoiceSettings {
  businessName: string;
  owner: string;
  phone: string;
  gstin: string;
  address: string;
  ccst: number;
  sgst: number;
  logoUrl?: string;
  signatureUrl?: string;
  stampUrl?: string;
}

function getInvoiceSettings(): InvoiceSettings | null {
  try {
    const raw = localStorage.getItem('invoiceSettings');
    if (!raw) return null;
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

const OrderReceipt: React.FC = () => {
  const navigate = useNavigate()

  const { currentOrder } = useSelector((s: RootState) => s.orders)
  const invoiceSettings = getInvoiceSettings();

  if (!currentOrder) {
    return (
      <div className="receipt-empty">
        <p>No order found. Please place an order first.</p>
        <button onClick={() => navigate('/shop')}>Back to Shop</button>
      </div>
    )
  }

  const handlePrintReceipt = () => {
    window.print()
  }

  const handleDownloadReceipt = () => {
    const receiptContent = `
ORDER RECEIPT
=================================
Order ID: ${currentOrder.orderId}
Order Date: ${new Date(currentOrder.createdAt).toLocaleString('en-IN')}
Estimated Delivery: ${new Date(currentOrder.estimatedDelivery).toLocaleDateString('en-IN')}

SHIPPING ADDRESS
---------------------------------
${currentOrder.shippingAddress.name}
${currentOrder.shippingAddress.street}
${currentOrder.shippingAddress.city}, ${currentOrder.shippingAddress.state} ${currentOrder.shippingAddress.zipCode}
Phone: ${currentOrder.shippingAddress.phone}

ORDER ITEMS
---------------------------------
${currentOrder.items
      .map((item) => `${item.name} x${item.quantity} - ₹${(item.price * item.quantity).toLocaleString('en-IN')}`)
      .join('\n')}

ORDER SUMMARY
---------------------------------
Subtotal: ₹${currentOrder.subtotal.toLocaleString('en-IN')}
Tax (18% GST): ₹${currentOrder.tax.toLocaleString('en-IN')}
Shipping: ${currentOrder.shipping === 0 ? 'FREE' : `₹${currentOrder.shipping}`}
TOTAL: ₹${currentOrder.total.toLocaleString('en-IN')}

PAYMENT METHOD
---------------------------------
${currentOrder.paymentMethod}

ORDER STATUS
---------------------------------
${currentOrder.orderStatus.toUpperCase()}

Thank you for your purchase!
    `

    const element = document.createElement('a')
    element.setAttribute('href', 'data:text/plain;charset=utf-8,' + encodeURIComponent(receiptContent))
    element.setAttribute('download', `Receipt-${currentOrder.orderId}.txt`)
    element.style.display = 'none'
    document.body.appendChild(element)
    element.click()
    document.body.removeChild(element)
  }

  return (
    <div className="receipt-container" style={{ maxWidth: 700, margin: '32px auto', background: '#fff', borderRadius: 16, boxShadow: '0 4px 32px #0002', padding: 0, fontFamily: 'Inter, Segoe UI, Arial, sans-serif', border: '1px solid #e0e0e0' }}>
      {/* Receipt Actions */}
      <div className="receipt-actions" style={{ display: 'flex', justifyContent: 'flex-end', gap: 12, padding: '24px 32px 0 32px' }}>
        <button className="print-btn" style={{ background: '#1976d2', color: '#fff', border: 'none', borderRadius: 6, padding: '8px 20px', fontWeight: 600, fontSize: 15, cursor: 'pointer' }} onClick={handlePrintReceipt}>
          🖨️ Print Receipt
        </button>
        <button className="download-btn" style={{ background: '#43a047', color: '#fff', border: 'none', borderRadius: 6, padding: '8px 20px', fontWeight: 600, fontSize: 15, cursor: 'pointer' }} onClick={handleDownloadReceipt}>
          📥 Download Receipt
        </button>
        <button className="back-btn" style={{ background: '#eee', color: '#333', border: 'none', borderRadius: 6, padding: '8px 20px', fontWeight: 600, fontSize: 15, cursor: 'pointer' }} onClick={() => navigate('/shop')}>
          Continue Shopping
        </button>
      </div>

      {/* Receipt Document */}
      <div className="receipt-document" style={{ padding: 32 }}>
        <div className="receipt-header" style={{ borderBottom: '1px solid #e0e0e0', marginBottom: 24, paddingBottom: 16 }}>
          <div className="order-success" style={{ color: '#43a047', fontWeight: 700, fontSize: 18, marginBottom: 8 }}>✅ Order Confirmed</div>
          {/* Dynamically render invoice settings */}
          {invoiceSettings && (
            <div style={{ display: 'flex', alignItems: 'center', gap: 20, marginBottom: 8 }}>
              {invoiceSettings.logoUrl && (
                <img src={invoiceSettings.logoUrl} alt="Logo" style={{ height: 56, borderRadius: 8, border: '1px solid #e0e0e0', background: '#fff', boxShadow: '0 2px 8px #0001' }} />
              )}
              <div style={{ flex: 1 }}>
                <div style={{ fontWeight: 800, fontSize: 24, color: '#222', letterSpacing: 0.5 }}>{invoiceSettings.businessName}</div>
                <div style={{ fontSize: 15, color: '#444', margin: '2px 0 2px 0' }}>{invoiceSettings.address}</div>
                <div style={{ fontSize: 14, color: '#666' }}>GSTIN: {invoiceSettings.gstin} &nbsp;|&nbsp; Owner: {invoiceSettings.owner} &nbsp;|&nbsp; Phone: {invoiceSettings.phone}</div>
                <div style={{ fontSize: 14, color: '#666' }}>CCST: {invoiceSettings.ccst}% &nbsp;|&nbsp; SGST: {invoiceSettings.sgst}%</div>
              </div>
            </div>
          )}
          <h1 style={{ fontSize: 28, fontWeight: 700, color: '#1976d2', margin: '16px 0 0 0', letterSpacing: 0.5 }}>Order Receipt</h1>
          <p className="order-id" style={{ fontSize: 15, color: '#888', margin: 0 }}>Order ID: {currentOrder.orderId}</p>
        </div>

        <div className="receipt-section" style={{ marginBottom: 24, border: '1px solid #f3f3f3', borderRadius: 8, padding: 16, background: '#fcfcfc' }}>
          <h3 style={{ fontSize: 18, fontWeight: 700, color: '#1976d2', marginBottom: 10 }}>Order Information</h3>
          <div className="info-row" style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
            <span style={{ color: '#666' }}>Order Date:</span>
            <span style={{ color: '#222' }}>{new Date(currentOrder.createdAt).toLocaleString('en-IN')}</span>
          </div>
          <div className="info-row" style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
            <span style={{ color: '#666' }}>Estimated Delivery:</span>
            <span style={{ color: '#222' }}>{new Date(currentOrder.estimatedDelivery).toLocaleDateString('en-IN')}</span>
          </div>
          <div className="info-row" style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
            <span style={{ color: '#666' }}>Order Status:</span>
            <span className="status-badge confirmed" style={{ color: '#fff', background: '#1976d2', borderRadius: 4, padding: '2px 10px', fontWeight: 600 }}>{currentOrder.orderStatus}</span>
          </div>
          <div className="info-row" style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
            <span style={{ color: '#666' }}>Payment Status:</span>
            <span className="status-badge completed" style={{ color: '#fff', background: '#43a047', borderRadius: 4, padding: '2px 10px', fontWeight: 600 }}>{currentOrder.paymentStatus}</span>
          </div>
        </div>

        <div className="receipt-section" style={{ marginBottom: 24, border: '1px solid #f3f3f3', borderRadius: 8, padding: 16, background: '#fcfcfc' }}>
          <h3 style={{ fontSize: 18, fontWeight: 700, color: '#1976d2', marginBottom: 10 }}>Shipping Address</h3>
          <div className="address-block" style={{ background: '#f8fafd', borderRadius: 8, padding: 16, boxShadow: '0 1px 4px #0001' }}>
            <p style={{ fontWeight: 600, fontSize: 15, margin: 0 }}>{currentOrder.shippingAddress.name}</p>
            <p style={{ margin: 0 }}>{currentOrder.shippingAddress.street}</p>
            <p style={{ margin: 0 }}>{currentOrder.shippingAddress.city}, {currentOrder.shippingAddress.state} {currentOrder.shippingAddress.zipCode}</p>
            <p style={{ margin: 0 }}>{currentOrder.shippingAddress.country}</p>
            <p style={{ margin: 0 }}>📞 {currentOrder.shippingAddress.phone}</p>
            <p style={{ margin: 0 }}>✉️ {currentOrder.shippingAddress.email}</p>
          </div>
        </div>

        <div className="receipt-section" style={{ marginBottom: 24, border: '1px solid #f3f3f3', borderRadius: 8, padding: 16, background: '#fcfcfc' }}>
          <h3 style={{ fontSize: 18, fontWeight: 700, color: '#1976d2', marginBottom: 10 }}>Order Items</h3>
          <div style={{ overflowX: 'auto' }}>
            <table className="items-table" style={{ width: '100%', borderCollapse: 'separate', borderSpacing: 0, background: '#fff', borderRadius: 8, boxShadow: '0 1px 4px #0001', border: '1px solid #e0e0e0' }}>
              <thead>
                <tr style={{ background: '#f0f4f8' }}>
                  <th style={{ padding: 8, fontWeight: 700, color: '#1976d2', fontSize: 15, borderBottom: '1px solid #e0e0e0', borderRight: '1px solid #e0e0e0' }}>Product</th>
                  <th style={{ padding: 8, fontWeight: 700, color: '#1976d2', fontSize: 15, borderBottom: '1px solid #e0e0e0', borderRight: '1px solid #e0e0e0' }}>Size/Color</th>
                  <th style={{ padding: 8, fontWeight: 700, color: '#1976d2', fontSize: 15, borderBottom: '1px solid #e0e0e0', borderRight: '1px solid #e0e0e0' }}>Quantity</th>
                  <th style={{ padding: 8, fontWeight: 700, color: '#1976d2', fontSize: 15, borderBottom: '1px solid #e0e0e0', borderRight: '1px solid #e0e0e0' }}>Price</th>
                  <th style={{ padding: 8, fontWeight: 700, color: '#1976d2', fontSize: 15, borderBottom: '1px solid #e0e0e0' }}>Total</th>
                </tr>
              </thead>
              <tbody>
                {currentOrder.items.map((item, idx) => (
                  <tr key={item.id} style={{ borderBottom: '1px solid #f0f0f0', background: idx % 2 === 0 ? '#fff' : '#f8fafd' }}>
                    <td style={{ padding: 8, borderRight: '1px solid #f0f0f0', minWidth: 120 }}>{item.name}</td>
                    <td style={{ padding: 8, borderRight: '1px solid #f0f0f0', minWidth: 100 }}>{item.selectedSize} / {item.selectedColor}</td>
                    <td style={{ padding: 8, borderRight: '1px solid #f0f0f0', textAlign: 'center', minWidth: 60 }}>{item.quantity}</td>
                    <td style={{ padding: 8, borderRight: '1px solid #f0f0f0', textAlign: 'right', minWidth: 80 }}>₹{item.price.toLocaleString('en-IN')}</td>
                    <td style={{ padding: 8, textAlign: 'right', minWidth: 90 }}>₹{(item.price * item.quantity).toLocaleString('en-IN')}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {/* Particulars summary table */}
          <div style={{ marginTop: 24, marginBottom: 8 }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', background: '#fff', borderRadius: 10, border: '2px solid #1976d2', fontSize: 15, boxShadow: '0 2px 8px #0001' }}>
              <thead>
                <tr style={{ background: '#e3f2fd' }}>
                  <th style={{ padding: '10px 8px', fontWeight: 700, color: '#1976d2', border: '1.5px solid #1976d2', width: 60, textAlign: 'center', letterSpacing: 0.5 }}>Sr.No.</th>
                  <th style={{ padding: '10px 8px', fontWeight: 700, color: '#1976d2', border: '1.5px solid #1976d2', textAlign: 'left', letterSpacing: 0.5 }}>Particulars</th>
                  <th style={{ padding: '10px 8px', fontWeight: 700, color: '#1976d2', border: '1.5px solid #1976d2', textAlign: 'right', letterSpacing: 0.5 }}>Amount</th>
                </tr>
              </thead>
              <tbody>
                {currentOrder.items && currentOrder.items.length > 0 ? (
                  <>
                    {currentOrder.items.map((item, idx) => (
                      <tr key={item.id} style={{ background: idx % 2 === 0 ? '#f8fafd' : '#fff' }}>
                        <td style={{ padding: '10px 8px', border: '1.5px solid #1976d2', textAlign: 'center', fontWeight: 500 }}>{idx + 1}</td>
                        <td style={{ padding: '10px 8px', border: '1.5px solid #1976d2', fontWeight: 500 }}>{item.name}</td>
                        <td style={{ padding: '10px 8px', border: '1.5px solid #1976d2', textAlign: 'right', fontWeight: 500 }}>₹{(item.price * item.quantity).toLocaleString('en-IN')}</td>
                      </tr>
                    ))}
                    <tr>
                      <td style={{ border: '1.5px solid #1976d2', background: '#f9f9f9' }}></td>
                      <td style={{ padding: '10px 8px', border: '1.5px solid #1976d2', color: '#666', fontWeight: 600, background: '#f9f9f9' }}>CCST</td>
                      <td style={{ padding: '10px 8px', border: '1.5px solid #1976d2', textAlign: 'right', color: '#222', background: '#f9f9f9', fontWeight: 600 }}>{invoiceSettings ? `${invoiceSettings.ccst}%` : '-'}</td>
                    </tr>
                    <tr>
                      <td style={{ border: '1.5px solid #1976d2', background: '#f9f9f9' }}></td>
                      <td style={{ padding: '10px 8px', border: '1.5px solid #1976d2', color: '#666', fontWeight: 600, background: '#f9f9f9' }}>SGST</td>
                      <td style={{ padding: '10px 8px', border: '1.5px solid #1976d2', textAlign: 'right', color: '#222', background: '#f9f9f9', fontWeight: 600 }}>{invoiceSettings ? `${invoiceSettings.sgst}%` : '-'}</td>
                    </tr>
                    <tr style={{ background: '#e3f2fd' }}>
                      <td style={{ border: '1.5px solid #1976d2' }}></td>
                      <td style={{ padding: '16px 8px', border: '1.5px solid #1976d2', color: '#1976d2', fontWeight: 800, fontSize: 17, borderTop: '2.5px solid #1976d2', letterSpacing: 0.5 }}>Total Amount</td>
                      <td style={{ padding: '16px 8px', border: '1.5px solid #1976d2', textAlign: 'right', color: '#1976d2', fontWeight: 800, fontSize: 17, borderTop: '2.5px solid #1976d2' }}>₹{currentOrder.total.toLocaleString('en-IN')}</td>
                    </tr>
                  </>
                ) : (
                  <tr>
                    <td colSpan={3} style={{ textAlign: 'center', padding: 16, color: '#888', border: '1.5px solid #1976d2' }}>No items found</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        <div className="receipt-section" style={{ marginBottom: 24, border: '1px solid #f3f3f3', borderRadius: 8, padding: 16, background: '#fcfcfc' }}>
          <h3 style={{ fontSize: 18, fontWeight: 700, color: '#1976d2', marginBottom: 10 }}>Order Summary</h3>
          <div className="summary-rows" style={{ background: '#f8fafd', borderRadius: 8, padding: 16, boxShadow: '0 1px 4px #0001' }}>
            <div className="summary-row" style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
              <span style={{ color: '#666' }}>Subtotal:</span>
              <span style={{ color: '#222' }}>₹{currentOrder.subtotal.toLocaleString('en-IN')}</span>
            </div>
            <div className="summary-row" style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
              <span style={{ color: '#666' }}>Tax (18% GST):</span>
              <span style={{ color: '#222' }}>₹{currentOrder.tax.toLocaleString('en-IN')}</span>
            </div>
            <div className="summary-row" style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
              <span style={{ color: '#666' }}>Shipping:</span>
              <span style={{ color: '#222' }}>{currentOrder.shipping === 0 ? 'FREE' : `₹${currentOrder.shipping.toLocaleString('en-IN')}`}</span>
            </div>
            <div className="summary-row total" style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 700, fontSize: 17, color: '#1976d2', marginTop: 10 }}>
              <span>Total Amount:</span>
              <span>₹{currentOrder.total.toLocaleString('en-IN')}</span>
            </div>
          </div>
        </div>

        <div className="receipt-section" style={{ marginBottom: 24, border: '1px solid #f3f3f3', borderRadius: 8, padding: 16, background: '#fcfcfc' }}>
          <h3 style={{ fontSize: 18, fontWeight: 700, color: '#1976d2', marginBottom: 10 }}>Payment Information</h3>
          <div className="info-row" style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
            <span style={{ color: '#666' }}>Payment Method:</span>
            <span style={{ color: '#222' }}>{currentOrder.paymentMethod}</span>
          </div>
          <div className="info-row" style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
            <span style={{ color: '#666' }}>Payment Status:</span>
            <span className="status-badge completed" style={{ color: '#fff', background: '#43a047', borderRadius: 4, padding: '2px 10px', fontWeight: 600 }}>{currentOrder.paymentStatus}</span>
          </div>
        </div>

        <div className="receipt-footer" style={{ borderTop: '1px solid #e0e0e0', marginTop: 32, paddingTop: 16 }}>
          <p style={{ fontWeight: 600, color: '#1976d2', fontSize: 16, marginBottom: 4 }}>Thank you for your purchase!</p>
          <p style={{ color: '#666', fontSize: 14, marginBottom: 4 }}>Track your order status on your account dashboard.</p>
          {invoiceSettings && (
            <div style={{ marginTop: 12, display: 'flex', alignItems: 'center', gap: 24 }}>
              {invoiceSettings.signatureUrl && (
                <span style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                  <img src={invoiceSettings.signatureUrl} alt="Signature" style={{ height: 44, borderRadius: 4, border: '1px solid #e0e0e0', background: '#fff', boxShadow: '0 1px 4px #0001' }} />
                  <span style={{ fontSize: 12, color: '#888' }}>Signature</span>
                </span>
              )}
              {invoiceSettings.stampUrl && (
                <span style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                  <img src={invoiceSettings.stampUrl} alt="Stamp" style={{ height: 44, borderRadius: 4, border: '1px solid #e0e0e0', background: '#fff', boxShadow: '0 1px 4px #0001' }} />
                  <span style={{ fontSize: 12, color: '#888' }}>Stamp</span>
                </span>
              )}
            </div>
          )}
          <p className="receipt-note" style={{ color: '#aaa', fontSize: 13, marginTop: 12 }}>
            This is an electronically generated receipt. No signature required.
          </p>
        </div>
      </div>
    </div>
  )
}

export default OrderReceipt
