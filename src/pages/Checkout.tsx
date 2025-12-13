import React, { useState } from 'react'
import { useSelector, useDispatch } from 'react-redux'
import type { RootState } from '../app/store'
import { addAddress, createOrder } from '../features/ecommerce/orderSlice'
import { clearCart } from '../features/ecommerce/cartSlice'
import type { Address } from '../features/ecommerce/orderSlice'
import { useNavigate } from 'react-router-dom'
import '../styles/Checkout.css'

type CheckoutStep = 'address' | 'payment' | 'confirmation'

const Checkout: React.FC = () => {
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const { items, totalPrice } = useSelector((s: RootState) => s.cart)
  const { userAddresses } = useSelector((s: RootState) => s.orders)

  const [currentStep, setCurrentStep] = useState<CheckoutStep>('address')
  const [selectedAddressId, setSelectedAddressId] = useState<string>(
    userAddresses.find((a) => a.isDefault)?.id || userAddresses[0]?.id || ''
  )
  const [paymentMethod, setPaymentMethod] = useState('credit-card')
  const [isAddingAddress, setIsAddingAddress] = useState(false)

  // Form state for new address
  const [formData, setFormData] = useState<Address>({
    id: '',
    name: '',
    phone: '',
    email: '',
    street: '',
    city: '',
    state: '',
    zipCode: '',
    country: 'India',
    isDefault: false,
  })

  const [cardData, setCardData] = useState({
    cardNumber: '',
    cardName: '',
    expiryDate: '',
    cvv: '',
  })

  if (items.length === 0) {
    return (
      <div className="checkout-empty">
        <p>No items in cart. Please add items before checkout.</p>
        <button onClick={() => navigate('/shop')}>Back to Shop</button>
      </div>
    )
  }

  const tax = Math.round(totalPrice * 0.18)
  const shipping = totalPrice > 500 ? 0 : 99
  const grandTotal = totalPrice + tax + shipping

  const handleAddAddress = () => {
    if (!formData.name || !formData.phone || !formData.street || !formData.city) {
      alert('Please fill all required fields')
      return
    }
    const newAddress: Address = {
      ...formData,
      id: `addr-${Date.now()}`,
    }
    dispatch(addAddress(newAddress))
    setSelectedAddressId(newAddress.id)
    setIsAddingAddress(false)
    setFormData({
      id: '',
      name: '',
      phone: '',
      email: '',
      street: '',
      city: '',
      state: '',
      zipCode: '',
      country: 'India',
      isDefault: false,
    })
  }

  const handlePayment = () => {
    // Basic validation for card when selected
    if (paymentMethod === 'credit-card') {
      if (!cardData.cardNumber || !cardData.cardName || !cardData.expiryDate || !cardData.cvv) {
        alert('Please fill all card details')
        return
      }
    }

    const selectedAddress = userAddresses.find((a) => a.id === selectedAddressId)
    if (!selectedAddress) {
      alert('Please select a valid address')
      return
    }

    // Simulate payment processing
    const processingTime = 1200
    const willSucceed = paymentMethod === 'cod' ? true : Math.random() > 0.1 // 90% success for cards/upi
    // show a minimal processing UX
    setCurrentStep('payment')
    // disable UI could be added; using simple alert flow here
    setTimeout(() => {
      if (willSucceed) {
        dispatch(
          createOrder({
            items,
            shippingAddress: selectedAddress,
            paymentMethod,
            paymentStatus: 'completed',
          })
        )
        // clear cart after successful order
        dispatch(clearCart())
        setCurrentStep('confirmation')
      } else {
        // failed
        dispatch(
          createOrder({
            items,
            shippingAddress: selectedAddress,
            paymentMethod,
            paymentStatus: 'failed',
          })
        )
        alert('Payment failed. Please try another payment method.')
      }
    }, processingTime)
  }

  const selectedAddress = userAddresses.find((a) => a.id === selectedAddressId)

  return (
    <div className="checkout-container">
      <div className="checkout-header">
        <h1>Checkout</h1>
        <div className="steps-indicator">
          <div className={`step ${currentStep === 'address' ? 'active' : 'completed'}`}>
            1. Address
          </div>
          <div className="step-connector"></div>
          <div className={`step ${currentStep === 'payment' ? 'active' : currentStep === 'confirmation' ? 'completed' : ''}`}>
            2. Payment
          </div>
          <div className="step-connector"></div>
          <div className={`step ${currentStep === 'confirmation' ? 'active' : ''}`}>
            3. Confirmation
          </div>
        </div>
      </div>

      <div className="checkout-layout">
        <div className="checkout-main">
          {/* Step 1: Address Selection */}
          {currentStep === 'address' && (
            <div className="checkout-step">
              <h2>Select Delivery Address</h2>

              {!isAddingAddress ? (
                <>
                  <div className="addresses-list">
                    {userAddresses.map((addr) => (
                      <div
                        key={addr.id}
                        className={`address-card ${selectedAddressId === addr.id ? 'selected' : ''}`}
                        onClick={() => setSelectedAddressId(addr.id)}
                      >
                        <div className="address-radio">
                          <input
                            type="radio"
                            name="address"
                            checked={selectedAddressId === addr.id}
                            onChange={() => setSelectedAddressId(addr.id)}
                          />
                        </div>
                        <div className="address-content">
                          <h4>{addr.name}</h4>
                          <p>{addr.street}</p>
                          <p>
                            {addr.city}, {addr.state} {addr.zipCode}
                          </p>
                          <p>📞 {addr.phone}</p>
                        </div>
                        {addr.isDefault && <span className="default-badge">Default</span>}
                      </div>
                    ))}
                  </div>

                  <button
                    className="add-address-btn"
                    onClick={() => setIsAddingAddress(true)}
                  >
                    + Add New Address
                  </button>
                </>
              ) : (
                <form className="address-form">
                  <div className="form-row">
                    <input
                      type="text"
                      placeholder="Full Name *"
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    />
                    <input
                      type="tel"
                      placeholder="Phone *"
                      value={formData.phone}
                      onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    />
                  </div>

                  <div className="form-row">
                    <input
                      type="email"
                      placeholder="Email"
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    />
                  </div>

                  <div className="form-row">
                    <input
                      type="text"
                      placeholder="Street Address *"
                      value={formData.street}
                      onChange={(e) => setFormData({ ...formData, street: e.target.value })}
                    />
                  </div>

                  <div className="form-row">
                    <input
                      type="text"
                      placeholder="City *"
                      value={formData.city}
                      onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                    />
                    <input
                      type="text"
                      placeholder="State"
                      value={formData.state}
                      onChange={(e) => setFormData({ ...formData, state: e.target.value })}
                    />
                  </div>

                  <div className="form-row">
                    <input
                      type="text"
                      placeholder="ZIP Code"
                      value={formData.zipCode}
                      onChange={(e) => setFormData({ ...formData, zipCode: e.target.value })}
                    />
                  </div>

                  <div className="form-actions">
                    <button
                      type="button"
                      className="cancel-btn"
                      onClick={() => setIsAddingAddress(false)}
                    >
                      Cancel
                    </button>
                    <button
                      type="button"
                      className="save-btn"
                      onClick={handleAddAddress}
                    >
                      Save Address
                    </button>
                  </div>
                </form>
              )}

              {selectedAddress && (
                <button
                  className="next-btn"
                  onClick={() => setCurrentStep('payment')}
                >
                  Continue to Payment
                </button>
              )}
            </div>
          )}

          {/* Step 2: Payment */}
          {currentStep === 'payment' && (
            <div className="checkout-step">
              <h2>Payment Method</h2>

              <div className="payment-methods">
                <label className="payment-option">
                  <input
                    type="radio"
                    value="credit-card"
                    checked={paymentMethod === 'credit-card'}
                    onChange={(e) => setPaymentMethod(e.target.value)}
                  />
                  <span>💳 Credit/Debit Card</span>
                </label>

                <label className="payment-option">
                  <input
                    type="radio"
                    value="upi"
                    checked={paymentMethod === 'upi'}
                    onChange={(e) => setPaymentMethod(e.target.value)}
                  />
                  <span>📱 UPI</span>
                </label>

                <label className="payment-option">
                  <input
                    type="radio"
                    value="wallet"
                    checked={paymentMethod === 'wallet'}
                    onChange={(e) => setPaymentMethod(e.target.value)}
                  />
                  <span>👛 Digital Wallet</span>
                </label>

                <label className="payment-option">
                  <input
                    type="radio"
                    value="cod"
                    checked={paymentMethod === 'cod'}
                    onChange={(e) => setPaymentMethod(e.target.value)}
                  />
                  <span>🚚 Cash on Delivery</span>
                </label>
              </div>

              {paymentMethod === 'credit-card' && (
                <form className="card-form">
                  <div className="form-row">
                    <input
                      type="text"
                      placeholder="Card Number *"
                      value={cardData.cardNumber}
                      onChange={(e) =>
                        setCardData({ ...cardData, cardNumber: e.target.value })
                      }
                      maxLength={16}
                    />
                  </div>

                  <div className="form-row">
                    <input
                      type="text"
                      placeholder="Cardholder Name *"
                      value={cardData.cardName}
                      onChange={(e) =>
                        setCardData({ ...cardData, cardName: e.target.value })
                      }
                    />
                  </div>

                  <div className="form-row">
                    <input
                      type="text"
                      placeholder="MM/YY *"
                      value={cardData.expiryDate}
                      onChange={(e) =>
                        setCardData({ ...cardData, expiryDate: e.target.value })
                      }
                      maxLength={5}
                    />
                    <input
                      type="text"
                      placeholder="CVV *"
                      value={cardData.cvv}
                      onChange={(e) => setCardData({ ...cardData, cvv: e.target.value })}
                      maxLength={4}
                    />
                  </div>
                </form>
              )}

              {paymentMethod === 'upi' && (
                <form className="upi-form">
                  <input
                    type="text"
                    placeholder="Enter UPI ID (e.g., user@bank)"
                  />
                </form>
              )}

              <div className="payment-actions">
                <button
                  className="back-btn"
                  onClick={() => setCurrentStep('address')}
                >
                  ← Back
                </button>
                <button
                  className="pay-btn"
                  onClick={handlePayment}
                >
                  Pay ₹{grandTotal.toLocaleString('en-IN')}
                </button>
              </div>
            </div>
          )}

          {/* Step 3: Confirmation */}
          {currentStep === 'confirmation' && (
            <div className="checkout-step confirmation">
              <div className="success-icon">✅</div>
              <h2>Order Confirmed!</h2>
              <p>Your order has been successfully placed.</p>
              <button
                className="view-receipt-btn"
                onClick={() => navigate('/order-receipt')}
              >
                View Receipt & Order Details
              </button>
              <button
                className="continue-shopping-btn"
                onClick={() => navigate('/shop')}
              >
                Continue Shopping
              </button>
            </div>
          )}
        </div>

        {/* Order Summary Sidebar */}
        <div className="checkout-summary">
          <h3>Order Summary</h3>

          <div className="order-items">
            {items.map((item) => (
              <div key={item.cartItemId} className="summary-item">
                <div className="item-info">
                  <span>{item.name}</span>
                  <span className="qty">x{item.quantity}</span>
                </div>
                <span className="price">₹{(item.price * item.quantity).toLocaleString('en-IN')}</span>
              </div>
            ))}
          </div>

          <div className="summary-divider"></div>

          <div className="summary-row">
            <span>Subtotal</span>
            <span>₹{totalPrice.toLocaleString('en-IN')}</span>
          </div>

          <div className="summary-row">
            <span>Tax (18%)</span>
            <span>₹{tax.toLocaleString('en-IN')}</span>
          </div>

          <div className="summary-row">
            <span>Shipping</span>
            <span>{shipping === 0 ? 'FREE' : `₹${shipping}`}</span>
          </div>

          <div className="summary-total">
            <span>Total</span>
            <span>₹{grandTotal.toLocaleString('en-IN')}</span>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Checkout
