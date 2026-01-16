import React, { useState } from 'react';

// --- Wholesaler Product Upload Menu ---

type WholesalerProduct = {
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
  price?: string;
};
const WholesalerProductUploadMenu: React.FC = () => {

  const [products, setProducts] = useState<WholesalerProduct[]>([]);
  const [form, setForm] = useState<{
    name: string;
    price: string;
    sizes: string[];
    pricePerUnit: string;
    image: string | null;
    imageFile: File | null;
  }>({
    name: '',
    price: '',
    sizes: [],
    pricePerUnit: '',
    image: null,
    imageFile: null,
  });
  const [imagePreview, setImagePreview] = useState<string | null>(null);


  const handleInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setForm((f) => ({ ...f, [name]: value }));
  };


  const handleImage = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setForm((f) => ({ ...f, imageFile: file }));
      const reader = new FileReader();
      reader.onload = (ev) => {
        setForm((f) => ({ ...f, image: ev.target?.result as string }));
        setImagePreview(ev.target?.result as string);
      };
      reader.readAsDataURL(file);
    }
  };





  const handleAddProduct = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!form.name || !form.price || !form.pricePerUnit || form.sizes.length === 0 || !form.image) return;
    setProducts((prev: WholesalerProduct[]) => [
      ...prev,
      {
        id: form.name + '_' + Date.now(),
        name: form.name,
        category: '',
        categoryId: '',
        brand: '',
        size: form.sizes.join(','),
        minQty: 1,
        rate: Number(form.pricePerUnit),
        stock: 0,
        image: form.image,
        price: form.price,
      },
    ]);
    setForm({ name: '', price: '', sizes: [], pricePerUnit: '', image: null, imageFile: null });
    setImagePreview(null);
  };

  return (
    <div style={{ maxWidth: 500, margin: '40px auto', background: '#f3f4f6', padding: 24, borderRadius: 12 }}>
      <h3 style={{ margin: 0, marginBottom: 16, color: '#2563eb', textAlign: 'center' }}>Upload Product Details</h3>
      <form onSubmit={handleAddProduct} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        <label>Image of Cloth
          <input type="file" accept="image/*" onChange={handleImage} required />
        </label>
        {imagePreview && <img src={imagePreview} alt="Preview" style={{ width: 80, borderRadius: 6, marginBottom: 8 }} />}
        <label>Name of Cloth
          <input name="name" value={form.name} onChange={handleInput} required />
        </label>
        <label>Price
          <input name="price" type="number" min={0} value={form.price} onChange={handleInput} required />
        </label>
        <label>Available Sizes</label>
        <input name="sizes" value={form.sizes.join(', ')} readOnly style={{ background: '#f3f4f6', color: '#888', marginBottom: 8 }} placeholder="e.g. S, M, L" />
        <label>Price Per Unit
          <input name="pricePerUnit" type="number" min={0} value={form.pricePerUnit} onChange={handleInput} required />
        </label>
        <button type="submit" style={{ padding: '8px 20px', borderRadius: 8, background: '#059669', color: '#fff', fontWeight: 700, border: 'none', fontSize: 16, cursor: 'pointer' }}>Add Product</button>
      </form>
      <h4 style={{ marginTop: 32, color: '#2563eb' }}>Uploaded Products</h4>
      <div style={{ maxHeight: 300, overflowY: 'auto' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 14, background: '#fff', borderRadius: 12 }}>
          <thead>
            <tr style={{ background: '#f3f4f6' }}>
              <th>Image</th>
              <th>Name</th>
              <th>Price</th>
              <th>Sizes</th>
              <th>Price/Unit</th>
            </tr>
          </thead>
          <tbody>
            {products.map((p: WholesalerProduct) => (
              <tr key={p.id}>
                <td>{p.image ? <img src={p.image} alt={p.name} style={{ width: 48, borderRadius: 6 }} /> : '-'}</td>
                <td>{p.name}</td>
                <td>{p.price}</td>
                <td>{p.size}</td>
                <td>{p.rate}</td>
              </tr>
            ))}
            {products.length === 0 && (
              <tr><td colSpan={5} style={{ textAlign: 'center', color: '#888' }}>No products uploaded yet.</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default WholesalerProductUploadMenu;
