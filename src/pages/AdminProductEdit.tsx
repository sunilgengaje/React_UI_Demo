import React, { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useSelector, useDispatch } from 'react-redux'
import type { RootState } from '../app/store'
import type { Product } from '../features/ecommerce/productSlice'
import { updateProduct, addProduct } from '../features/ecommerce/productSlice'

const AdminProductEdit: React.FC = () => {
  const { id } = useParams()
  const navigate = useNavigate()
  const dispatch = useDispatch()
  const products = useSelector((s: RootState) => s.products.products)

  const existing = id ? products.find((p) => p.id === id) ?? null : null
  const isNew = id === 'new' || id == null

  const [form, setForm] = useState<Partial<Product>>({
    name: '',
    category: 'Casual Wear',
    price: 0,
    originalPrice: 0,
    discount: 0,
    image: '🆕',
    description: '',
    rating: 0,
    reviews: 0,
    sizes: ['S', 'M', 'L'],
    colors: ['Default'],
  })

  const [preview, setPreview] = useState<string | null>(null)

  useEffect(() => {
    if (existing) {
      setForm(existing)
      setPreview(existing.image)
    }
  }, [existing])

  const onFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files && e.target.files[0]
    if (!f) return
    const reader = new FileReader()
    reader.onload = () => setPreview(String(reader.result))
    reader.readAsDataURL(f)
  }

  const save = () => {
    if (isNew) {
      const newProd: Product = {
        id: `p-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
        name: String(form.name || 'Untitled'),
        category: String(form.category || 'Casual Wear'),
        price: Number(form.price || 0),
        originalPrice: Number(form.originalPrice || form.price || 0),
        discount: Number(form.discount || 0),
        image: preview || String(form.image || '🆕'),
        description: String(form.description || ''),
        rating: Number(form.rating || 0),
        reviews: Number(form.reviews || 0),
        sizes: form.sizes || ['S', 'M', 'L'],
        colors: form.colors || ['Default'],
      }
      dispatch(addProduct(newProd))
      navigate('/dashboard')
      return
    }

    if (existing) {
      const updated: Product = {
        ...existing,
        name: String(form.name || existing.name),
        category: String(form.category || existing.category),
        price: Number(form.price ?? existing.price),
        originalPrice: Number(form.originalPrice ?? existing.originalPrice),
        discount: Number(form.discount ?? existing.discount),
        image: preview || existing.image,
        description: String(form.description ?? existing.description),
        rating: Number(form.rating ?? existing.rating),
        reviews: Number(form.reviews ?? existing.reviews),
        sizes: form.sizes || existing.sizes,
        colors: form.colors || existing.colors,
      }
      dispatch(updateProduct(updated))
      navigate('/dashboard')
    }
  }

  return (
    <div style={{ padding: 32, fontFamily: 'Inter, Segoe UI, Arial, sans-serif', background: '#f7fafc', minHeight: '100vh' }}>
      <div style={{ maxWidth: 1100, margin: '0 auto' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 28 }}>
          <div>
            <h2 style={{ fontWeight: 900, fontSize: 32, color: '#2563eb', margin: 0 }}>{isNew ? 'Add New Product' : `Edit Product — ${existing?.name ?? id}`}</h2>
            <div style={{ color: '#64748b', fontSize: 16, marginTop: 4 }}>Create a new product and add it to your catalog.</div>
          </div>
          <div>
            <button className="action-btn" onClick={() => navigate('/dashboard')}>Back</button>
            <button style={{ marginLeft: 12, padding: '12px 32px', borderRadius: 10, background: 'linear-gradient(90deg, #2563eb 0%, #059669 100%)', color: '#fff', fontWeight: 800, border: 'none', fontSize: 18, boxShadow: '0 2px 8px #0001', letterSpacing: 1, cursor: 'pointer', transition: 'background 0.2s' }} onClick={save}>Save</button>
          </div>
        </div>

        <div style={{
          display: 'grid',
          gridTemplateColumns: '360px 1fr',
          gap: 40,
          alignItems: 'flex-start',
          background: 'none',
          marginTop: 16
        }}>
          {/* Image Upload Card */}
          <div style={{ background: '#fff', borderRadius: 18, boxShadow: '0 4px 24px #0002', padding: 32, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 22 }}>
            <div style={{ width: 200, height: 200, borderRadius: 14, background: '#f3f4f6', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 2px 8px #0001', marginBottom: 8 }}>
              <div style={{ fontSize: 72 }}>{preview || form.image}</div>
            </div>
            <input type="file" accept="image/*" onChange={onFile} style={{ marginBottom: 6 }} />
            <div style={{ fontSize: 13, color: '#64748b', textAlign: 'center' }}>Image upload is local preview only.</div>
          </div>

          {/* Product Details Card */}
          <div style={{ background: '#fff', padding: '36px 44px', borderRadius: 18, boxShadow: '0 4px 24px #0002', display: 'flex', flexDirection: 'column', gap: 28 }}>
            <div style={{ fontWeight: 700, fontSize: 22, color: '#2563eb', marginBottom: 8 }}>Product Details</div>
            {/* Row 1: Name, Category */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24 }}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                <label style={{ fontWeight: 600, color: '#444', marginBottom: 2 }}>Name</label>
                <input value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} style={{ width: '100%', padding: 12, borderRadius: 8, border: '1.5px solid #e5e7eb', fontSize: 16, transition: 'border 0.2s' }} />
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                <label style={{ fontWeight: 600, color: '#444', marginBottom: 2 }}>Category</label>
                <input value={form.category} onChange={e => setForm({ ...form, category: e.target.value })} style={{ width: '100%', padding: 12, borderRadius: 8, border: '1.5px solid #e5e7eb', fontSize: 16, transition: 'border 0.2s' }} />
              </div>
            </div>
            {/* Row 2: Barcode, Purchase Price */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24 }}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                <label style={{ fontWeight: 600, color: '#444', marginBottom: 2 }}>Barcode</label>
                <input value={form.barcode || ''} onChange={e => setForm({ ...form, barcode: e.target.value })} style={{ width: '100%', padding: 12, borderRadius: 8, border: '1.5px solid #e5e7eb', fontSize: 16, transition: 'border 0.2s' }} />
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                <label style={{ fontWeight: 600, color: '#444', marginBottom: 2 }}>Purchase Price</label>
                <input type="number" value={form.purchasePrice as any || ''} onChange={e => setForm({ ...form, purchasePrice: Number(e.target.value) })} style={{ width: '100%', padding: 12, borderRadius: 8, border: '1.5px solid #e5e7eb', fontSize: 16, transition: 'border 0.2s' }} />
              </div>
            </div>
            {/* Row 3: Price, Original Price, Discount */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 24 }}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                <label style={{ fontWeight: 600, color: '#444', marginBottom: 2 }}>Price</label>
                <input type="number" value={form.price as any} onChange={e => setForm({ ...form, price: Number(e.target.value) })} style={{ width: '100%', padding: 12, borderRadius: 8, border: '1.5px solid #e5e7eb', fontSize: 16, transition: 'border 0.2s' }} />
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                <label style={{ fontWeight: 600, color: '#444', marginBottom: 2 }}>Original Price</label>
                <input type="number" value={form.originalPrice as any} onChange={e => setForm({ ...form, originalPrice: Number(e.target.value) })} style={{ width: '100%', padding: 12, borderRadius: 8, border: '1.5px solid #e5e7eb', fontSize: 16, transition: 'border 0.2s' }} />
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                <label style={{ fontWeight: 600, color: '#444', marginBottom: 2 }}>Discount (%)</label>
                <input type="number" value={form.discount as any} onChange={e => setForm({ ...form, discount: Number(e.target.value) })} style={{ width: '100%', padding: 12, borderRadius: 8, border: '1.5px solid #e5e7eb', fontSize: 16, transition: 'border 0.2s' }} />
              </div>
            </div>
            {/* Row 4: Sizes, Colors */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24 }}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                <label style={{ fontWeight: 600, color: '#444', marginBottom: 2 }}>Sizes (comma separated)</label>
                <input value={form.sizes ? form.sizes.join(', ') : ''} onChange={e => setForm({ ...form, sizes: e.target.value.split(',').map(s => s.trim()).filter(Boolean) })} style={{ width: '100%', padding: 12, borderRadius: 8, border: '1.5px solid #e5e7eb', fontSize: 16, transition: 'border 0.2s' }} placeholder="e.g. S, M, L, XL" />
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                <label style={{ fontWeight: 600, color: '#444', marginBottom: 2 }}>Colors (comma separated)</label>
                <input value={form.colors ? form.colors.join(', ') : ''} onChange={e => setForm({ ...form, colors: e.target.value.split(',').map(c => c.trim()).filter(Boolean) })} style={{ width: '100%', padding: 12, borderRadius: 8, border: '1.5px solid #e5e7eb', fontSize: 16, transition: 'border 0.2s' }} placeholder="e.g. Red, Blue, Green" />
              </div>
            </div>
            <div style={{ height: 1, background: '#e5e7eb', margin: '24px 0' }} />
            {/* Description */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              <label style={{ fontWeight: 600, color: '#444', marginBottom: 2 }}>Description</label>
              <textarea value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} style={{ width: '100%', padding: 12, borderRadius: 8, border: '1.5px solid #e5e7eb', minHeight: 80, fontSize: 16, transition: 'border 0.2s' }} />
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default AdminProductEdit
