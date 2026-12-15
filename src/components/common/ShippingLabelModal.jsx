import React from 'react';
import { X, Printer, Tag } from 'lucide-react';
import logoImg from '../../assets/images/logo-transparent.png';

// Pure SVG Code-style Barcode generator from any string (Order ID / AWB)
function renderBarcodeSvg(codeText) {
  const str = String(codeText || 'PRB000000').toUpperCase();
  const bars = [];
  let x = 4;

  // Start guard
  bars.push({ x, w: 2 }); x += 3;
  bars.push({ x, w: 1 }); x += 2;

  for (let i = 0; i < str.length; i++) {
    const code = str.charCodeAt(i);
    const pattern = [
      (code % 3) + 1,
      ((code >> 1) % 2) + 1,
      ((code >> 2) % 3) + 1,
      ((code >> 3) % 2) + 1,
    ];
    for (let j = 0; j < pattern.length; j++) {
      if (j % 2 === 0) {
        bars.push({ x, w: pattern[j] });
      }
      x += pattern[j] + 1;
    }
  }

  // End guard
  bars.push({ x, w: 1 }); x += 2;
  bars.push({ x, w: 2 }); x += 6;

  const rects = bars.map(
    (b, idx) => `<rect key="${idx}" x="${b.x}" y="2" width="${b.w}" height="44" fill="#111111" />`
  );

  return { width: x, rects, bars };
}

export default function ShippingLabelModal({ order, onClose }) {
  if (!order) return null;

  const orderIdShort = String(order.id || order.orderId || 'ORD').substring(0, 8).toUpperCase();
  const barcodeValue = order.awbNumber || `PRB-${orderIdShort}`;
  const { width: svgWidth, bars } = renderBarcodeSvg(barcodeValue);

  const isPaid = order.paymentStatus === 'SUCCESS';
  const totalAmount = Number(order.totalAmount || 0);
  const items = order.items || [];

  const handlePrintLabel = () => {
    const printWindow = window.open('', '_blank', 'width=500,height=700');
    if (!printWindow) {
      window.print();
      return;
    }

    const svgBarsHtml = bars
      .map((b) => `<rect x="${b.x}" y="2" width="${b.w}" height="44" fill="#111111" />`)
      .join('');

    const itemsSummary = items
      .map((it) => `${it.title || it.name} × ${it.quantity || it.qty || 1}`)
      .join(', ');

    printWindow.document.write(`
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8" />
        <title>Shipping Label - ${barcodeValue}</title>
        <style>
          @page { size: 4in 6in; margin: 5mm; }
          * { box-sizing: border-box; }
          body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; margin: 0; padding: 0; color: #111; background: #fff; }
          .label { border: 2px solid #111; padding: 12px; width: 100%; max-width: 380px; margin: 0 auto; }
          .top { display: flex; justify-content: space-between; align-items: center; border-bottom: 2px solid #111; padding-bottom: 8px; margin-bottom: 10px; }
          .brand { font-weight: 900; font-size: 14px; color: #8D1B1C; letter-spacing: 0.5px; }
          .badge { border: 2px solid #111; padding: 3px 8px; font-weight: 900; font-size: 11px; text-transform: uppercase; }
          .barcode-box { text-align: center; border-bottom: 2px solid #111; padding-bottom: 8px; margin-bottom: 10px; }
          .barcode-text { font-family: monospace; font-size: 13px; font-weight: 800; letter-spacing: 2px; margin-top: 2px; }
          .section-title { font-size: 9px; font-weight: 800; text-transform: uppercase; letter-spacing: 1px; color: #555; margin-bottom: 3px; }
          .ship-to { border-bottom: 1px dashed #999; padding-bottom: 10px; margin-bottom: 10px; font-size: 12px; line-height: 1.45; }
          .ship-to .name { font-size: 15px; font-weight: 800; margin-bottom: 2px; }
          .ship-to .pin { font-size: 16px; font-weight: 900; margin-top: 4px; }
          .meta { border-bottom: 1px dashed #999; padding-bottom: 8px; margin-bottom: 8px; font-size: 11px; }
          .from { font-size: 10px; color: #444; line-height: 1.4; }
        </style>
      </head>
      <body>
        <div class="label">
          <div class="top">
            <div style="display:flex;align-items:center;gap:8px;">
              <img src="${window.location.origin}/assets/images/logo.png" onerror="this.style.display='none'" alt="Prabhukul" style="height:28px;width:auto;object-fit:contain;" />
              <div class="brand">SHREE PRABHUKUL HING</div>
            </div>
            <div class="badge">${isPaid ? 'PREPAID' : `COD: ₹${totalAmount}`}</div>
          </div>

          <div class="barcode-box">
            <svg viewBox="0 0 ${svgWidth} 48" width="100%" height="54" preserveAspectRatio="none">${svgBarsHtml}</svg>
            <div class="barcode-text">${barcodeValue}</div>
          </div>

          <div class="ship-to">
            <div class="section-title">Deliver To:</div>
            <div class="name">${order.customer?.name || 'Customer'}</div>
            <div>${order.customer?.address || ''}</div>
            <div>${[order.customer?.city, order.customer?.state].filter(Boolean).join(', ')}</div>
            <div class="pin">PIN: ${order.customer?.pincode || 'N/A'}</div>
            <div style="font-weight:700;margin-top:3px;">Ph: ${order.customer?.phone || 'N/A'}</div>
          </div>

          <div class="meta">
            <div><strong>Order ID:</strong> #PRB-${orderIdShort}</div>
            <div style="margin-top:3px;"><strong>Items (${items.length}):</strong> ${itemsSummary}</div>
          </div>

          <div class="from">
            <div class="section-title">Return Address (From):</div>
            <strong>Shree Prabhukul Hing (Dharmendra Kumar &amp; Sons)</strong><br/>
            Basant View Colony, Aligarh Road, Hathras, UP - 204101
          </div>
        </div>
        <script>
          window.onload = function() {
            setTimeout(function() { window.print(); }, 200);
          };
        </script>
      </body>
      </html>
    `);
    printWindow.document.close();
  };

  return (
    <div className="fixed inset-0 z-[70] bg-black/60 backdrop-blur-xs flex items-center justify-center p-2.5 pb-20 sm:p-5">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md border border-[#E8DDD0] overflow-hidden max-h-[calc(100vh-100px)] sm:max-h-[90vh] flex flex-col">
        {/* Top Action Bar */}
        <div className="bg-[#FAF6F0] px-4 py-3 border-b border-[#E8DDD0] flex items-center justify-between gap-2 shrink-0">
          <div className="flex items-center gap-2">
            <Tag className="w-4 h-4 text-[#8D1B1C]" />
            <span className="font-bold text-xs sm:text-sm text-[#2D0B0C]">Parcel Address Label</span>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handlePrintLabel}
              className="px-3 py-1.5 bg-[#8D1B1C] hover:bg-[#6c1415] text-white text-xs font-bold rounded-lg flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
            >
              <Printer className="w-3.5 h-3.5" /> Print Label
            </button>
            <button
              type="button"
              onClick={onClose}
              className="p-1.5 text-gray-500 hover:text-gray-800 rounded-lg hover:bg-gray-200/60 transition-colors cursor-pointer"
              aria-label="Close label"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Label Preview */}
        <div className="p-4 overflow-y-auto">
          <div className="border-2 border-gray-900 p-4 bg-white text-left space-y-3">
            <div className="flex items-center justify-between border-b-2 border-gray-900 pb-2">
              <div className="flex items-center gap-2">
                <img src={logoImg} alt="Prabhukul" className="h-7 w-auto object-contain shrink-0" />
                <span className="font-black text-xs sm:text-sm text-[#8D1B1C] tracking-wide">SHREE PRABHUKUL HING</span>
              </div>
              <span className="border-2 border-gray-900 px-2 py-0.5 text-[11px] font-black uppercase">
                {isPaid ? 'PREPAID' : `COD: ₹${totalAmount}`}
              </span>
            </div>

            {/* Barcode */}
            <div className="text-center border-b-2 border-gray-900 pb-2.5">
              <svg viewBox={`0 0 ${svgWidth} 48`} className="w-full h-12" preserveAspectRatio="none">
                {bars.map((b, idx) => (
                  <rect key={idx} x={b.x} y={2} width={b.w} height={44} fill="#111111" />
                ))}
              </svg>
              <p className="font-mono text-xs font-extrabold tracking-widest mt-1">{barcodeValue}</p>
            </div>

            {/* Deliver To */}
            <div className="border-b border-dashed border-gray-400 pb-2.5 text-xs space-y-0.5">
              <p className="text-[9px] font-extrabold uppercase tracking-wider text-gray-500">Deliver To:</p>
              <p className="text-sm font-extrabold text-gray-900">{order.customer?.name || 'Customer'}</p>
              <p className="text-gray-800">{order.customer?.address}</p>
              <p className="text-gray-800">{[order.customer?.city, order.customer?.state].filter(Boolean).join(', ')}</p>
              <p className="text-sm font-black text-gray-900 pt-0.5">PIN: {order.customer?.pincode || 'N/A'}</p>
              <p className="font-bold text-gray-900">Ph: {order.customer?.phone || 'N/A'}</p>
            </div>

            {/* Order Items */}
            <div className="border-b border-dashed border-gray-400 pb-2 text-[11px] text-gray-800 space-y-0.5">
              <p><strong>Order ID:</strong> #PRB-{orderIdShort}</p>
              <p className="line-clamp-2">
                <strong>Items ({items.length}):</strong>{' '}
                {items.map((it) => `${it.title || it.name} × ${it.quantity || it.qty || 1}`).join(', ')}
              </p>
            </div>

            {/* From */}
            <div className="text-[10px] text-gray-600 leading-snug">
              <p className="text-[9px] font-extrabold uppercase tracking-wider text-gray-500">Return Address (From):</p>
              <p className="font-bold text-gray-800">Shree Prabhukul Hing (Dharmendra Kumar &amp; Sons)</p>
              <p>Basant View Colony, Aligarh Road, Hathras, UP - 204101</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
