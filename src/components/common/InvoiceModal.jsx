import React from 'react';
import { X, Printer, FileText } from 'lucide-react';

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
  const itemsSubtotal = items.reduce((sum, it) => sum + Number(it.price || 0) * Number(it.quantity || it.qty || 1), 0);
  const totalAmount = Number(order.totalAmount || itemsSubtotal);

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-5 print:bg-white print:p-0">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl border border-[#E8DDD0] overflow-hidden max-h-[92vh] flex flex-col print:shadow-none print:border-0 print:max-h-none">
        {/* Top Action Bar (hidden when printing) */}
        <div className="bg-[#FAF6F0] px-5 py-3.5 border-b border-[#E8DDD0] flex items-center justify-between shrink-0 print:hidden">
          <div className="flex items-center gap-2">
            <FileText className="w-4 h-4 text-[#8D1B1C]" />
            <span className="font-bold text-sm text-[#2D0B0C]">Order Invoice ({invoiceNo})</span>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handlePrint}
              className="px-3.5 py-1.5 bg-[#8D1B1C] hover:bg-[#6c1415] text-white text-xs font-bold rounded-lg flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5" /> Print / Save PDF
            </button>
            <button
              type="button"
              onClick={onClose}
              className="p-1.5 text-gray-500 hover:text-gray-800 rounded-lg hover:bg-gray-200/60 transition-colors cursor-pointer"
              aria-label="Close invoice"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Printable Invoice Body */}
        <div className="p-5 sm:p-8 overflow-y-auto space-y-6 text-left text-gray-800">
          {/* Header */}
          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 border-b border-[#E8DDD0] pb-5">
            <div>
              <h2 className="text-xl font-serif font-extrabold text-[#8D1B1C] tracking-tight">
                SHREE PRABHUKUL HING
              </h2>
              <p className="text-[11px] text-gray-600 mt-1 leading-relaxed max-w-xs">
                Dharmendra Kumar & Sons, Basant View Colony, Aligarh Road, Hathras, Uttar Pradesh - 204101, India
              </p>
              <p className="text-[11px] text-gray-500 mt-0.5">Web: www.prabhukul.com</p>
            </div>

            <div className="sm:text-right text-xs space-y-1">
              <p className="font-extrabold text-[#2D0B0C] uppercase tracking-wider text-sm">TAX INVOICE</p>
              <p><span className="text-gray-500">Invoice No:</span> <strong className="font-mono">{invoiceNo}</strong></p>
              <p><span className="text-gray-500">Order ID:</span> <strong className="font-mono">#PRB-{orderIdShort}</strong></p>
              <p><span className="text-gray-500">Date:</span> <strong>{formatDate(order.createdAt)}</strong></p>
            </div>
          </div>

          {/* Customer & Payment Info */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-[#FAF6F0]/60 p-4 rounded-xl border border-[#E8DDD0]">
            <div className="text-xs space-y-1">
              <p className="text-[10px] font-bold uppercase tracking-wider text-[#8D1B1C]">Billed & Shipped To</p>
              <p className="font-bold text-gray-900 text-sm">{order.customer?.name || 'Valued Customer'}</p>
              <p className="text-gray-700">Phone: {order.customer?.phone || 'N/A'}</p>
              {order.customer?.email && <p className="text-gray-700">Email: {order.customer.email}</p>}
              <p className="text-gray-600 leading-snug">
                {[order.customer?.address, order.customer?.city, order.customer?.state, order.customer?.pincode]
                  .filter(Boolean)
                  .join(', ')}
              </p>
            </div>

            <div className="text-xs space-y-1 sm:text-right">
              <p className="text-[10px] font-bold uppercase tracking-wider text-[#8D1B1C]">Payment Details</p>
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
                <p className="text-[10px] font-mono text-gray-500">Txn: {order.razorpayPaymentId}</p>
              )}
            </div>
          </div>

          {/* Items Table */}
          <div className="border border-[#E8DDD0] rounded-xl overflow-hidden">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#FAF6F0] text-[#2D0B0C] font-bold uppercase text-[10px]">
                <tr>
                  <th className="px-4 py-3">#</th>
                  <th className="px-4 py-3">Product</th>
                  <th className="px-4 py-3 text-center">Qty</th>
                  <th className="px-4 py-3 text-right">Price</th>
                  <th className="px-4 py-3 text-right">Total</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E8DDD0]">
                {items.map((item, idx) => {
                  const qty = Number(item.quantity || item.qty || 1);
                  const price = Number(item.price || 0);
                  const title = item.title || item.name || 'Product';
                  const variant = item.weight || item.variant;
                  return (
                    <tr key={idx}>
                      <td className="px-4 py-2.5 text-gray-500">{idx + 1}</td>
                      <td className="px-4 py-2.5 font-semibold text-gray-900">
                        {title}{variant ? ` (${variant})` : ''}
                      </td>
                      <td className="px-4 py-2.5 text-center font-bold">{qty}</td>
                      <td className="px-4 py-2.5 text-right">₹{price.toLocaleString('en-IN')}</td>
                      <td className="px-4 py-2.5 text-right font-bold">₹{(price * qty).toLocaleString('en-IN')}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Totals */}
          <div className="flex justify-end">
            <div className="w-full sm:w-64 space-y-1.5 text-xs border-t border-[#E8DDD0] pt-3">
              <div className="flex justify-between text-gray-600">
                <span>Items Subtotal</span>
                <span>₹{itemsSubtotal.toLocaleString('en-IN')}</span>
              </div>
              {itemsSubtotal > totalAmount && (
                <div className="flex justify-between text-emerald-700 font-semibold">
                  <span>Discount / Coins</span>
                  <span>-₹{(itemsSubtotal - totalAmount).toLocaleString('en-IN')}</span>
                </div>
              )}
              <div className="flex justify-between text-sm font-extrabold text-[#8D1B1C] border-t border-[#E8DDD0] pt-2">
                <span>Grand Total</span>
                <span>₹{totalAmount.toLocaleString('en-IN')}</span>
              </div>
            </div>
          </div>

          <p className="text-[10px] text-center text-gray-400 pt-2 border-t border-gray-100">
            This is a computer-generated invoice for your Prabhukul order. Thank you for choosing 100% Pure Hathras Hing!
          </p>
        </div>
      </div>
    </div>
  );
}
