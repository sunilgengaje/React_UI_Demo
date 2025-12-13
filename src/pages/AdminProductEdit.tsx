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
    <div style={{ padding: 24 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 18 }}>
        <h2>{isNew ? 'Create Product' : `Edit Product — ${existing?.name ?? id}`}</h2>
        <div>
          <button className="action-btn" onClick={() => navigate('/dashboard')}>Back</button>
          <button style={{ marginLeft: 8 }} className="action-btn" onClick={save}>Save</button>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '320px 1fr', gap: 20 }}>
        <div>
          <div style={{ width: '100%', height: 240, borderRadius: 12, background: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 2px 8px rgba(0,0,0,0.06)' }}>
            <div style={{ fontSize: 64 }}>{preview || form.image}</div>
          </div>
          <div style={{ marginTop: 12 }}>
            <input type="file" accept="image/*" onChange={onFile} />
            <div style={{ fontSize: 12, color: '#718096', marginTop: 6 }}>Image upload is local preview only.</div>
          </div>
        </div>

        <div style={{ background: 'white', padding: 18, borderRadius: 12, boxShadow: '0 2px 8px rgba(0,0,0,0.06)' }}>
          <label style={{ display: 'block', marginBottom: 8 }}>
            Name
            <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} style={{ width: '100%', padding: 8, marginTop: 6 }} />
          </label>

          <label style={{ display: 'block', marginBottom: 8 }}>
            Category
            <input value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} style={{ width: '100%', padding: 8, marginTop: 6 }} />
          </label>

          <div style={{ display: 'flex', gap: 8 }}>
            <label style={{ flex: 1 }}>
              Price
              <input type="number" value={form.price as any} onChange={(e) => setForm({ ...form, price: Number(e.target.value) })} style={{ width: '100%', padding: 8, marginTop: 6 }} />
            </label>
            <label style={{ flex: 1 }}>
              Original Price
              <input type="number" value={form.originalPrice as any} onChange={(e) => setForm({ ...form, originalPrice: Number(e.target.value) })} style={{ width: '100%', padding: 8, marginTop: 6 }} />
            </label>
          </div>

          <label style={{ display: 'block', marginTop: 8 }}>
            Discount (%)
            <input type="number" value={form.discount as any} onChange={(e) => setForm({ ...form, discount: Number(e.target.value) })} style={{ width: 160, padding: 8, marginTop: 6 }} />
          </label>

          <label style={{ display: 'block', marginTop: 8 }}>
            Description
            <textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} style={{ width: '100%', padding: 8, marginTop: 6 }} />
          </label>

        </div>
      </div>
    </div>
  )
}

export default AdminProductEdit
