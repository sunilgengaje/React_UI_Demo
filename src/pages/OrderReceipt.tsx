import React from 'react'
import { useSelector } from 'react-redux'
import type { RootState } from '../app/store'
import { useNavigate } from 'react-router-dom'
import '../styles/OrderReceipt.css'

const OrderReceipt: React.FC = () => {
  const navigate = useNavigate()
  const { currentOrder } = useSelector((s: RootState) => s.orders)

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
    <div className="receipt-container">
      {/* Receipt Actions */}
      <div className="receipt-actions">
        <button className="print-btn" onClick={handlePrintReceipt}>
          🖨️ Print Receipt
        </button>
        <button className="download-btn" onClick={handleDownloadReceipt}>
          📥 Download Receipt
        </button>
        <button className="back-btn" onClick={() => navigate('/shop')}>
          Continue Shopping
        </button>
      </div>

      {/* Receipt Document */}
      <div className="receipt-document">
        <div className="receipt-header">
          <div className="order-success">✅ Order Confirmed</div>
          <h1>Order Receipt</h1>
          <p className="order-id">Order ID: {currentOrder.orderId}</p>
        </div>

        <div className="receipt-section">
          <h3>Order Information</h3>
          <div className="info-row">
            <span>Order Date:</span>
            <span>{new Date(currentOrder.createdAt).toLocaleString('en-IN')}</span>
          </div>
          <div className="info-row">
            <span>Estimated Delivery:</span>
            <span>{new Date(currentOrder.estimatedDelivery).toLocaleDateString('en-IN')}</span>
          </div>
          <div className="info-row">
            <span>Order Status:</span>
            <span className="status-badge confirmed">{currentOrder.orderStatus}</span>
          </div>
          <div className="info-row">
            <span>Payment Status:</span>
            <span className="status-badge completed">{currentOrder.paymentStatus}</span>
          </div>
        </div>

        <div className="receipt-section">
          <h3>Shipping Address</h3>
          <div className="address-block">
            <p><strong>{currentOrder.shippingAddress.name}</strong></p>
            <p>{currentOrder.shippingAddress.street}</p>
            <p>
              {currentOrder.shippingAddress.city}, {currentOrder.shippingAddress.state}{' '}
              {currentOrder.shippingAddress.zipCode}
            </p>
            <p>{currentOrder.shippingAddress.country}</p>
            <p>📞 {currentOrder.shippingAddress.phone}</p>
            <p>✉️ {currentOrder.shippingAddress.email}</p>
          </div>
        </div>

        <div className="receipt-section">
          <h3>Order Items</h3>
          <table className="items-table">
            <thead>
              <tr>
                <th>Product</th>
                <th>Size/Color</th>
                <th>Quantity</th>
                <th>Price</th>
                <th>Total</th>
              </tr>
            </thead>
            <tbody>
              {currentOrder.items.map((item) => (
                <tr key={item.id}>
                  <td>{item.name}</td>
                  <td>
                    {item.selectedSize} / {item.selectedColor}
                  </td>
                  <td>{item.quantity}</td>
                  <td>₹{item.price.toLocaleString('en-IN')}</td>
                  <td>₹{(item.price * item.quantity).toLocaleString('en-IN')}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="receipt-section">
          <h3>Order Summary</h3>
          <div className="summary-rows">
            <div className="summary-row">
              <span>Subtotal:</span>
              <span>₹{currentOrder.subtotal.toLocaleString('en-IN')}</span>
            </div>
            <div className="summary-row">
              <span>Tax (18% GST):</span>
              <span>₹{currentOrder.tax.toLocaleString('en-IN')}</span>
            </div>
            <div className="summary-row">
              <span>Shipping:</span>
              <span>{currentOrder.shipping === 0 ? 'FREE' : `₹${currentOrder.shipping.toLocaleString('en-IN')}`}</span>
            </div>
            <div className="summary-row total">
              <span>Total Amount:</span>
              <span>₹{currentOrder.total.toLocaleString('en-IN')}</span>
            </div>
          </div>
        </div>

        <div className="receipt-section">
          <h3>Payment Information</h3>
          <div className="info-row">
            <span>Payment Method:</span>
            <span>{currentOrder.paymentMethod}</span>
          </div>
          <div className="info-row">
            <span>Payment Status:</span>
            <span className="status-badge completed">{currentOrder.paymentStatus}</span>
          </div>
        </div>

        <div className="receipt-footer">
          <p>Thank you for your purchase!</p>
          <p>Track your order status on your account dashboard.</p>
          <p className="receipt-note">
            This is an electronically generated receipt. No signature required.
          </p>
        </div>
      </div>
    </div>
  )
}

export default OrderReceipt
