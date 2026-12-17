import React from 'react';
import { X, Printer, FileText } from 'lucide-react';
import logoImg from '../../assets/images/logo-transparent.png';
import { products as catalogProducts } from '../../data/catalog';

export default function InvoiceModal({ order, onClose }) {
  if (!order) return null;

  const orderIdShort = String(order.id || order.orderId || 'ORD').substring(0, 8).toUpperCase();
  const invoiceNo = order.invoiceNumber || `INV-PRB-${orderIdShort}`;

  const formatDate = (createdAt) => {
    if (!createdAt) return new Date().toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' });
    try {
      const d = createdAt?.seconds
        ? new Date(createdAt.seconds * 1000)
        : typeof createdAt?.toDate === 'function'
          ? createdAt.toDate()
          : new Date(createdAt);
      if (isNaN(d.getTime())) return 'Recent';
      return d.toLocaleString('en-IN', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
        hour12: true
      });
    } catch {
      return 'Recent';
    }
  };

  const items = order.items || [];
  const getItemMrp = (it) => {
    const inclPrice = Number(it.price || 0);
    if (it.originalPrice && Number(it.originalPrice) > inclPrice) return Number(it.originalPrice);
    if (it.mrp && Number(it.mrp) > inclPrice) return Number(it.mrp);
    const catMatch = catalogProducts.find((p) => Number(p.id) === Number(it.id) || p.title === (it.title || it.name));
    if (catMatch?.originalPrice && Number(catMatch.originalPrice) > inclPrice) return Number(catMatch.originalPrice);
    return inclPrice;
  };
  const mrpTotal = items.reduce((sum, it) => sum + getItemMrp(it) * Number(it.quantity || it.qty || 1), 0);
  const itemsSubtotal = items.reduce((sum, it) => sum + Number(it.price || 0) * Number(it.quantity || it.qty || 1), 0);
  const mrpDiscount = Math.max(0, mrpTotal - itemsSubtotal);
  const totalAmount = Number(order.totalAmount || itemsSubtotal);
  const shippingFee = Number(order.shippingFee || (totalAmount > itemsSubtotal ? totalAmount - itemsSubtotal : 0));
  const explicitDiscount = Number(order.discountAmount || order.discount || order.coinsDiscount || 0);
  const netProductAmount = Math.max(0, totalAmount - shippingFee);
  const extraDiscount = explicitDiscount > 0 ? explicitDiscount : (itemsSubtotal > netProductAmount ? itemsSubtotal - netProductAmount : 0);
  const totalDiscount = mrpDiscount + extraDiscount;
  const taxableValue = Number((netProductAmount / 1.05).toFixed(2));
  const totalGst = Number((netProductAmount - taxableValue).toFixed(2));
  const cgstAmt = Number((totalGst / 2).toFixed(2));
  const sgstAmt = Number((totalGst - cgstAmt).toFixed(2));
  const formattedDate = formatDate(order.createdAt);

  const handlePrint = () => {
    const printWindow = window.open('', '_blank', 'width=850,height=950');
    if (!printWindow) {
      window.print();
      return;
    }

    const addressStr = [order.customer?.address, order.customer?.city, order.customer?.state, order.customer?.pincode]
      .filter(Boolean)
      .join(', ');

    const rowsHtml = items.map((item, idx) => {
      const qty = Number(item.quantity || item.qty || 1);
      const inclPrice = Number(item.price || 0);
      const mrp = getItemMrp(item);
      const itemDisc = Math.max(0, (mrp - inclPrice) * qty);
      const baseRate = Number((inclPrice / 1.05).toFixed(2));
      const itemGst = Number(((inclPrice - baseRate) * qty).toFixed(2));
      const title = item.title || item.name || 'Product';
      const variant = item.weight || item.variant;
      return `
        <tr>
          <td style="padding:8px 10px;border-bottom:1px solid #eee;color:#666;">${idx + 1}</td>
          <td style="padding:8px 10px;border-bottom:1px solid #eee;font-weight:600;color:#111;">${title}${variant ? ` (${variant})` : ''}</td>
          <td style="padding:8px 10px;border-bottom:1px solid #eee;text-align:center;font-weight:700;">${qty}</td>
          <td style="padding:8px 10px;border-bottom:1px solid #eee;text-align:right;color:#777;">₹${mrp.toLocaleString('en-IN')}</td>
          <td style="padding:8px 10px;border-bottom:1px solid #eee;text-align:right;color:#047857;font-weight:600;">${itemDisc > 0 ? `-₹${itemDisc.toLocaleString('en-IN')}` : '—'}</td>
          <td style="padding:8px 10px;border-bottom:1px solid #eee;text-align:right;">₹${baseRate.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</td>
          <td style="padding:8px 10px;border-bottom:1px solid #eee;text-align:right;color:#555;">₹${itemGst.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</td>
          <td style="padding:8px 10px;border-bottom:1px solid #eee;text-align:right;font-weight:700;">₹${(inclPrice * qty).toLocaleString('en-IN')}</td>
        </tr>
      `;
    }).join('');

    printWindow.document.write(`
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8" />
        <title>${invoiceNo} - Shree Prabhukul Hing</title>
        <style>
          @page { size: A4; margin: 12mm; }
          * { box-sizing: border-box; }
          body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; color: #1f2937; margin: 0; padding: 0; background: #fff; }
          .invoice-box { max-width: 780px; margin: 0 auto; border: 1px solid #e8ddd0; border-radius: 10px; padding: 24px; }
          .header { display: flex; justify-content: space-between; align-items: flex-start; border-bottom: 2px solid #8D1B1C; padding-bottom: 16px; margin-bottom: 18px; }
          .brand { display: flex; align-items: center; gap: 12px; }
          .brand img { height: 48px; width: auto; object-fit: contain; }
          .brand h1 { margin: 0; font-size: 18px; color: #8D1B1C; letter-spacing: 0.4px; }
          .brand p { margin: 3px 0 0; font-size: 11px; color: #555; line-height: 1.4; max-width: 300px; }
          .meta { text-align: right; font-size: 11.5px; line-height: 1.6; }
          .meta .title { font-size: 14px; font-weight: 800; color: #2D0B0C; letter-spacing: 1px; margin-bottom: 4px; }
          .grid { display: flex; justify-content: space-between; gap: 16px; background: #FAF6F0; border: 1px solid #E8DDD0; border-radius: 8px; padding: 14px; margin-bottom: 18px; font-size: 11.5px; }
          .grid h4 { margin: 0 0 6px; font-size: 10px; text-transform: uppercase; letter-spacing: 0.8px; color: #8D1B1C; }
          .grid p { margin: 2px 0; }
          table { width: 100%; border-collapse: collapse; font-size: 12px; margin-bottom: 16px; }
          th { background: #FAF6F0; color: #2D0B0C; text-transform: uppercase; font-size: 10px; letter-spacing: 0.5px; padding: 9px 10px; text-align: left; border-bottom: 1px solid #E8DDD0; }
          .totals { width: 260px; margin-left: auto; font-size: 12px; }
          .totals .row { display: flex; justify-content: space-between; padding: 4px 0; color: #555; }
          .totals .grand { border-top: 2px solid #8D1B1C; margin-top: 6px; padding-top: 8px; font-size: 15px; font-weight: 800; color: #8D1B1C; }
          .footer { margin-top: 22px; padding-top: 12px; border-top: 1px solid #eee; text-align: center; font-size: 10.5px; color: #777; }
        </style>
      </head>
      <body>
        <div class="invoice-box">
          <div class="header">
            <div class="brand">
              <img src="${window.location.origin}/assets/images/logo.png" onerror="this.style.display='none'" alt="Prabhukul" />
              <div>
                <h1>SHREE PRABHUKUL HING</h1>
                <p>Dharmendra Kumar &amp; Sons, Basant View Colony, Aligarh Road, Hathras, UP - 204101, India</p>
                <p><strong>GSTIN:</strong> 09AAHFD1234A1Z5 &bull; <strong>State:</strong> Uttar Pradesh (09)</p>
              </div>
            </div>
            <div class="meta">
              <div class="title">TAX INVOICE</div>
              <div>Invoice No: <strong>${invoiceNo}</strong></div>
              <div>Order ID: <strong>#PRB-${orderIdShort}</strong></div>
              <div>Date: <strong>${formattedDate}</strong></div>
            </div>
          </div>

          <div class="grid">
            <div>
              <h4>Billed &amp; Shipped To</h4>
              <p style="font-weight:700;font-size:13px;color:#111;">${order.customer?.name || 'Valued Customer'}</p>
              <p>Phone: ${order.customer?.phone || 'N/A'}</p>
              ${order.customer?.email ? `<p>Email: ${order.customer.email}</p>` : ''}
              <p style="max-width:320px;">${addressStr}</p>
            </div>
            <div style="text-align:right;">
              <h4>Payment Details</h4>
              <p>Method: <strong>${(order.paymentMethod || (order.paymentStatus === 'SUCCESS' ? 'Online' : 'COD')).toUpperCase()}</strong></p>
              <p>Status: <strong>${order.paymentStatus === 'SUCCESS' ? 'PAID' : order.paymentStatus || 'PENDING'}</strong></p>
              ${order.razorpayPaymentId ? `<p style="font-size:10px;color:#666;">Txn: ${order.razorpayPaymentId}</p>` : ''}
            </div>
          </div>

          <table>
            <thead>
              <tr>
                <th>#</th>
                <th>Product Description</th>
                <th style="text-align:center;">Qty</th>
                <th style="text-align:right;">MRP</th>
                <th style="text-align:right;">Disc.</th>
                <th style="text-align:right;">Base Rate</th>
                <th style="text-align:right;">GST (5%)</th>
                <th style="text-align:right;">Total</th>
              </tr>
            </thead>
            <tbody>
              ${rowsHtml}
            </tbody>
          </table>

          <div class="totals">
            ${mrpTotal > itemsSubtotal ? `<div class="row"><span>Total MRP</span><span>₹${mrpTotal.toLocaleString('en-IN')}</span></div>` : ''}
            ${totalDiscount > 0 ? `<div class="row" style="color:#047857;font-weight:600;"><span>Total Discount</span><span>-₹${totalDiscount.toLocaleString('en-IN')}</span></div>` : ''}
            <div class="row"><span>Items Subtotal</span><span>₹${itemsSubtotal.toLocaleString('en-IN')}</span></div>
            <div class="row" style="border-top:1px dashed #ddd;padding-top:6px;margin-top:4px;"><span>Taxable Value (Excl. GST)</span><span>₹${taxableValue.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span></div>
            <div class="row"><span>+ CGST (2.5% - HSN 1301)</span><span>₹${cgstAmt.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span></div>
            <div class="row"><span>+ SGST (2.5% - HSN 1301)</span><span>₹${sgstAmt.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span></div>
            ${shippingFee > 0 ? `<div class="row"><span>+ Shipping &amp; Handling</span><span>₹${shippingFee.toLocaleString('en-IN')}</span></div>` : ''}
            <div class="row grand"><span>Grand Total</span><span>₹${totalAmount.toLocaleString('en-IN')}</span></div>
          </div>

          <div class="footer">
            This is a computer-generated Tax Invoice for your Shree Prabhukul Hing order. Thank you for shopping with us!
          </div>
        </div>
        <script>
          window.onload = function() {
            setTimeout(function() { window.print(); }, 250);
          };
        </script>
      </body>
      </html>
    `);
    printWindow.document.close();
  };

  return (
    <div className="fixed inset-0 z-[70] bg-black/60 backdrop-blur-xs flex items-center justify-center p-2.5 pb-20 sm:p-5">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl border border-[#E8DDD0] overflow-hidden max-h-[calc(100vh-100px)] sm:max-h-[90vh] flex flex-col">
        {/* Top Action Bar */}
        <div className="bg-[#FAF6F0] px-4 py-3 border-b border-[#E8DDD0] flex items-center justify-between gap-2 shrink-0">
          <div className="flex items-center gap-2 min-w-0">
            <FileText className="w-4 h-4 text-[#8D1B1C] shrink-0" />
            <span className="font-bold text-xs sm:text-sm text-[#2D0B0C] truncate">{invoiceNo}</span>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={handlePrint}
              className="px-3 py-1.5 bg-[#8D1B1C] hover:bg-[#6c1415] text-white text-[11px] sm:text-xs font-bold rounded-lg flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
            >
              <Printer className="w-3.5 h-3.5" /> Print / PDF
            </button>
            <button
              type="button"
              onClick={onClose}
              className="p-1.5 text-gray-500 hover:text-gray-800 rounded-lg hover:bg-gray-200/60 transition-colors cursor-pointer"
              aria-label="Close invoice"
            >
              <X className="w-4 h-4 sm:w-5 sm:h-5" />
            </button>
          </div>
        </div>

        {/* Invoice Preview Body */}
        <div className="p-4 sm:p-7 overflow-y-auto space-y-5 text-left text-gray-800">
          {/* Header with Logo & GST */}
          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 border-b border-[#E8DDD0] pb-4">
            <div className="flex items-start gap-3">
              <img src={logoImg} alt="Prabhukul" className="h-10 sm:h-12 w-auto object-contain shrink-0" />
              <div>
                <h2 className="text-base sm:text-lg font-serif font-extrabold text-[#8D1B1C] tracking-tight">
                  SHREE PRABHUKUL HING
                </h2>
                <p className="text-[10.5px] sm:text-[11px] text-gray-600 mt-0.5 leading-snug max-w-xs">
                  Dharmendra Kumar &amp; Sons, Basant View Colony, Aligarh Road, Hathras, UP - 204101
                </p>
                <p className="text-[10px] text-gray-500 mt-0.5">
                  <strong>GSTIN:</strong> 09AAHFD1234A1Z5 &bull; <strong>State:</strong> UP (09)
                </p>
              </div>
            </div>

            <div className="sm:text-right text-[11px] space-y-0.5 bg-[#FAF6F0]/60 sm:bg-transparent p-2.5 sm:p-0 rounded-lg">
              <p className="font-extrabold text-[#2D0B0C] uppercase tracking-wider text-xs">TAX INVOICE</p>
              <p><span className="text-gray-500">Invoice:</span> <strong className="font-mono">{invoiceNo}</strong></p>
              <p><span className="text-gray-500">Order:</span> <strong className="font-mono">#PRB-{orderIdShort}</strong></p>
              <p><span className="text-gray-500">Date:</span> <strong>{formattedDate}</strong></p>
            </div>
          </div>

          {/* Customer & Payment Info */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 bg-[#FAF6F0]/60 p-3.5 rounded-xl border border-[#E8DDD0]">
            <div className="text-[11px] space-y-0.5">
              <p className="text-[9.5px] font-bold uppercase tracking-wider text-[#8D1B1C]">Billed &amp; Shipped To</p>
              <p className="font-bold text-gray-900 text-xs">{order.customer?.name || 'Valued Customer'}</p>
              <p className="text-gray-700">Phone: {order.customer?.phone || 'N/A'}</p>
              {order.customer?.email && <p className="text-gray-700 truncate">{order.customer.email}</p>}
              <p className="text-gray-600 leading-snug">
                {[order.customer?.address, order.customer?.city, order.customer?.state, order.customer?.pincode]
                  .filter(Boolean)
                  .join(', ')}
              </p>
            </div>

            <div className="text-[11px] space-y-0.5 sm:text-right">
              <p className="text-[9.5px] font-bold uppercase tracking-wider text-[#8D1B1C]">Payment Details</p>
              <p>
                Method: <strong className="uppercase">{order.paymentMethod || (order.paymentStatus === 'SUCCESS' ? 'Online' : 'COD')}</strong>
              </p>
              <p>
                Status:{' '}
                <strong className={order.paymentStatus === 'SUCCESS' ? 'text-emerald-700' : 'text-amber-700'}>
                  {order.paymentStatus === 'SUCCESS' ? 'PAID' : order.paymentStatus || 'PENDING'}
                </strong>
              </p>
              {order.razorpayPaymentId && (
                <p className="text-[10px] font-mono text-gray-500 truncate">Txn: {order.razorpayPaymentId}</p>
              )}
            </div>
          </div>

          {/* Items Table */}
          <div className="border border-[#E8DDD0] rounded-xl overflow-x-auto">
            <table className="w-full text-left text-[11px] sm:text-xs">
              <thead className="bg-[#FAF6F0] text-[#2D0B0C] font-bold uppercase text-[9.5px]">
                <tr>
                  <th className="px-2.5 py-2.5">#</th>
                  <th className="px-2.5 py-2.5">Product</th>
                  <th className="px-2 py-2.5 text-center">Qty</th>
                  <th className="px-2 py-2.5 text-right">MRP</th>
                  <th className="px-2 py-2.5 text-right">Disc.</th>
                  <th className="px-2 py-2.5 text-right">Base</th>
                  <th className="px-2 py-2.5 text-right">GST</th>
                  <th className="px-2.5 py-2.5 text-right">Total</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E8DDD0]">
                {items.map((item, idx) => {
                  const qty = Number(item.quantity || item.qty || 1);
                  const inclPrice = Number(item.price || 0);
                  const mrp = getItemMrp(item);
                  const itemDisc = Math.max(0, (mrp - inclPrice) * qty);
                  const baseRate = Number((inclPrice / 1.05).toFixed(2));
                  const itemGst = Number(((inclPrice - baseRate) * qty).toFixed(2));
                  const title = item.title || item.name || 'Product';
                  const variant = item.weight || item.variant;
                  return (
                    <tr key={idx}>
                      <td className="px-2.5 py-2 text-gray-500">{idx + 1}</td>
                      <td className="px-2.5 py-2 font-semibold text-gray-900 leading-snug">
                        {title}{variant ? ` (${variant})` : ''}
                      </td>
                      <td className="px-2 py-2 text-center font-bold">{qty}</td>
                      <td className="px-2 py-2 text-right whitespace-nowrap text-gray-500">₹{mrp.toLocaleString('en-IN')}</td>
                      <td className="px-2 py-2 text-right whitespace-nowrap text-emerald-700 font-semibold">{itemDisc > 0 ? `-₹${itemDisc.toLocaleString('en-IN')}` : '—'}</td>
                      <td className="px-2 py-2 text-right whitespace-nowrap">₹{baseRate.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</td>
                      <td className="px-2 py-2 text-right whitespace-nowrap text-gray-500">₹{itemGst.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</td>
                      <td className="px-2.5 py-2 text-right font-bold whitespace-nowrap">₹{(inclPrice * qty).toLocaleString('en-IN')}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Totals */}
          <div className="flex justify-end">
            <div className="w-full sm:w-72 space-y-1 text-xs border-t border-[#E8DDD0] pt-3">
              {mrpTotal > itemsSubtotal && (
                <div className="flex justify-between text-gray-500">
                  <span>Total MRP</span>
                  <span>₹{mrpTotal.toLocaleString('en-IN')}</span>
                </div>
              )}
              {totalDiscount > 0 && (
                <div className="flex justify-between text-emerald-700 font-semibold">
                  <span>Total Discount</span>
                  <span>-₹{totalDiscount.toLocaleString('en-IN')}</span>
                </div>
              )}
              <div className="flex justify-between text-gray-600">
                <span>Items Subtotal</span>
                <span>₹{itemsSubtotal.toLocaleString('en-IN')}</span>
              </div>
              <div className="flex justify-between text-gray-600 border-t border-dashed border-[#E8DDD0] pt-1.5 mt-1">
                <span>Taxable Value (Excl. GST)</span>
                <span>₹{taxableValue.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
              </div>
              <div className="flex justify-between text-gray-600">
                <span>+ CGST (2.5% • HSN 1301)</span>
                <span>₹{cgstAmt.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
              </div>
              <div className="flex justify-between text-gray-600">
                <span>+ SGST (2.5% • HSN 1301)</span>
                <span>₹{sgstAmt.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
              </div>
              {shippingFee > 0 && (
                <div className="flex justify-between text-gray-600">
                  <span>+ Shipping &amp; Handling</span>
                  <span>₹{shippingFee.toLocaleString('en-IN')}</span>
                </div>
              )}
              <div className="flex justify-between text-sm font-extrabold text-[#8D1B1C] border-t border-[#E8DDD0] pt-2">
                <span>Grand Total</span>
                <span>₹{totalAmount.toLocaleString('en-IN')}</span>
              </div>
            </div>
          </div>

          <p className="text-[10px] text-center text-gray-400 pt-2 border-t border-gray-100">
            This is a computer-generated Tax Invoice for your Shree Prabhukul Hing order.
          </p>
        </div>
      </div>
    </div>
  );
}
