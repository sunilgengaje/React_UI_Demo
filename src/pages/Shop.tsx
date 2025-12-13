import React, { useState } from 'react'
import { useSelector, useDispatch } from 'react-redux'
import type { RootState } from '../app/store'
import { setSelectedCategory } from '../features/ecommerce/productSlice'
import { addToCart } from '../features/ecommerce/cartSlice'
import { useNavigate } from 'react-router-dom'
import '../styles/Shop.css'

const Shop: React.FC = () => {
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const { products, categories, selectedCategory } = useSelector(
    (s: RootState) => s.products
  )

  const [selectedProduct, setSelectedProduct] = useState<string | null>(null)
  const [selectedSize, setSelectedSize] = useState<string>('')
  const [selectedColor, setSelectedColor] = useState<string>('')
  const [quantity, setQuantity] = useState(1)
  const [priceRange, setPriceRange] = useState([0, 10000])

  const filteredProducts = products.filter((product) => {
    const categoryMatch =
      selectedCategory === 'All' || product.category === selectedCategory
    const priceMatch = product.price >= priceRange[0] && product.price <= priceRange[1]
    return categoryMatch && priceMatch
  })

  const currentProduct = selectedProduct
    ? products.find((p) => p.id === selectedProduct)
    : null

  const handleAddToCart = () => {
    if (!selectedSize || !selectedColor) {
      alert('Please select size and color')
      return
    }
    if (currentProduct) {
      dispatch(
        addToCart({
          product: currentProduct,
          quantity,
          selectedSize,
          selectedColor,
        })
      )
      alert('Added to cart!')
      setSelectedProduct(null)
      setSelectedSize('')
      setSelectedColor('')
      setQuantity(1)
    }
  }

  return (
    <div className="shop-container">
      {/* Header */}
      <div className="shop-header">
        <h1>Women's Fashion Store</h1>
        <button className="cart-btn" onClick={() => navigate('/cart')}>
          🛒 View Cart
        </button>
      </div>

      <div className="shop-layout">
        {/* Sidebar - Categories & Filters */}
        <aside className="shop-sidebar">
          <div className="filter-section">
            <h3>Categories</h3>
            <div className="category-list">
              {categories.map((cat) => (
                <button
                  key={cat}
                  className={`category-btn ${selectedCategory === cat ? 'active' : ''}`}
                  onClick={() => dispatch(setSelectedCategory(cat))}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          <div className="filter-section">
            <h3>Price Range</h3>
            <div className="price-inputs">
              <input
                type="number"
                placeholder="Min"
                value={priceRange[0]}
                onChange={(e) => setPriceRange([parseInt(e.target.value), priceRange[1]])}
              />
              <span>-</span>
              <input
                type="number"
                placeholder="Max"
                value={priceRange[1]}
                onChange={(e) => setPriceRange([priceRange[0], parseInt(e.target.value)])}
              />
            </div>
          </div>
        </aside>

        {/* Main Content */}
        <main className="shop-main">
          {/* Product Grid */}
          <div className="products-grid">
            {filteredProducts.map((product) => (
              <div
                key={product.id}
                className="product-card"
                onClick={() => {
                  setSelectedProduct(product.id)
                  setSelectedSize(product.sizes[0])
                  setSelectedColor(product.colors[0])
                  setQuantity(1)
                }}
              >
                <div className="product-image">{product.image}</div>
                <div className="product-info">
                  <h4>{product.name}</h4>
                  <p className="category-text">{product.category}</p>
                  <div className="rating">
                    ⭐ {product.rating} ({product.reviews} reviews)
                  </div>
                  <div className="price-section">
                    <span className="current-price">₹{product.price.toLocaleString('en-IN')}</span>
                    <span className="original-price">₹{product.originalPrice.toLocaleString('en-IN')}</span>
                    <span className="discount-badge">{product.discount}% OFF</span>
                  </div>
                  <button className="quick-view-btn">Quick View</button>
                </div>
              </div>
            ))}
          </div>
        </main>
      </div>

      {/* Product Modal */}
      {currentProduct && (
        <div className="modal-overlay" onClick={() => setSelectedProduct(null)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <button className="close-btn" onClick={() => setSelectedProduct(null)}>
              ✕
            </button>

            <div className="modal-body">
              <div className="modal-image">{currentProduct.image}</div>

              <div className="modal-details">
                <h2>{currentProduct.name}</h2>
                <p className="modal-category">{currentProduct.category}</p>

                <div className="modal-rating">
                  <span>⭐ {currentProduct.rating}</span>
                  <span>({currentProduct.reviews} reviews)</span>
                </div>

                <div className="modal-price">
                  <span className="price">₹{currentProduct.price.toLocaleString('en-IN')}</span>
                  <span className="original-price">
                    ₹{currentProduct.originalPrice.toLocaleString('en-IN')}
                  </span>
                  <span className="discount">{currentProduct.discount}% OFF</span>
                </div>

                <p className="description">{currentProduct.description}</p>

                {/* Size Selection */}
                <div className="option-group">
                  <label>Size</label>
                  <div className="size-options">
                    {currentProduct.sizes.map((size) => (
                      <button
                        key={size}
                        className={`size-btn ${selectedSize === size ? 'active' : ''}`}
                        onClick={() => setSelectedSize(size)}
                      >
                        {size}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Color Selection */}
                <div className="option-group">
                  <label>Color</label>
                  <div className="color-options">
                    {currentProduct.colors.map((color) => (
                      <button
                        key={color}
                        className={`color-btn ${selectedColor === color ? 'active' : ''}`}
                        onClick={() => setSelectedColor(color)}
                      >
                        {color}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Quantity */}
                <div className="option-group">
                  <label>Quantity</label>
                  <div className="quantity-selector">
                    <button onClick={() => setQuantity(Math.max(1, quantity - 1))}>−</button>
                    <input type="number" value={quantity} readOnly />
                    <button onClick={() => setQuantity(quantity + 1)}>+</button>
                  </div>
                </div>

                <button className="add-to-cart-btn" onClick={handleAddToCart}>
                  Add to Cart - ₹{(currentProduct.price * quantity).toLocaleString('en-IN')}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default Shop
