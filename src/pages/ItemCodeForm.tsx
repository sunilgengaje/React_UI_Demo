import React, { useState } from 'react';

const categoryOptions = [
  'Shirts', 'Jeans', 'Kurta', 'Trousers', 'T-Shirts', 'Jackets', 'Sarees', 'Dresses', 'Shorts', 'Sweaters', 'Blazers', 'Other'
];

type ItemCodeEntry = {
  code: string;
  category: string;
};

function generateItemCode(category: string, existing: ItemCodeEntry[]): string {
  const prefix = category.replace(/[^A-Za-z0-9]/g, '').toUpperCase().slice(0, 3) || 'ITM';
  const sameCat = existing.filter(e => e.category === category);
  const nextNum = sameCat.length + 1;
  return `${prefix}${String(nextNum).padStart(3, '0')}`;
}

const ItemCodeForm: React.FC = () => {
  const [category, setCategory] = useState('');
  const [itemCodes, setItemCodes] = useState<ItemCodeEntry[]>([]);
  const [generatedCode, setGeneratedCode] = useState('');
  const [filterCategory, setFilterCategory] = useState('');
  const [categorySuggestions, setCategorySuggestions] = useState<string[]>([]);

  const handleCategoryInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setCategory(value);
    if (value.trim() === '') {
      setCategorySuggestions([]);
    } else {
      setCategorySuggestions(
        categoryOptions.filter(opt => opt.toLowerCase().includes(value.toLowerCase()))
      );
    }
  };

  const handleCategorySelect = (cat: string) => {
    setCategory(cat);
    setCategorySuggestions([]);
  };

  const handleGenerate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!category) return;
    const existing = itemCodes.find(ic => ic.category === category);
    if (existing) {
      setGeneratedCode(existing.code);
    } else {
      const code = generateItemCode(category, itemCodes);
      setItemCodes([...itemCodes, { code, category }]);
      setGeneratedCode(code);
    }
  };

  const filteredCodes = filterCategory
    ? itemCodes.filter(ic => ic.category === filterCategory)
    : itemCodes;

  return (
    <div style={{ maxWidth: 500, margin: '40px auto', background: '#fff', borderRadius: 16, boxShadow: '0 4px 32px #0002', padding: 32 }}>
      <h2 style={{ color: '#2563eb', fontWeight: 900, fontSize: 28, marginBottom: 24 }}>Create Item Code</h2>
      <form onSubmit={handleGenerate} style={{ display: 'flex', flexDirection: 'column', gap: 18, marginBottom: 24 }} autoComplete="off">
        <div style={{ position: 'relative' }}>
          <label style={{ fontWeight: 600, color: '#444', marginBottom: 4, display: 'block' }}>Category</label>
          <input
            value={category}
            onChange={handleCategoryInput}
            placeholder="Enter or select category"
            style={{ border: '1px solid #e5e7eb', borderRadius: 8, padding: 10, fontSize: 16, width: '100%' }}
            autoComplete="off"
          />
          {categorySuggestions.length > 0 && (
            <ul style={{ position: 'absolute', top: 48, left: 0, right: 0, background: '#fff', border: '1px solid #e5e7eb', borderRadius: 8, zIndex: 10, listStyle: 'none', margin: 0, padding: 0, maxHeight: 180, overflowY: 'auto', boxShadow: '0 2px 8px #0001' }}>
              {categorySuggestions.map(cat => (
                <li key={cat} style={{ padding: '8px 12px', cursor: 'pointer', color: '#2563eb', fontWeight: 500 }} onClick={() => handleCategorySelect(cat)}>{cat}</li>
              ))}
            </ul>
          )}
        </div>
        <button type="submit" style={{ padding: '12px 0', borderRadius: 10, background: 'linear-gradient(90deg, #2563eb 0%, #059669 100%)', color: '#fff', fontWeight: 800, border: 'none', fontSize: 18, marginTop: 8, boxShadow: '0 2px 8px #0001', letterSpacing: 1 }}>Generate Item Code</button>
      </form>
      {generatedCode && (
        <div style={{ marginBottom: 24, color: '#059669', fontWeight: 700, fontSize: 20, textAlign: 'center' }}>
          Item Code: <span style={{ fontWeight: 900 }}>{generatedCode}</span>
        </div>
      )}
      <div style={{ marginBottom: 18 }}>
        <label style={{ fontWeight: 600, color: '#444', marginBottom: 4, display: 'block' }}>Filter by Category</label>
        <select value={filterCategory} onChange={e => setFilterCategory(e.target.value)} style={{ width: '100%', padding: 8, borderRadius: 8, border: '1px solid #e5e7eb' }}>
          <option value="">All</option>
          {categoryOptions.map(cat => (
            <option key={cat} value={cat}>{cat}</option>
          ))}
        </select>
      </div>
      <div style={{ maxHeight: 220, overflowY: 'auto', background: '#f9fafb', borderRadius: 8, boxShadow: '0 1px 4px #0001', padding: 12 }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 15 }}>
          <thead>
            <tr style={{ background: '#f3f4f6' }}>
              <th style={{ padding: 8, textAlign: 'left' }}>Item Code</th>
              <th style={{ padding: 8, textAlign: 'left' }}>Category</th>
            </tr>
          </thead>
          <tbody>
            {filteredCodes.length === 0 ? (
              <tr><td colSpan={2} style={{ textAlign: 'center', color: '#aaa', padding: 16 }}>No item codes</td></tr>
            ) : (
              filteredCodes.map(ic => (
                <tr key={ic.code}>
                  <td style={{ padding: 8 }}>{ic.code}</td>
                  <td style={{ padding: 8 }}>{ic.category}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default ItemCodeForm;
