

import React, { useState } from 'react';
import './Dashboard.css';

// --- Types and Constants ---
interface WholesalerProduct {
  id: string;
  name: string;
  category: string;
  categoryId: string;
  brand: string;
  size: string;
  minQty: number;
  rate: number;
  stock: number;
  image: string | null;
}

const initialProducts: WholesalerProduct[] = [];

const sizeOptions = ['XS','S','M','L','XL','2XL','3XL','4XL','5XL','6XL','7XL','8XL','9XL','10XL'];
const colorOptions = [
  'Black', 'White', 'Red', 'Blue', 'Green', 'Yellow', 'Pink', 'Purple', 'Orange', 'Brown', 'Grey', 'Navy', 'Beige', 'Maroon', 'Olive', 'Teal', 'Cyan', 'Magenta', 'Lime', 'Indigo', 'Violet', 'Gold', 'Silver', 'Coral', 'Turquoise', 'Mint', 'Peach', 'Lavender', 'Charcoal', 'Khaki', 'Mustard', 'Sky Blue', 'Royal Blue', 'Emerald', 'Fuchsia', 'Tan', 'Rust', 'Burgundy', 'Cream', 'Copper', 'Plum', 'Sage', 'Sand', 'Aqua', 'Denim', 'Chocolate', 'Ivory', 'Lilac', 'Slate', 'Wine', 'Other'
];

// Category to ID mapping (static for common, hash for custom)
const categoryIdMap: Record<string, string> = {
  'Shirt': 'CAT001',
  'T-Shirt': 'CAT002',
  'Jeans': 'CAT003',
  'Trouser': 'CAT004',
  'Kurta': 'CAT005',
  'Jacket': 'CAT006',
  'Sweater': 'CAT007',
  'Shorts': 'CAT008',
  'Track Pant': 'CAT009',
  'Blazer': 'CAT010',
  'Suit': 'CAT011',
  'Saree': 'CAT012',
  'Dress': 'CAT013',
  'Top': 'CAT014',
  'Skirt': 'CAT015',
  'Leggings': 'CAT016',
  'Dupatta': 'CAT017',
  'Other': 'CAT999',
};

// Add Stock Form Component (move outside main component)
interface AddStockFormProps {
  products: WholesalerProduct[];
  setProducts: React.Dispatch<React.SetStateAction<WholesalerProduct[]>>;
}

const AddStockForm: React.FC<AddStockFormProps> = ({ products, setProducts }) => {
  const [itemCode, setItemCode] = React.useState('');
  const [qty, setQty] = React.useState(1);
  const [msg, setMsg] = React.useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const idx = products.findIndex(p => p.id === itemCode);
    if (idx === -1) {
      setMsg('Item code not found.');
      return;
    }
    if (qty <= 0) {
      setMsg('Quantity must be positive.');
      return;
    }
    const updated = [...products];
    updated[idx] = { ...updated[idx], stock: updated[idx].stock + qty };
    setProducts(updated);
    setMsg(`Added ${qty} to ${itemCode}.`);
    setItemCode('');
    setQty(1);
  };

  return (
    <form onSubmit={handleSubmit} style={{ display: 'flex', gap: 16, alignItems: 'center', flexWrap: 'wrap', justifyContent: 'center' }}>
      <input
        type="text"
        placeholder="Item Code"
        value={itemCode}
        onChange={e => setItemCode(e.target.value)}
        list="itemid-list"
        style={{ padding: 8, borderRadius: 6, border: '1px solid #ccc', minWidth: 120 }}
        required
      />
      <input
        type="number"
        min={1}
        placeholder="Quantity"
        value={qty}
        onChange={e => setQty(Number(e.target.value))}
        style={{ padding: 8, borderRadius: 6, border: '1px solid #ccc', minWidth: 80 }}
        required
      />
      <button type="submit" style={{ padding: '8px 20px', borderRadius: 8, background: '#059669', color: '#fff', fontWeight: 700, border: 'none', fontSize: 16, cursor: 'pointer' }}>Add Stock</button>
      {msg && <span style={{ color: msg.includes('not found') ? '#e53935' : '#059669', marginLeft: 12 }}>{msg}</span>}
    </form>
  );
};

function getCategoryId(category: string): string {
  if (categoryIdMap[category]) return categoryIdMap[category];
  // Simple hash for custom categories
  let hash = 0;
  for (let i = 0; i < category.length; i++) {
    hash = ((hash << 5) - hash) + category.charCodeAt(i);
    hash |= 0;
  }
  return 'CAT' + Math.abs(hash).toString().padStart(4, '0');
}

const WholesalerDashboard: React.FC = () => {
  // Map of categoryId to array of item ids
  const [categoryItemsMap, setCategoryItemsMap] = useState<Record<string, string[]>>({});
  const [products, setProducts] = useState<WholesalerProduct[]>(initialProducts);
  const [form, setForm] = useState<Omit<WholesalerProduct, 'id' | 'categoryId'> & {
    setSizes: string[];
    setQty: number;
    colors: string[];
    totalQty: number;
    id?: string;
    categoryId?: string;
    brand: string;
  }>({
    name: '',
    category: '',
    size: '',
    minQty: 1,
    rate: 0,
    stock: 0,
    image: null,
    setSizes: [],
    setQty: 1,
    colors: [],
    totalQty: 1,
    brand: '',
  });
  const [imagePreview, setImagePreview] = useState<string | null>(null);

  const handleInput = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setForm(f => ({ ...f, [name]: name === 'rate' || name === 'stock' || name === 'totalQty' ? Number(value) : value }));
  };

  const handleImage = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = ev => {
        setForm(f => ({ ...f, image: ev.target?.result as string }));
        setImagePreview(ev.target?.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleAddProduct = (e: React.FormEvent) => {
    e.preventDefault();
    let totalQty = form.totalQty;
    if (form.setSizes.length > 0 && form.setQty > 0) {
      totalQty = form.setSizes.length * form.setQty;
    }
    const categoryId = getCategoryId(form.category.trim());
    // Use a deterministic item id based on name+category+brand for demo (or use a better unique key in real app)
    const itemId = (form.id || (form.name + '_' + form.category + '_' + (form.brand || '')).replace(/\s+/g, '').toLowerCase());
    setProducts(prev => {
      const idx = prev.findIndex(p => p.id === itemId);
      if (idx !== -1) {
        // Update stock for existing item
        const updated = [...prev];
        updated[idx] = { ...updated[idx], stock: (updated[idx].stock || 0) + totalQty, minQty: totalQty };
        return updated;
      }
      // New item
      return [
        ...prev,
        {
          id: itemId,
          name: form.name,
          category: form.category,
          categoryId,
          brand: form.brand,
          size: form.size,
          minQty: totalQty,
          rate: form.rate,
          stock: totalQty,
          image: form.image,
        },
      ];
    });
    setCategoryItemsMap(prev => {
      const updated = { ...prev };
      if (!updated[categoryId]) updated[categoryId] = [];
      if (!updated[categoryId].includes(itemId)) {
        updated[categoryId] = [...updated[categoryId], itemId];
      }
      return updated;
    });
    setForm({ name: '', category: '', size: '', minQty: 1, rate: 0, stock: 0, image: null, setSizes: [], setQty: 1, colors: [], totalQty: 1, brand: '' });
    setImagePreview(null);
  };

  return (
    <div className="dashboard-container">
      <h2 style={{
        margin: 0,
        fontWeight: 700,
        fontSize: 30,
        letterSpacing: 1,
        flex: '1 1 0%',
        textAlign: 'center',
        color: 'rgb(45, 45, 45)'
      }}>Offline Sale Dashboard</h2>
      <form className="product-form" onSubmit={handleAddProduct} style={{ marginBottom: 32, background: '#fff', padding: 24, borderRadius: 12 }}>
        <div className="form-row">
          <label>Item Name</label>
          <input name="name" value={form.name} onChange={handleInput} required />
        </div>
        <div className="form-row">
          <label>Category</label>
          <input
            name="category"
            value={form.category}
            onChange={handleInput}
            list="category-list"
            required
            autoComplete="off"
          />
          <datalist id="category-list">
            {['Shirt', 'T-Shirt', 'Jeans', 'Trouser', 'Kurta', 'Jacket', 'Sweater', 'Shorts', 'Track Pant', 'Blazer', 'Suit', 'Saree', 'Dress', 'Top', 'Skirt', 'Leggings', 'Dupatta', 'Other'].map(cat => (
              <option value={cat} key={cat} />
            ))}
          </datalist>
        </div>

        <div className="form-row">
          <label>Brand</label>
          <input
            name="brand"
            value={form.brand || ''}
            onChange={e => setForm(f => ({ ...f, brand: e.target.value }))}
            list="brand-list"
            autoComplete="off"
          />
          <datalist id="brand-list">
            {['Levis', 'Nike', 'Adidas', 'Puma', 'Zara', 'H&M', 'Allen Solly', 'Peter England', 'Raymond', 'Van Heusen', 'Mufti', 'Wrangler', 'Pepe Jeans', 'UCB', 'Arrow', 'Other'].map(brand => (
              <option value={brand} key={brand} />
            ))}
          </datalist>
        </div>

        <div className="form-row">
          <label>Item ID</label>
          <input
            name="id"
            value={form.id || ''}
            onChange={e => setForm(f => ({ ...f, id: e.target.value }))}
            list="itemid-list"
            autoComplete="off"
          />
          <datalist id="itemid-list">
            {products.map(p => (
              <option value={p.id} key={p.id} />
            ))}
          </datalist>
        </div>
        <div className="form-row">
          <label>Size</label>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
            {sizeOptions.map(sizeOption => (
              <button
                type="button"
                key={sizeOption}
                disabled={form.setSizes.length > 0}
                style={{
                  padding: '4px 12px',
                  borderRadius: 6,
                  border: form.size === sizeOption ? '2px solid #2563eb' : '1px solid #ccc',
                  background: form.size === sizeOption ? '#2563eb' : '#f3f4f6',
                  color: form.size === sizeOption ? '#fff' : '#222',
                  fontWeight: 500,
                  cursor: form.setSizes.length > 0 ? 'not-allowed' : 'pointer',
                  opacity: form.setSizes.length > 0 ? 0.5 : 1,
                }}
                onClick={() => {
                  if (form.setSizes.length === 0) {
                    if (form.size === sizeOption) return; // Only allow deselect on double click
                    setForm(f => ({ ...f, size: sizeOption }));
                  }
                }}
                onDoubleClick={() => {
                  if (form.setSizes.length === 0 && form.size === sizeOption) {
                    setForm(f => ({ ...f, size: '' }));
                  }
                }}
              >
                {sizeOption}
              </button>
            ))}
          </div>
        </div>
        <div className="form-row">
          <label>Set</label>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, alignItems: 'center' }}>
            {sizeOptions.map(sizeOption => (
              <button
                type="button"
                key={sizeOption}
                disabled={!!form.size}
                style={{
                  padding: '4px 12px',
                  borderRadius: 6,
                  border: form.setSizes.includes(sizeOption) ? '2px solid #059669' : '1px solid #ccc',
                  background: form.setSizes.includes(sizeOption) ? '#059669' : '#f3f4f6',
                  color: form.setSizes.includes(sizeOption) ? '#fff' : '#222',
                  fontWeight: 500,
                  cursor: form.size ? 'not-allowed' : 'pointer',
                  opacity: form.size ? 0.5 : 1,
                }}
                onClick={() => {
                  if (!form.size) {
                    setForm(f => ({
                      ...f,
                      setSizes: f.setSizes.includes(sizeOption)
                        ? f.setSizes.filter(s => s !== sizeOption)
                        : [...f.setSizes, sizeOption]
                    }));
                  }
                }}
              >
                {sizeOption}
              </button>
            ))}
            <span style={{ marginLeft: 16 }}>Set Qty:</span>
            <input
              type="number"
              min={1}
              style={{ width: 60, marginLeft: 8 }}
              value={form.setQty}
              onChange={e => setForm(f => ({ ...f, setQty: Number(e.target.value) }))}
              required
              disabled={!!form.size}
            />
          </div>
        </div>
        <div className="form-row">
          <label>Available Color</label>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
            {colorOptions.map(color => {
              // Try to use a color name for background, fallback to gray if not valid
              const isSelected = form.colors.includes(color);
              const background = isSelected ? color.toLowerCase().replace(/ /g, '') : '#f3f4f6';
              const border = isSelected ? '2px solid #a21caf' : '1px solid #ccc';
              const textColor = isSelected ? '#fff' : '#222';
              return (
                <button
                  type="button"
                  key={color}
                  style={{
                    padding: '4px 12px',
                    borderRadius: 6,
                    border,
                    background,
                    color: textColor,
                    fontWeight: 500,
                    cursor: 'pointer',
                    minWidth: 60,
                    display: 'flex',
                    alignItems: 'center',
                    gap: 6,
                  }}
                  onClick={() => setForm(f => ({
                    ...f,
                    colors: f.colors.includes(color)
                      ? f.colors.filter(c => c !== color)
                      : [...f.colors, color]
                  }))}
                >
                  <span
                    style={{
                      display: 'inline-block',
                      width: 16,
                      height: 16,
                      borderRadius: '50%',
                      background: color.toLowerCase().replace(/ /g, ''),
                      border: '1px solid #ccc',
                      marginRight: 4,
                    }}
                  />
                  {color}
                </button>
              );
            })}
          </div>
        </div>
        <div className="form-row">
          <label>Total Quantity</label>
          <input
            name="totalQty"
            type="number"
            min={1}
            value={form.setSizes.length > 0 ? form.setSizes.length * form.setQty : form.totalQty}
            onChange={handleInput}
            required
            readOnly={form.setSizes.length > 0}
            style={form.setSizes.length > 0 ? { background: '#f3f4f6', color: '#888' } : {}}
          />
        </div>
        <div className="form-row">
          <label>Per Unit Rate (₹)</label>
          <input name="rate" type="number" min={0} value={form.rate} onChange={handleInput} required />
        </div>
        <div className="form-row">
          <label>Total Rate (₹)</label>
          <input
            name="totalRate"
            type="number"
            value={
              (form.rate > 0 && (form.setSizes.length > 0 ? form.setSizes.length * form.setQty : form.totalQty))
                ? form.rate * (form.setSizes.length > 0 ? form.setSizes.length * form.setQty : form.totalQty)
                : 0
            }
            readOnly
            style={{ background: '#f3f4f6', color: '#888' }}
          />
        </div>
        <div className="form-row">
          <label>Image</label>
          <input name="image" type="file" accept="image/*" onChange={handleImage} />
          {imagePreview && <img src={imagePreview} alt="Preview" style={{ width: 60, marginLeft: 12, borderRadius: 6 }} />}
        </div>
        <button type="submit" className="save-btn">Add Product</button>
      </form>
      <div style={{ overflowX: 'auto' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 14, minWidth: 900, background: '#fff', borderRadius: 12 }}>
          <thead>
            <tr style={{ background: '#f3f4f6' }}>
              <th>Image</th>
              <th>Sr</th>
              <th>Item Name</th>
              <th>Category</th>
              <th>Category ID</th>
              <th>Item IDs in Category</th>
              <th>Size</th>
              <th>Total Quantity</th>
              <th>Per Unit Rate (₹)</th>
              <th>Total Rate (₹)</th>
              <th>Stock</th>
            </tr>
          </thead>
          <tbody>
            {products.map((p, i) => (
              <tr key={p.id}>
                <td>{p.image ? <img src={p.image} alt={p.name} style={{ width: 48, borderRadius: 6 }} /> : '-'}</td>
                <td>{i + 1}</td>
                <td>{p.name}</td>
                <td>{p.category}</td>
                <td>{p.categoryId}</td>
                <td style={{ fontSize: 12, color: '#666' }}>
                  {(categoryItemsMap[p.categoryId] || []).join(', ')}
                </td>
                <td>{p.size}</td>
                <td>{p.minQty}</td>
                <td>{p.rate}</td>
                <td>{p.minQty * p.rate}</td>
                <td>{p.stock}</td>
              </tr>
            ))}
            {products.length === 0 && (
              <tr><td colSpan={11} style={{ textAlign: 'center', color: '#888' }}>No products added yet.</td></tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Add Stock Form */}
      <div style={{ marginTop: 32, background: '#f3f4f6', padding: 24, borderRadius: 12, maxWidth: 500, marginLeft: 'auto', marginRight: 'auto' }}>
        <h3 style={{ margin: 0, marginBottom: 16, color: '#2563eb', textAlign: 'center' }}>Add Stock to Item</h3>
        <AddStockForm products={products} setProducts={setProducts} />
      </div>
    </div>
  );
};

export default WholesalerDashboard;
