import React from 'react'
import { useSelector, useDispatch } from 'react-redux'
import type { RootState } from '../app/store'
import { updateQuantity, removeFromCart, clearCart } from '../features/ecommerce/cartSlice'
import { useNavigate } from 'react-router-dom'
import '../styles/Cart.css'

const Cart: React.FC = () => {
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const { items, totalPrice, totalItems } = useSelector((s: RootState) => s.cart)

  const handleRemove = (cartItemId: string) => {
    dispatch(removeFromCart(cartItemId))
  }

  const handleUpdateQuantity = (cartItemId: string, quantity: number) => {
    dispatch(updateQuantity({ cartItemId, quantity }))
  }

  const tax = Math.round(totalPrice * 0.18)
  const shipping = totalPrice > 500 ? 0 : 99
  const grandTotal = totalPrice + tax + shipping

  if (items.length === 0) {
    return (
      <div className="cart-container">
        <div className="empty-cart">
          <div className="empty-icon">🛒</div>
          <h2>Your cart is empty</h2>
          <p>Start shopping to add items to your cart</p>
          <button className="shop-btn" onClick={() => navigate('/shop')}>
            Continue Shopping
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="cart-container">
      <div className="cart-header">
        <h1>Shopping Cart ({totalItems} items)</h1>
        <button className="back-shop-btn" onClick={() => navigate('/shop')}>
          ← Continue Shopping
        </button>
      </div>

      <div className="cart-layout">
        {/* Cart Items */}
        <div className="cart-items">
          <div className="items-header">
            <span>Product</span>
            <span>Price</span>
            <span>Quantity</span>
            <span>Total</span>
            <span>Action</span>
          </div>

          {items.map((item) => (
            <div key={item.cartItemId} className="cart-item">
              <div className="item-product">
                <div className="item-image">{item.image}</div>
                <div className="item-details">
                  <h4>{item.name}</h4>
                  <p className="size-color">
                    Size: {item.selectedSize} | Color: {item.selectedColor}
                  </p>
                </div>
              </div>

              <div className="item-price">
                ₹{item.price.toLocaleString('en-IN')}
              </div>

              <div className="item-quantity">
                <button onClick={() => handleUpdateQuantity(item.cartItemId, item.quantity - 1)}>
                  −
                </button>
                <input type="number" value={item.quantity} readOnly />
                <button onClick={() => handleUpdateQuantity(item.cartItemId, item.quantity + 1)}>
                  +
                </button>
              </div>

              <div className="item-total">
                ₹{(item.price * item.quantity).toLocaleString('en-IN')}
              </div>

              <button
                className="remove-btn"
                onClick={() => handleRemove(item.cartItemId)}
              >
                🗑️
              </button>
            </div>
          ))}
        </div>

        {/* Cart Summary */}
        <div className="cart-summary">
          <h3>Order Summary</h3>

          <div className="summary-row">
            <span>Subtotal</span>
            <span>₹{totalPrice.toLocaleString('en-IN')}</span>
          </div>

          <div className="summary-row">
            <span>Tax (18% GST)</span>
            <span>₹{tax.toLocaleString('en-IN')}</span>
          </div>

          <div className="summary-row">
            <span>Shipping</span>
            <span className={shipping === 0 ? 'free-shipping' : ''}>
              {shipping === 0 ? 'FREE' : `₹${shipping.toLocaleString('en-IN')}`}
            </span>
          </div>

          <div className="summary-divider"></div>

          <div className="summary-total">
            <span>Total</span>
            <span>₹{grandTotal.toLocaleString('en-IN')}</span>
          </div>

          {shipping === 0 && (
            <p className="free-shipping-msg">🎉 Free shipping on this order!</p>
          )}

          <button
            className="checkout-btn"
            onClick={() => navigate('/checkout')}
          >
            Proceed to Checkout
          </button>

          <button
            className="clear-cart-btn"
            onClick={() => dispatch(clearCart())}
          >
            Clear Cart
          </button>
        </div>
      </div>
    </div>
  )
}

export default Cart
