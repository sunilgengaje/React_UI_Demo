
import React, { useRef, useState } from 'react';
import { useAppSelector } from '../hooks/reduxHooks';
import type { Product } from '../features/ecommerce/productSlice';
import Barcode from 'react-barcode';

const PrintLabels: React.FC = () => {
  // Assuming newly added products are those with the highest IDs (or you can add a flag in your data model)
  // Here, we'll assume products added last in the array are new. Adjust as needed for your real logic.
  const allProducts = useAppSelector((s) => s.products.products);
  // Show all products with a barcode
  const products = allProducts.filter(p => !!p.barcode);
  // Optionally: allow user to set how many labels per product (default 1)
  const [labelCounts, setLabelCounts] = useState<{ [id: string]: number }>(() => {
    const initial: { [id: string]: number } = {};
    products.forEach(p => { initial[p.id] = 1 });
    return initial;
  });

  // Selection state for checkboxes
  const [selected, setSelected] = useState<{ [id: string]: boolean }>(() => {
    const initial: { [id: string]: boolean } = {};
    products.forEach(p => { initial[p.id] = false });
    return initial;
  });

  // Select All state
  const allSelected = products.length > 0 && products.every(p => selected[p.id]);
  const someSelected = products.some(p => selected[p.id]);

  const handleSelect = (id: string, checked: boolean) => {
    setSelected(prev => ({ ...prev, [id]: checked }));
  };
  const handleSelectAll = (checked: boolean) => {
    setSelected(prev => {
      const next: { [id: string]: boolean } = {};
      products.forEach(p => { next[p.id] = checked; });
      return next;
    });
  };

  const handleLabelCountChange = (id: string, value: number) => {
    setLabelCounts(prev => ({ ...prev, [id]: value < 1 ? 1 : value }));
  };


  // Print a specific label by id (optional, keep for per-label print)
  const labelRefs = useRef<{ [id: string]: HTMLDivElement | null }>({});
  const handlePrintLabel = (id: string) => {
    const printContents = labelRefs.current[id]?.innerHTML;
    if (!printContents) return;
    const printWindow = window.open('', '', 'height=400,width=600');
    if (printWindow) {
      printWindow.document.write('<html><head><title>Print Label</title>');
      printWindow.document.write('</head><body >');
      printWindow.document.write(printContents);
      printWindow.document.write('</body></html>');
      printWindow.document.close();
      printWindow.focus();
      setTimeout(() => {
        printWindow.print();
        printWindow.close();
      }, 200);
    }
  };

  // Print only selected labels, or all if none selected
  const printAreaRef = useRef<HTMLDivElement>(null);
  const handlePrintAll = () => {
    // If none selected, print all
    const selectedIds = products.filter(p => selected[p.id]).map(p => p.id);
    if (selectedIds.length === 0) {
      window.print();
      return;
    }
    // Print only selected
    const printContents = printAreaRef.current?.innerHTML;
    if (!printContents) return;
    const printWindow = window.open('', '', 'height=800,width=900');
    if (printWindow) {
      printWindow.document.write('<html><head><title>Print Labels</title>');
      printWindow.document.write('<style>@media print { .print-label-item { page-break-after: always; } }</style>');
      printWindow.document.write('</head><body>');
      // Only render selected label items
      const tempDiv = document.createElement('div');
      tempDiv.innerHTML = printContents;
      // Remove unselected label items
      Array.from(tempDiv.querySelectorAll('.print-label-item')).forEach((el) => {
        const id = el.getAttribute('data-id');
        if (!selected[id!]) el.remove();
      });
      printWindow.document.body.appendChild(tempDiv);
      printWindow.document.write('</body></html>');
      printWindow.document.close();
      printWindow.focus();
      setTimeout(() => {
        printWindow.print();
        printWindow.close();
      }, 200);
    }
  };

  return (
    <div style={{ padding: 24 }}>
      <style>{`
        @media print {
          .print-labels-header, .print-labels-desc, .print-labels-btn, .print-labels-input { display: none !important; }
          .print-label-item {
            display: block !important;
            page-break-after: always;
            margin-bottom: 0 !important;
            box-shadow: none !important;
          }
        }
      `}</style>
      <div className="print-labels-header" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
          <h2 style={{ margin: 0 }}>Print All Product Labels</h2>
          <label style={{ fontSize: 15, userSelect: 'none' }}>
            <input
              type="checkbox"
              checked={allSelected}
              ref={el => { if (el) el.indeterminate = !allSelected && someSelected; }}
              onChange={e => handleSelectAll(e.target.checked)}
              style={{ marginRight: 6 }}
            />
            Select All
          </label>
        </div>
        <button className="print-labels-btn" onClick={handlePrintAll} style={{ padding: '8px 18px', fontSize: 16, background: '#1976d2', color: '#fff', border: 'none', borderRadius: 4, cursor: 'pointer' }}>
          🖨️ Print Selected
        </button>
      </div>
      <p className="print-labels-desc">Set the number of labels to print for each product:</p>
      <div ref={printAreaRef} className="print-labels-list" style={{ display: 'flex', flexWrap: 'wrap', gap: 24 }}>
        {products.length === 0 && <div>No products with barcode found.</div>}
        {products.flatMap((product: Product) => (
          Array.from({ length: labelCounts[product.id] || 1 }).map((_, i) => (
            <div
              key={product.id + '-' + i}
              className="print-label-item"
              data-id={product.id}
              style={{ border: '1px solid #aaa', borderRadius: 8, padding: 16, minWidth: 220, background: '#fff', boxShadow: '0 2px 8px #eee', marginBottom: 24 }}
            >
              <div style={{ display: 'flex', alignItems: 'center', marginBottom: 8 }}>
                <input
                  type="checkbox"
                  checked={!!selected[product.id]}
                  onChange={e => handleSelect(product.id, e.target.checked)}
                  className="print-labels-checkbox"
                  style={{ marginRight: 8 }}
                />
                <span style={{ fontSize: 22, fontWeight: 600 }}>{product.name}</span>
              </div>
              <div style={{ fontSize: 14, color: '#555', marginBottom: 4 }}>{product.category}</div>
              <div style={{ fontSize: 18, fontWeight: 500, marginBottom: 8 }}>₹{product.price}</div>
              <Barcode value={product.barcode!} width={1.4} height={48} fontSize={14} displayValue format="CODE128" />
              <div className="print-labels-input" style={{ marginTop: 8 }}>
                <label style={{ fontSize: 14, marginLeft: 4 }}>
                  Labels to print:
                  <input
                    type="number"
                    min={1}
                    value={labelCounts[product.id] || 1}
                    onChange={e => handleLabelCountChange(product.id, parseInt(e.target.value) || 1)}
                    style={{ width: 48, marginLeft: 8 }}
                  />
                </label>
              </div>
              <button
                className="print-labels-btn"
                style={{ fontSize: 14, marginLeft: 4, marginTop: 4, padding: '4px 12px', background: '#1976d2', color: '#fff', border: 'none', borderRadius: 4, cursor: 'pointer' }}
                onClick={() => handlePrintLabel(product.id)}
              >
                Print This Label
              </button>
            </div>
          ))
        ))}
      </div>
    </div>
  );
};

export default PrintLabels;
