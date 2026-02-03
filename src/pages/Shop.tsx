import React, { useState, useEffect } from 'react';

// Extend Product type locally to include backend fields for image
type ProductWithImages = {
    id: string;
    name: string;
    category: string;
    price: number;
    originalPrice?: number;
    purchasePrice?: number;
    discount?: number;
    description?: string;
    barcode?: string;
    color?: string;
    is_set?: boolean;
    sizes?: string[];
    setCount?: number;
    sizeQuantities?: Record<string, number>;
    image?: string;
    image_base64?: string;
    image_url?: string;
    rating?: number;
    reviews?: number;
    colors?: string[];
};
import { useQuery } from '@tanstack/react-query';
import { getProductById } from '../api/products.api';
import { useSelector, useDispatch } from 'react-redux';
import type { RootState } from '../app/store';
import { setSelectedCategory, fetchProducts } from '../features/ecommerce/productSlice';
import { addToCart } from '../features/ecommerce/cartSlice';
import { useNavigate } from 'react-router-dom';
import Header from '../components/Header';
import BannerSlider from '../components/BannerSlider';
import VirtualFittingRoom from '../components/VirtualFittingRoom';
import '../styles/Shop.css';

const Shop: React.FC = () => {
    const dispatch = useDispatch();
    const navigate = useNavigate();
    const { products, categories, selectedCategory, loading, error } = useSelector((s: RootState) => s.products);
    const user = useSelector((s: RootState) => s.auth.user);
    const accessToken = useSelector((s: RootState) => s.auth.accessToken);
    const [search, setSearch] = useState('');
    const [selectedProduct, setSelectedProduct] = useState<string | null>(null);
    const [selectedSize, setSelectedSize] = useState<string>('');
    const [selectedColor, setSelectedColor] = useState<string>('');
    const [quantity, setQuantity] = useState(1);
    const [priceRange, setPriceRange] = useState([0, 10000]);

    // Fetch product details for Quick View modal
    const {
        data: productDetails,
        isLoading: isProductLoading,
        isError: isProductError,
        error: productError,
    } = useQuery({
        enabled: !!selectedProduct,
        queryKey: ['product', selectedProduct],
        queryFn: () => selectedProduct ? getProductById(selectedProduct) : Promise.resolve(null),
    });

    useEffect(() => {
        if (!accessToken) {
            navigate('/login');
        }
    }, [accessToken, navigate]);

    useEffect(() => {
        dispatch(fetchProducts() as any);
    }, [dispatch]);

    // Filter products for display
    const filteredProducts: ProductWithImages[] = Array.isArray(products)
        ? (products as ProductWithImages[]).filter((product) => {
            const categoryMatch = selectedCategory === 'All' || product.category === selectedCategory;
            const priceMatch = product.price >= priceRange[0] && product.price <= priceRange[1];
            const searchMatch =
                !search || product.name.toLowerCase().includes(search.toLowerCase()) ||
                product.category.toLowerCase().includes(search.toLowerCase());
            return categoryMatch && priceMatch && searchMatch;
        })
        : [];

    // Use fetched product details if available, else fallback to filteredProducts
    // Merge productDetails (from API) with fallback product (from list) to ensure all fields are present
    const fallbackProduct: ProductWithImages | null = selectedProduct ? filteredProducts.find((p) => p.id === selectedProduct) || null : null;
    const currentProduct: ProductWithImages | null = selectedProduct
        ? (productDetails ? { ...fallbackProduct, ...productDetails } : fallbackProduct || null)
        : null;

    const handleAddToCart = () => {
        if (currentProduct) {
            // Ensure all required fields for Product type are present and not undefined
            const safeProduct = {
                ...currentProduct,
                originalPrice: typeof currentProduct.originalPrice === 'number' ? currentProduct.originalPrice : 0,
                price: typeof currentProduct.price === 'number' ? currentProduct.price : 0,
                purchasePrice: typeof currentProduct.purchasePrice === 'number' ? currentProduct.purchasePrice : 0,
                discount: typeof currentProduct.discount === 'number' ? currentProduct.discount : 0,
                barcode: typeof currentProduct.barcode === 'string' ? currentProduct.barcode : '',
            };
            dispatch(
                addToCart({
                    product: safeProduct,
                    quantity,
                    selectedSize,
                    selectedColor,
                })
            );
            alert('Added to cart!');
            setSelectedProduct(null);
            setSelectedSize('');
            setSelectedColor('');
            setQuantity(1);
        }
    };

    const handleProductClick = (product: any) => {
        setSelectedProduct(product.id);
        setSelectedSize(product.sizes && product.sizes.length > 0 ? product.sizes[0] : '');
        setSelectedColor(Array.isArray(product.colors) && product.colors.length > 0 ? product.colors[0] : '');
        setQuantity(1);
    };

    return (
        <div className="shop-container" style={{ width: '100vw', minHeight: '100vh', background: 'var(--bg)', margin: 0, padding: 0, overflowX: 'hidden' }}>
            <Header onProfile={() => (user ? navigate('/profile') : navigate('/login'))} search={search} setSearch={setSearch} />
            <BannerSlider />
            {loading && <div style={{ textAlign: 'center', margin: 32, fontSize: 18, color: 'var(--primary)' }}>Loading products...</div>}
            {error && <div style={{ textAlign: 'center', margin: 32, fontSize: 18, color: 'red' }}>{error}</div>}
            <div className="shop-layout" style={{ display: 'flex', gap: 32, marginTop: 24, maxWidth: 1400, marginLeft: 'auto', marginRight: 'auto', width: '100%' }}>
                <aside className="shop-sidebar" style={{ minWidth: 220, background: 'var(--bg-card)', borderRadius: 'var(--radius)', boxShadow: 'var(--shadow)', padding: 24, height: 'fit-content', alignSelf: 'flex-start' }}>
                    <div className="filter-section" style={{ marginBottom: 32 }}>
                        <h3 style={{ fontSize: 18, fontWeight: 600, marginBottom: 12, color: 'var(--primary)' }}>Categories</h3>
                        <div className="category-list" style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                            {categories.map((cat) => (
                                <button
                                    key={cat}
                                    className={`category-btn${selectedCategory === cat ? ' active' : ''}`}
                                    style={{
                                        background: selectedCategory === cat ? 'var(--primary)' : '#f3f4f6',
                                        color: selectedCategory === cat ? '#fff' : 'var(--text-main)',
                                        border: 'none',
                                        borderRadius: 20,
                                        padding: '6px 18px',
                                        fontWeight: 500,
                                        fontSize: 15,
                                        cursor: 'pointer',
                                        boxShadow: selectedCategory === cat ? '0 2px 8px #2563eb22' : 'none',
                                        transition: 'background 0.18s',
                                    }}
                                    onClick={() => dispatch(setSelectedCategory(cat))}
                                >
                                    {cat}
                                </button>
                            ))}
                        </div>
                    </div>
                    <div className="filter-section">
                        <h3 style={{ fontSize: 18, fontWeight: 600, marginBottom: 12, color: 'var(--primary)' }}>Price Range</h3>
                        <div className="price-inputs" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                            <input
                                type="number"
                                placeholder="Min"
                                value={priceRange[0]}
                                onChange={(e) => setPriceRange([parseInt(e.target.value) || 0, priceRange[1]])}
                                style={{ width: 60, borderRadius: 8, border: '1.5px solid var(--border)', padding: '6px 8px', fontSize: 15, background: '#f9f9fb' }}
                            />
                            <span style={{ color: 'var(--text-muted)' }}>-</span>
                            <input
                                type="number"
                                placeholder="Max"
                                value={priceRange[1]}
                                onChange={(e) => setPriceRange([priceRange[0], parseInt(e.target.value) || 0])}
                                style={{ width: 60, borderRadius: 8, border: '1.5px solid var(--border)', padding: '6px 8px', fontSize: 15, background: '#f9f9fb' }}
                            />
                        </div>
                    </div>
                </aside>
                <main className="shop-main" style={{ flex: 1 }}>
                    <div className="products-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: 28 }}>
                        {filteredProducts.map((product) => (
                            <div
                                key={product.id}
                                className="product-card"
                                style={{
                                    background: 'var(--bg-card)',
                                    borderRadius: 'var(--radius)',
                                    boxShadow: 'var(--shadow)',
                                    padding: 18,
                                    cursor: 'pointer',
                                    display: 'flex',
                                    flexDirection: 'column',
                                    gap: 10,
                                    transition: 'transform 0.15s, box-shadow 0.15s',
                                    border: '1.5px solid #f3f4f6',
                                }}
                                onClick={() => handleProductClick(product)}
                                onMouseEnter={e => (e.currentTarget.style.transform = 'translateY(-4px) scale(1.03)')}
                                onMouseLeave={e => (e.currentTarget.style.transform = 'none')}
                            >
                                <div className="product-image" style={{ height: 160, display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 8, background: 'linear-gradient(135deg, #f9a8d4 0%, #f0abfc 100%)' }}>
                                    {typeof product.image_base64 === 'string' && product.image_base64.startsWith('data:image') ? (
                                        <img src={product.image_base64} alt={product.name} style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: 8 }} />
                                    ) : typeof product.image_url === 'string' && product.image_url ? (
                                        <img src={product.image_url} alt={product.name} style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: 8 }} />
                                    ) : typeof product.image === 'string' && (product.image.startsWith('http') || product.image.startsWith('data:image')) ? (
                                        <img src={product.image} alt={product.name} style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: 8 }} />
                                    ) : (
                                        <img src="/assets/placeholder.png" alt="No image" style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: 8, opacity: 0.7 }} />
                                    )}
                                </div>
                                <div className="product-info" style={{ flex: 1 }}>
                                    <h4 style={{ fontWeight: 600, fontSize: 18, margin: 0 }}>{product.name}</h4>
                                    <p className="category-text" style={{ color: 'var(--text-muted)', fontSize: 14, margin: '4px 0 6px 0' }}>{product.category}</p>
                                    <div className="rating" style={{ color: '#f59e42', fontWeight: 500, fontSize: 15, marginBottom: 4 }}>
                                        {'rating' in product ? `⭐ ${(product as any).rating}` : ''} <span style={{ color: 'var(--text-muted)', fontWeight: 400 }}>{'reviews' in product ? `(${(product as any).reviews} reviews)` : ''}</span>
                                    </div>
                                    <div className="price-section" style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6 }}>
                                        <span className="current-price" style={{ fontWeight: 700, fontSize: 17, color: 'var(--primary)' }}>₹{typeof product.price === 'number' ? product.price.toLocaleString('en-IN') : '-'}</span>
                                        <span className="original-price" style={{ textDecoration: 'line-through', color: 'var(--text-muted)', fontSize: 14 }}>₹{typeof product.originalPrice === 'number' ? product.originalPrice.toLocaleString('en-IN') : '-'}</span>
                                        <span className="discount-badge" style={{ background: '#e0f2fe', color: '#2563eb', borderRadius: 8, padding: '2px 8px', fontWeight: 600, fontSize: 13 }}>{product.discount}% OFF</span>
                                    </div>
                                    <button className="quick-view-btn" style={{ background: 'var(--primary)', color: '#fff', border: 'none', borderRadius: 8, padding: '7px 0', width: '100%', fontWeight: 600, fontSize: 15, marginTop: 8, cursor: 'pointer', boxShadow: '0 1px 4px #2563eb22', transition: 'background 0.18s' }}>Quick View</button>
                                </div>
                            </div>
                        ))}
                    </div>
                </main>
            </div>
            {/* Quick View Modal: show loading/error states if fetching */}
            {selectedProduct && (
                <div className="modal-overlay" style={{ position: 'fixed', top: 0, left: 0, width: '100vw', height: '100vh', background: 'rgba(0,0,0,0.18)', zIndex: 200, display: 'flex', alignItems: 'center', justifyContent: 'center' }} onClick={() => setSelectedProduct(null)}>
                    <div className="modal-content" style={{ background: 'var(--bg-card)', borderRadius: 18, boxShadow: '0 8px 32px 0 rgba(31,38,135,0.18)', minWidth: 340, maxWidth: 600, width: '100%', position: 'relative', padding: '2.5rem 2.5rem 2rem 2.5rem' }} onClick={(e) => e.stopPropagation()}>
                        <button className="close-btn" style={{ position: 'absolute', top: 18, right: 18, background: 'none', border: 'none', fontSize: 26, color: '#888', cursor: 'pointer' }} onClick={() => setSelectedProduct(null)}>
                            ✕
                        </button>
                        {isProductLoading ? (
                            <div style={{ minHeight: 200, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 18, color: 'var(--primary)' }}>Loading product details...</div>
                        ) : isProductError ? (
                            <div style={{ minHeight: 200, display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'red', fontSize: 17 }}>
                                Error loading product details: {productError?.message || 'Unknown error'}
                            </div>
                        ) : currentProduct ? (
                            <div className="modal-body" style={{ display: 'flex', gap: 32 }}>
                                <div style={{ flex: 1 }}>
                                    <VirtualFittingRoom clothingImage={
                                        currentProduct.image_base64
                                            ? currentProduct.image_base64
                                            : currentProduct.image_url
                                                ? currentProduct.image_url
                                                : currentProduct.image || ''
                                    } />
                                </div>
                                <div className="modal-details" style={{ flex: 2, display: 'flex', flexDirection: 'column', gap: 10 }}>
                                    <h2 style={{ fontWeight: 700, fontSize: 24, margin: 0 }}>{currentProduct.name}</h2>
                                    <p className="modal-category" style={{ color: 'var(--text-muted)', fontSize: 15 }}>{currentProduct.category}</p>
                                    <div className="modal-rating" style={{ color: '#f59e42', fontWeight: 500, fontSize: 16 }}>
                                        <span>{'rating' in currentProduct ? `⭐ ${(currentProduct as any).rating}` : ''}</span>
                                        <span style={{ color: 'var(--text-muted)', fontWeight: 400, marginLeft: 8 }}>{'reviews' in currentProduct ? `(${(currentProduct as any).reviews} reviews)` : ''}</span>
                                    </div>
                                    <div className="modal-price" style={{ display: 'flex', alignItems: 'center', gap: 10, margin: '8px 0' }}>
                                        <span className="price" style={{ fontWeight: 700, fontSize: 20, color: 'var(--primary)' }}>₹{typeof currentProduct.price === 'number' ? currentProduct.price.toLocaleString('en-IN') : '-'}</span>
                                        <span className="original-price" style={{ textDecoration: 'line-through', color: 'var(--text-muted)', fontSize: 15 }}>
                                            ₹{typeof currentProduct.originalPrice === 'number' ? currentProduct.originalPrice.toLocaleString('en-IN') : '-'}
                                        </span>
                                        <span className="discount" style={{ background: '#e0f2fe', color: '#2563eb', borderRadius: 8, padding: '2px 8px', fontWeight: 600, fontSize: 14 }}>{currentProduct.discount}% OFF</span>
                                    </div>
                                    <p className="description" style={{ color: 'var(--text-main)', fontSize: 15 }}>{currentProduct.description}</p>
                                    <div className="option-group" style={{ marginTop: 10 }}>
                                        <label style={{ fontWeight: 500, fontSize: 15 }}>Size</label>
                                        <div className="size-options" style={{ display: 'flex', gap: 8, marginTop: 4 }}>
                                            {Array.isArray(currentProduct.sizes) && currentProduct.sizes.map((size: string) => (
                                                <button
                                                    key={size}
                                                    className={`size-btn${selectedSize === size ? ' active' : ''}`}
                                                    style={{
                                                        background: selectedSize === size ? 'var(--primary)' : '#f3f4f6',
                                                        color: selectedSize === size ? '#fff' : 'var(--text-main)',
                                                        border: 'none',
                                                        borderRadius: 8,
                                                        padding: '6px 18px',
                                                        fontWeight: 500,
                                                        fontSize: 15,
                                                        cursor: 'pointer',
                                                        boxShadow: selectedSize === size ? '0 2px 8px #2563eb22' : 'none',
                                                        transition: 'background 0.18s',
                                                    }}
                                                    onClick={() => setSelectedSize(size)}
                                                >
                                                    {size}
                                                </button>
                                            ))}
                                        </div>
                                    </div>
                                    <div className="option-group" style={{ marginTop: 10 }}>
                                        <label style={{ fontWeight: 500, fontSize: 15 }}>Color</label>
                                        <div className="color-options" style={{ display: 'flex', gap: 8, marginTop: 4 }}>
                                            {Array.isArray((currentProduct as any).colors) && (currentProduct as any).colors.map((color: string) => (
                                                <button
                                                    key={color}
                                                    className={`color-btn${selectedColor === color ? ' active' : ''}`}
                                                    style={{
                                                        background: selectedColor === color ? 'var(--primary)' : '#f3f4f6',
                                                        color: selectedColor === color ? '#fff' : 'var(--text-main)',
                                                        border: 'none',
                                                        borderRadius: 8,
                                                        padding: '6px 18px',
                                                        fontWeight: 500,
                                                        fontSize: 15,
                                                        cursor: 'pointer',
                                                        boxShadow: selectedColor === color ? '0 2px 8px #2563eb22' : 'none',
                                                        transition: 'background 0.18s',
                                                    }}
                                                    onClick={() => setSelectedColor(color)}
                                                >
                                                    {color}
                                                </button>
                                            ))}
                                        </div>
                                    </div>
                                    <div className="option-group" style={{ marginTop: 10 }}>
                                        <label style={{ fontWeight: 500, fontSize: 15 }}>Quantity</label>
                                        <div className="quantity-selector" style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 4 }}>
                                            <button style={{ background: '#f3f4f6', border: 'none', borderRadius: 8, fontSize: 18, width: 32, height: 32, cursor: 'pointer', color: 'var(--primary)' }} onClick={() => setQuantity(Math.max(1, quantity - 1))}>−</button>
                                            <input type="number" value={quantity} readOnly style={{ width: 40, textAlign: 'center', border: '1.5px solid var(--border)', borderRadius: 8, fontSize: 15, background: '#f9f9fb' }} />
                                            <button style={{ background: '#f3f4f6', border: 'none', borderRadius: 8, fontSize: 18, width: 32, height: 32, cursor: 'pointer', color: 'var(--primary)' }} onClick={() => setQuantity(quantity + 1)}>+</button>
                                        </div>
                                    </div>
                                    <button className="add-to-cart-btn" style={{ marginTop: 18, borderRadius: 8, background: 'linear-gradient(90deg, #4f8cff 0%, #3358e6 100%)', color: '#fff', fontWeight: 600, fontSize: 16, padding: '12px 0', width: '100%', border: 'none', cursor: 'pointer', letterSpacing: 1.1, transition: 'background 0.2s', boxShadow: '0 2px 8px 0 rgba(79,140,255,0.10)' }} onClick={handleAddToCart}>
                                        Add to Cart - ₹{typeof currentProduct.price === 'number' ? (currentProduct.price * quantity).toLocaleString('en-IN') : '-'}
                                    </button>
                                </div>
                            </div>
                        ) : null}
                    </div>
                </div>
            )}
        </div>
    );
};

export default Shop;
