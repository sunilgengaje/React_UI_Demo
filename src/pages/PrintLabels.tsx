

import React, { useRef, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { getProductBarcodes } from '../api/products.api';
import type { Product } from '../features/ecommerce/productSlice';
import Barcode from 'react-barcode';

const MM_TO_PX = 3.78;
const PrintLabels: React.FC = () => {
    // UI state to show/hide label list
    const [showLabelList, setShowLabelList] = useState(false);
  // Label size state (mm)
    const [labelWidthMM, setLabelWidthMM] = useState(60); // default 60mm
    const [labelHeightMM, setLabelHeightMM] = useState(50); // default 50mm
  // Always use square labels: use the larger of width/height for both
  const labelWidthPx = labelWidthMM * MM_TO_PX;
  const labelHeightPx = labelHeightMM * MM_TO_PX;
  const squarePx = Math.max(labelWidthPx, labelHeightPx);
  // Fetch all products with barcodes from backend
  const { data: products = [], isLoading, isError } = useQuery({
    queryKey: ['product-barcodes'],
    queryFn: getProductBarcodes,
  });

  // Global label count for selected products
  const [globalLabelCount, setGlobalLabelCount] = useState(1);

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


  // Print all selected labels (or all if none selected)
  const handlePrintAll = () => {
    // Helper to get SVG barcode for a product
    const getBarcodeSVG = (product: Product) => {
      // Find the rendered barcode SVG in the DOM
      const el = document.querySelector(`.print-label-item[data-id='${product.id}'] svg`);
      return el ? el.outerHTML : '';
    };

    const selectedIds = products.filter(p => selected[p.id]).map(p => p.id);
    const printAll = selectedIds.length === 0;
    const labelsToPrint: string[] = [];
    products.forEach(product => {
      if (printAll || selected[product.id]) {
        for (let i = 0; i < globalLabelCount; i++) {
          const barcodeSVG = getBarcodeSVG(product);
          const labelHTML = `
            <div class="modal print-label-modal price-label-border print-label-item" data-id="${product.id}" style="width:${squarePx}px;height:${squarePx}px;text-align:center;padding:0;background:#fff;display:flex;flex-direction:column;align-items:center;justify-content:center;">
              <h3 style="margin:0 0 8px 0;font-size:20px;font-weight:600;">Price Label</h3>
              <div style="margin:8px 0 0 0;">
                <strong style="font-size:18px;">${product.name}</strong>
                <div style="font-size:13px;color:#555;">${product.category}</div>
              </div>
              <div style="margin:8px 0;display:flex;justify-content:center;align-items:center;width:100%;">
                <svg width="${squarePx - 24}" height="${squarePx - 24}" viewBox="0 0 326 326" xmlns="http://www.w3.org/2000/svg" style="display:block;margin:0 auto;">${barcodeSVG}</svg>
              </div>
              <div style="font-size:18px;font-weight:600;margin:8px 0;">₹${product.price}</div>
            </div>
          `;
          labelsToPrint.push(labelHTML);
        }
      }
    });
    if (labelsToPrint.length === 0) return;
    const printWindow = window.open('', '', 'height=800,width=900');
    if (printWindow) {
      printWindow.document.write('<html><head><title>Print Labels</title>');
      printWindow.document.write(`
        <style>
          @media print {
            @page {
              size: ${labelWidthMM}mm ${labelHeightMM}mm;
              margin: 0;
            }
            body { margin: 0 !important; padding: 0 !important; }
            .print-labels-grid {
              display: block;
              margin: 0;
              padding: 0;
            }
            .print-label-item {
              box-sizing: border-box;
              border: 1.5px solid #222 !important;
              margin: 0 auto !important;
              background: #fff;
              display: flex;
              flex-direction: column;
              align-items: center;
              justify-content: center;
              padding: 10px !important;
              overflow: hidden;
              width: ${labelWidthMM}mm !important;
              height: ${labelHeightMM}mm !important;
              page-break-after: always !important;
              break-after: page !important;
            }
          }
          .print-labels-grid {
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(${squarePx}px, 1fr));
            gap: 0;
          }
          .print-label-item {
            box-sizing: border-box;
            border: 1.5px solid #222;
            margin: 0;
            background: #fff;
            display: flex;
            flex-direction: column;
            align-items: center;
            justify-content: center;
            padding: 10px;
            overflow: hidden;
            width: ${squarePx}px !important;
            height: ${squarePx}px !important;
          }
        </style>
      `);
      printWindow.document.write('</head><body>');
      printWindow.document.write('<div class="print-labels-grid" style="background:#f8f8f8; min-height:100vh;">');
      printWindow.document.write('<div style="color:red;font-size:16px;text-align:center;margin:8px 0;">[DEBUG] If you see this, print content is loaded.</div>');
      printWindow.document.write(labelsToPrint.join(''));
      printWindow.document.write('<div style="width:120px;height:80px;border:2px dashed blue;margin:16px auto;text-align:center;display:flex;align-items:center;justify-content:center;font-size:18px;">TEST LABEL</div>');
      printWindow.document.write('</div>');
      printWindow.document.write('</body></html>');
      printWindow.document.close();
      printWindow.focus();
      setTimeout(() => {
        printWindow.print();
        printWindow.close();
      }, 200);
    }
  }

  // Render
  return (
    <div style={{ padding: 24 }}>
      <button
        className={`tab-btn${showLabelList ? ' active' : ''}`}
        onClick={() => setShowLabelList((prev) => !prev)}
        style={{ marginBottom: 16 }}
      >
        🏷️ Print All Labels
      </button>
      {showLabelList && (
        <div>
          <div style={{ marginBottom: 12, display: 'flex', alignItems: 'center', gap: 16 }}>
            <label>
              <input
                type="checkbox"
                checked={allSelected}
                onChange={e => handleSelectAll(e.target.checked)}
              />
              Select All
            </label>
            <span>
              Labels per product:
              <input
                type="number"
                min={1}
                value={globalLabelCount}
                onChange={e => setGlobalLabelCount(Number(e.target.value) || 1)}
                style={{ width: 48, marginLeft: 8 }}
              />
            </span>
            <span>
              Label Width (mm):
              <input
                type="number"
                min={20}
                value={labelWidthMM}
                onChange={e => setLabelWidthMM(Number(e.target.value) || 20)}
                style={{ width: 48, marginLeft: 8 }}
              />
            </span>
            <span>
              Label Height (mm):
              <input
                type="number"
                min={10}
                value={labelHeightMM}
                onChange={e => setLabelHeightMM(Number(e.target.value) || 10)}
                style={{ width: 48, marginLeft: 8 }}
              />
            </span>
            <button
              style={{ marginLeft: 24 }}
              onClick={handlePrintAll}
              disabled={products.length === 0}
            >
              Print Selected
            </button>
          </div>
          <div style={{ maxHeight: 400, overflowY: 'auto', border: '1px solid #eee', borderRadius: 8, padding: 12 }}>
            {isLoading && <div>Loading...</div>}
            {isError && <div>Error loading products.</div>}
            {products.map(product => (
              <div key={product.id} style={{ display: 'flex', alignItems: 'center', marginBottom: 8 }}>
                <input
                  type="checkbox"
                  checked={!!selected[product.id]}
                  onChange={e => handleSelect(product.id, e.target.checked)}
                  style={{ marginRight: 8 }}
                />
                <span style={{ fontWeight: 500 }}>{product.name}</span>
                <span style={{ marginLeft: 8, color: '#888' }}>{product.category}</span>
                <span style={{ marginLeft: 8, color: '#444' }}>₹{product.price}</span>
                <span style={{ marginLeft: 16 }}>
                  <Barcode value={product.barcode || product.id} height={32} width={1.2} fontSize={12} displayValue={false} />
                </span>
              </div>
            ))}
          </div>
          {/* Print Preview Area */}
          <div
            style={{
              marginTop: 32,
              display: 'grid',
              gridTemplateColumns: `repeat(auto-fit, minmax(${squarePx}px, 1fr))`,
              gap: 0,
              justifyContent: 'flex-start',
              alignItems: 'flex-start',
            }}
          >
            {products.filter(p => allSelected || selected[p.id]).map(product =>
              Array.from({ length: globalLabelCount }).map((_, idx) => (
                <div
                  key={product.id + '-' + idx}
                  className="modal print-label-modal price-label-border print-label-item"
                  data-id={product.id}
                  style={{
                    width: squarePx,
                    height: squarePx,
                    textAlign: 'center',
                    border: '1.5px solid #222',
                    borderRadius: 8,
                    background: '#fff',
                    margin: 0,
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'center',
                    boxShadow: '0 2px 8px #eee',
                    padding: 0,
                    overflow: 'hidden',
                    boxSizing: 'border-box',
                  }}
                >
                  <div style={{
                    width: '100%',
                    height: '100%',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'center',
                    padding: '10px 8px',
                    boxSizing: 'border-box',
                  }}>
                    <div style={{ width: '100%', marginBottom: 2 }}>
                      <div style={{ fontWeight: 700, fontSize: 18, marginBottom: 2, letterSpacing: 0.5, textAlign: 'center', width: '100%' }}>{product.name}</div>
                      <div style={{ fontSize: 13, color: '#888', marginBottom: 8, textAlign: 'center', width: '100%' }}>{product.category}</div>
                    </div>
                    <div style={{
                      width: '100%',
                      display: 'flex',
                      justifyContent: 'center',
                      alignItems: 'center',
                      margin: '0 0 8px 0',
                      flex: 1,
                      minHeight: 54,
                    }}>
                      <Barcode value={product.barcode || product.id} width={2.8} height={54} fontSize={15} displayValue={false} />
                    </div>
                    <div style={{ fontSize: 22, fontWeight: 700, color: '#222', textAlign: 'center', width: '100%', marginTop: 0 }}>₹{product.price}</div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default PrintLabels;
