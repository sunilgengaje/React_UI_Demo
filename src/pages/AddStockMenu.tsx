import React, { useState } from 'react';
import ItemCodeForm from './ItemCodeForm';

// --- Modern Add Product Menu ---
const categoryOptions = [
  'Shirts', 'Jeans', 'Kurta', 'Trousers', 'T-Shirts', 'Jackets', 'Sarees', 'Dresses', 'Shorts', 'Sweaters', 'Blazers', 'Other'
];

const sizeOptions = [
  'S', 'M', 'L', 'XL', '2XL', '3XL', '4XL', '5XL', '6XL', '7XL', '8XL', '9XL', '10XL'
];

type SizeWithPrice = { size: string; price: string; qty: string };

type WholesalerProduct = {
  id: string;
  code: string;
  name: string;
  category: string;
  categoryId: string;
  brand: string;
  sizes: SizeWithPrice[];
  minQty: number;
  stock: number;
  image: string | null;
};

const AddStockMenu: React.FC = () => {
  const [products, setProducts] = useState<WholesalerProduct[]>([]);
  const [editId, setEditId] = useState<string | null>(null);
  // Sidebar filter state
  const [selectedCategory, setSelectedCategory] = useState<string>('');
  const [selectedSize, setSelectedSize] = useState<string>('');
  const [minPrice, setMinPrice] = useState('');
  const [maxPrice, setMaxPrice] = useState('');

  const [form, setForm] = useState<{
    code: string;
    name: string;
    category: string;
    sizes: SizeWithPrice[];
    sizeInput: string;
    sizePriceInput: string;
    sizeQtyInput: string;
    image: string | null;
    imageFile: File | null;
  }>({
    code: '',
    name: '',
    category: '',
    sizes: [],
    sizeInput: '',
    sizePriceInput: '',
    sizeQtyInput: '',
    image: null,
    imageFile: null,
  });
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [sizeSuggestions, setSizeSuggestions] = useState<string[]>([]);
  const [categorySuggestions, setCategorySuggestions] = useState<string[]>([]);

  const handleInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setForm((f) => ({ ...f, [name]: value }));
    if (name === 'category') {
      if (value.trim() === '') {
        setCategorySuggestions([]);
      } else {
        setCategorySuggestions(
          categoryOptions.filter(opt => opt.toLowerCase().includes(value.toLowerCase()))
        );
      }
    }
  };

  const handleCategorySelect = (cat: string) => {
    setForm(f => ({ ...f, category: cat }));
    setCategorySuggestions([]);
  };

  const handleImage = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (ev) => {
        setForm(f => ({ ...f, image: ev.target?.result as string, imageFile: file }));
        setImagePreview(ev.target?.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSizeInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setForm(f => ({ ...f, sizeInput: value }));
    if (value.trim() === '') {
      setSizeSuggestions([]);
    } else {
      setSizeSuggestions(
        sizeOptions.filter(opt =>
          opt.toLowerCase().startsWith(value.toLowerCase()) && !form.sizes.some(s => s.size === opt)
        )
      );
    }
  };

  const handleSizePriceInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    setForm(f => ({ ...f, sizePriceInput: e.target.value }));
  };

  const handleSizeQtyInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    setForm(f => ({ ...f, sizeQtyInput: e.target.value }));
  };

  const handleAddSize = () => {
    const sizeVal = form.sizeInput.trim();
    const priceVal = form.sizePriceInput.trim();
    const qtyVal = form.sizeQtyInput.trim();
    if (sizeVal && priceVal && qtyVal && !form.sizes.some(s => s.size === sizeVal)) {
      setForm(f => ({
        ...f,
        sizes: [...f.sizes, { size: sizeVal, price: priceVal, qty: qtyVal }],
        sizeInput: '',
        sizePriceInput: '',
        sizeQtyInput: '',
      }));
      setSizeSuggestions([]);
    }
  };

  const handleRemoveSize = (size: string) => {
    setForm(f => ({ ...f, sizes: f.sizes.filter(s => s.size !== size) }));
  };

  const handleAddOrUpdateProduct = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!form.code || !form.name || !form.category || form.sizes.length === 0 || !form.image) return;
    const totalQty = form.sizes.reduce((sum, s) => sum + Number(s.qty), 0);
    if (editId) {
      // Update existing product
      setProducts(prev => prev.map(p =>
        p.id === editId
          ? { ...p, code: form.code, name: form.name, category: form.category, sizes: form.sizes, stock: totalQty, image: form.image }
          : p
      ));
      setEditId(null);
    } else {
      // Add new product
      setProducts((prev: WholesalerProduct[]) => [
        ...prev,
        {
          id: form.code + '_' + Date.now(),
          code: form.code,
          name: form.name,
          category: form.category,
          categoryId: '',
          brand: '',
          sizes: form.sizes,
          minQty: 1,
          stock: totalQty,
          image: form.image,
        },
      ]);
    }
    setForm({ code: '', name: '', category: '', sizes: [], sizeInput: '', sizePriceInput: '', sizeQtyInput: '', image: null, imageFile: null });
    setImagePreview(null);
    setSizeSuggestions([]);
  };

  const handleEditProduct = (product: WholesalerProduct) => {
      const handleDeleteProduct = (id: string) => {
        setProducts(prev => prev.filter(p => p.id !== id));
        if (editId === id) {
          setEditId(null);
          setForm({ code: '', name: '', category: '', sizes: [], sizeInput: '', sizePriceInput: '', sizeQtyInput: '', image: null, imageFile: null });
          setImagePreview(null);
        }
      };
    setEditId(product.id);
    setForm({
      code: product.code,
      name: product.name,
      category: product.category,
      sizes: product.sizes,
      sizeInput: '',
      sizePriceInput: '',
      sizeQtyInput: '',
      image: product.image,
      imageFile: null,
    });
    setImagePreview(product.image || null);
    setSizeSuggestions([]);
    setCategorySuggestions([]);
  };

  // Sidebar filter logic
  const filteredProducts = products.filter(p => {
    const matchesCategory = selectedCategory ? p.category === selectedCategory : true;
    const price = Number(p.sizes.find(s => s.size === selectedSize)?.price || 0);
    const min = minPrice ? Number(minPrice) : undefined;
    const max = maxPrice ? Number(maxPrice) : undefined;
    const matchesMin = min !== undefined ? price >= min : true;
    const matchesMax = max !== undefined ? price <= max : true;
    const matchesSize = selectedSize ? p.sizes.map(s => s.size).includes(selectedSize) : true;
    return matchesCategory && matchesMin && matchesMax && matchesSize;
  });

  return (
    <div style={{ display: 'flex', gap: 32 }}>
      {/* Sidebar with Filters, Create Item Code, and Item Code List */}
      <aside style={{ minWidth: 260, maxWidth: 300, background: '#f3f4f6', borderRadius: 16, padding: 24, boxShadow: '0 2px 8px #0001', height: 'fit-content', display: 'flex', flexDirection: 'column', gap: 24 }}>
        <div>
          <h3 style={{ color: '#2563eb', fontWeight: 700, marginBottom: 18 }}>Product Filters</h3>
          <div style={{ marginBottom: 18 }}>
            <label style={{ fontWeight: 600, color: '#444', marginBottom: 4, display: 'block' }}>Category</label>
            <select value={selectedCategory} onChange={e => setSelectedCategory(e.target.value)} style={{ width: '100%', padding: 8, borderRadius: 8, border: '1px solid #e5e7eb' }}>
              <option value="">All</option>
              {categoryOptions.map(cat => (
                <option key={cat} value={cat}>{cat}</option>
              ))}
            </select>
          </div>
          <div style={{ marginBottom: 18 }}>
            <label style={{ fontWeight: 600, color: '#444', marginBottom: 4, display: 'block' }}>Size</label>
            <select value={selectedSize} onChange={e => setSelectedSize(e.target.value)} style={{ width: '100%', padding: 8, borderRadius: 8, border: '1px solid #e5e7eb' }}>
              <option value="">All</option>
              {sizeOptions.map(size => (
                <option key={size} value={size}>{size}</option>
              ))}
            </select>
          </div>
          <div style={{ marginBottom: 18 }}>
            <label style={{ fontWeight: 600, color: '#444', marginBottom: 4, display: 'block' }}>Price Range (per unit)</label>
            <div style={{ display: 'flex', gap: 8 }}>
              <input type="number" min={0} value={minPrice} onChange={e => setMinPrice(e.target.value)} placeholder="Min" style={{ width: 70, border: '1px solid #e5e7eb', borderRadius: 6, padding: 6 }} />
              <span style={{ alignSelf: 'center', color: '#888' }}>-</span>
              <input type="number" min={0} value={maxPrice} onChange={e => setMaxPrice(e.target.value)} placeholder="Max" style={{ width: 70, border: '1px solid #e5e7eb', borderRadius: 6, padding: 6 }} />
            </div>
          </div>
          <button onClick={() => { setSelectedCategory(''); setSelectedSize(''); setMinPrice(''); setMaxPrice(''); }} style={{ marginTop: 8, padding: '8px 0', width: '100%', borderRadius: 8, background: '#2563eb', color: '#fff', fontWeight: 700, border: 'none', fontSize: 15, cursor: 'pointer' }}>Reset Filters</button>
        </div>
        {/* Create Item Code and List */}
        <div style={{ marginTop: 12 }}>
          <h3 style={{ color: '#a21caf', fontWeight: 700, marginBottom: 10, fontSize: 18 }}>Create Item Code</h3>
          <ItemCodeForm />
        </div>
      </aside>
      {/* Main Content */}
      <div style={{ flex: 1 }}>
        <div style={{ maxWidth: 900, margin: '40px auto', background: '#fff', borderRadius: 16, boxShadow: '0 4px 32px #0002', padding: 32 }}>
          <header style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 32 }}>
            <h1 style={{ color: '#2563eb', fontWeight: 900, fontSize: 32, letterSpacing: 1, margin: 0 }}>Add Product</h1>
            <span style={{ color: '#059669', fontWeight: 700, fontSize: 18 }}>Wholesaler Panel</span>
          </header>
          <form onSubmit={handleAddOrUpdateProduct} style={{ display: 'flex', flexWrap: 'wrap', gap: 32, marginBottom: 40, maxWidth: 700, background: '#f9fafb', borderRadius: 18, boxShadow: '0 4px 24px #0001', padding: 32, marginLeft: 'auto', marginRight: 'auto' }} autoComplete="off">
            <div style={{ flex: 1, minWidth: 220, display: 'flex', flexDirection: 'column', gap: 12 }}>
              <label style={{ fontWeight: 600, color: '#444' }}>Item Code</label>
              <input name="code" value={form.code} onChange={handleInput} required placeholder="e.g. ITEM001" style={{ border: '1px solid #e5e7eb', borderRadius: 8, padding: 10, fontSize: 16 }} autoComplete="off" />
            </div>
            <div style={{ flex: 1, minWidth: 220, display: 'flex', flexDirection: 'column', gap: 12, position: 'relative' }}>
              <label style={{ fontWeight: 600, color: '#444' }}>Category</label>
              <input name="category" value={form.category} onChange={handleInput} required placeholder="e.g. Shirts" style={{ border: '1px solid #e5e7eb', borderRadius: 8, padding: 10, fontSize: 16 }} autoComplete="off" />
              {categorySuggestions.length > 0 && (
                <ul style={{ position: 'absolute', top: 60, left: 0, right: 0, background: '#fff', border: '1px solid #e5e7eb', borderRadius: 8, zIndex: 10, listStyle: 'none', margin: 0, padding: 0, maxHeight: 180, overflowY: 'auto', boxShadow: '0 2px 8px #0001' }}>
                  {categorySuggestions.map(cat => (
                    <li key={cat} style={{ padding: '8px 12px', cursor: 'pointer', color: '#2563eb', fontWeight: 500 }} onClick={() => handleCategorySelect(cat)}>{cat}</li>
                  ))}
                </ul>
              )}
            </div>
            <div style={{ flex: 1, minWidth: 220, display: 'flex', flexDirection: 'column', gap: 12 }}>
              <label style={{ fontWeight: 600, color: '#444' }}>Name of Cloth</label>
              <input name="name" value={form.name} onChange={handleInput} required placeholder="e.g. Summer Shirt" style={{ border: '1px solid #e5e7eb', borderRadius: 8, padding: 10, fontSize: 16 }} />
            </div>
            <div style={{ flex: 1, minWidth: 220, display: 'flex', flexDirection: 'column', gap: 12 }}>
              <label style={{ fontWeight: 600, color: '#444' }}>Image of Cloth</label>
              <input type="file" accept="image/*" onChange={handleImage} required style={{ border: '1px solid #e5e7eb', borderRadius: 8, padding: 8 }} />
              {imagePreview && <img src={imagePreview} alt="Preview" style={{ width: 100, borderRadius: 8, marginTop: 8, alignSelf: 'center', boxShadow: '0 2px 8px #0001' }} />}
            </div>
            <div style={{ flex: 1, minWidth: 220, display: 'flex', flexDirection: 'column', gap: 12 }}>
              <label style={{ fontWeight: 600, color: '#444' }}>Available Sizes</label>
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 8, position: 'relative' }}>
                {form.sizes.map(({ size, price, qty }) => (
                  <span key={size} style={{ background: '#2563eb', color: '#fff', borderRadius: 6, padding: '4px 12px', fontWeight: 500, display: 'flex', alignItems: 'center', gap: 4 }}>
                    {size} <span style={{ fontWeight: 400, fontSize: 13, marginLeft: 4 }}>₹{price}</span> <span style={{ fontWeight: 400, fontSize: 13, marginLeft: 4 }}>Qty: {qty}</span>
                    <button type="button" onClick={() => handleRemoveSize(size)} style={{ background: 'none', border: 'none', color: '#fff', fontWeight: 700, cursor: 'pointer', fontSize: 14, marginLeft: 2 }}>&times;</button>
                  </span>
                ))}
                <div style={{ position: 'relative', display: 'flex', gap: 4 }}>
                  <input
                    type="text"
                    value={form.sizeInput}
                    onChange={handleSizeInput}
                    onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); handleAddSize(); } }}
                    placeholder="Size (e.g. M)"
                    style={{ border: '1px solid #e5e7eb', borderRadius: 6, padding: '4px 10px', minWidth: 60 }}
                  />
                  <input
                    type="number"
                    min={0}
                    value={form.sizePriceInput}
                    onChange={handleSizePriceInput}
                    placeholder="Price"
                    style={{ border: '1px solid #e5e7eb', borderRadius: 6, padding: '4px 10px', width: 70 }}
                  />
                  <input
                    type="number"
                    min={0}
                    value={form.sizeQtyInput}
                    onChange={handleSizeQtyInput}
                    placeholder="Qty"
                    style={{ border: '1px solid #e5e7eb', borderRadius: 6, padding: '4px 10px', width: 70 }}
                  />
                  <button type="button" onClick={handleAddSize} style={{ background: '#059669', color: '#fff', border: 'none', borderRadius: 6, padding: '4px 12px', fontWeight: 600, cursor: 'pointer' }}>Add</button>
                  {sizeSuggestions.length > 0 && (
                    <ul style={{ position: 'absolute', top: 36, left: 0, right: 0, background: '#fff', border: '1px solid #e5e7eb', borderRadius: 8, zIndex: 10, listStyle: 'none', margin: 0, padding: 0, maxHeight: 180, overflowY: 'auto', boxShadow: '0 2px 8px #0001' }}>
                      {sizeSuggestions.map(opt => (
                        <li key={opt} style={{ padding: '8px 12px', cursor: 'pointer', color: '#059669', fontWeight: 500 }} onClick={() => setForm(f => ({ ...f, sizeInput: opt }))}>{opt}</li>
                      ))}
                    </ul>
                  )}
                </div>
              </div>
            </div>
            <div style={{ flexBasis: '100%', display: 'flex', alignItems: 'flex-end', minHeight: 60, justifyContent: 'center', gap: 16 }}>
              <button type="submit" style={{ padding: '14px 0', borderRadius: 10, background: 'linear-gradient(90deg, #2563eb 0%, #059669 100%)', color: '#fff', fontWeight: 800, border: 'none', fontSize: 18, width: 220, boxShadow: '0 2px 8px #0001', letterSpacing: 1 }}>{editId ? 'Update Product' : 'Add Product'}</button>
              {editId && (
                <button type="button" onClick={() => { setEditId(null); setForm({ code: '', name: '', category: '', sizes: [], sizeInput: '', sizePriceInput: '', sizeQtyInput: '', image: null, imageFile: null }); setImagePreview(null); }} style={{ padding: '14px 0', borderRadius: 10, background: '#f43f5e', color: '#fff', fontWeight: 800, border: 'none', fontSize: 18, width: 160, boxShadow: '0 2px 8px #0001', letterSpacing: 1 }}>Cancel Edit</button>
              )}
            </div>
          </form>
        </div>
        {/* Show filtered products below the form */}
        <section>
          <h2 style={{ color: '#2563eb', fontWeight: 800, fontSize: 24, marginBottom: 16 }}>Added Products</h2>
          {filteredProducts.length === 0 ? (
            <div style={{ textAlign: 'center', color: '#aaa', padding: 32, fontSize: 18 }}>No products found.</div>
          ) : (
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 32, justifyContent: 'flex-start' }}>
              {filteredProducts.map((p) => (
                <div key={p.id} style={{ width: 260, background: '#fff', borderRadius: 14, boxShadow: '0 2px 12px #0001', padding: 18, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10, position: 'relative' }}>
                  <div style={{ width: 120, height: 120, background: '#f3f4f6', borderRadius: 10, display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 8 }}>
                    {p.image ? <img src={p.image} alt={p.name} style={{ maxWidth: '100%', maxHeight: '100%', borderRadius: 8 }} /> : <span style={{ color: '#bbb' }}>No Image</span>}
                  </div>
                  <div style={{ fontWeight: 700, fontSize: 18, color: '#2563eb', textAlign: 'center' }}>{p.name}</div>
                  <div style={{ color: '#059669', fontWeight: 600, fontSize: 15 }}>{p.category}</div>
                  <div style={{ color: '#444', fontSize: 14 }}>Item Code: <span style={{ fontWeight: 600 }}>{p.code}</span></div>
                  <div style={{ color: '#444', fontSize: 14 }}>Sizes, Prices & Qty:</div>
                  <ul style={{ listStyle: 'none', padding: 0, margin: 0, width: '100%' }}>
                    {p.sizes.map(({ size, price, qty }) => (
                      <li key={size} style={{ color: '#444', fontSize: 14, display: 'flex', justifyContent: 'space-between', padding: '2px 0' }}>
                        <span>{size}</span>
                        <span style={{ fontWeight: 600 }}>₹{price} | Qty: {qty}</span>
                      </li>
                    ))}
                  </ul>
                  <div style={{ position: 'absolute', top: 12, right: 12, display: 'flex', gap: 8 }}>
                    <button onClick={() => handleEditProduct(p)} style={{ background: '#2563eb', color: '#fff', border: 'none', borderRadius: 6, padding: '4px 12px', fontWeight: 600, cursor: 'pointer', fontSize: 14, boxShadow: '0 2px 8px #0001' }}>Edit</button>
                    <button onClick={() => handleDeleteProduct(p.id)} style={{ background: '#f43f5e', color: '#fff', border: 'none', borderRadius: 6, padding: '4px 12px', fontWeight: 600, cursor: 'pointer', fontSize: 14, boxShadow: '0 2px 8px #0001' }}>Delete</button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
};

export default AddStockMenu;
