import React, { useState, useEffect } from 'react';
import { Package, Truck, Search, CheckCircle, Clock, AlertCircle, RefreshCw, ExternalLink, Trash2, Edit3, X, Save, AlertTriangle, Eye, MapPin, Phone, Mail, Calendar, Printer, Tag } from 'lucide-react';
import InvoiceModal from '../../../components/common/InvoiceModal';
import ShippingLabelModal from '../../../components/common/ShippingLabelModal';
import { db } from '../../../services/firebase';
import { collection, getDocs, orderBy, query, doc, updateDoc, deleteDoc } from 'firebase/firestore';
import { getAdminSettings } from '../../../services/db';
import { syncOrderToShiprocket } from '../../../services/shiprocketService';

export default function AdminOrders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [syncingId, setSyncingId] = useState(null);
  const [filter, setFilter] = useState('All');
  const [searchTerm, setSearchTerm] = useState('');

  // Editing Modal State
  const [editingOrder, setEditingOrder] = useState(null);
  const [editFormData, setEditFormData] = useState({
    shippingStatus: 'PENDING',
    paymentStatus: 'PENDING',
    awbNumber: '',
    customerName: '',
    customerPhone: '',
    customerAddress: '',
    customerCity: '',
    customerPincode: ''
  });
  const [savingEdit, setSavingEdit] = useState(false);
  const [viewingOrder, setViewingOrder] = useState(null);
  const [invoiceOrder, setInvoiceOrder] = useState(null);
  const [labelOrder, setLabelOrder] = useState(null);

  const formatOrderDate = (createdAt) => {
    if (!createdAt) return 'Recent';
    try {
      const dateObj = createdAt?.seconds
        ? new Date(createdAt.seconds * 1000)
        : typeof createdAt?.toDate === 'function'
          ? createdAt.toDate()
          : new Date(createdAt);
      if (isNaN(dateObj.getTime())) return 'Recent';
      return dateObj.toLocaleString('en-IN', {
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

  const fetchOrders = async () => {
    setLoading(true);
    try {
      const q = query(collection(db, 'orders'), orderBy('createdAt', 'desc'));
      const snapshot = await getDocs(q);
      const data = snapshot.docs.map(d => ({ id: d.id, ...d.data() }));
      setOrders(data);
    } catch (err) {
      console.error('Failed to fetch orders with index:', err);
      try {
        const snapshot = await getDocs(collection(db, 'orders'));
        const data = snapshot.docs.map(d => ({ id: d.id, ...d.data() }));
        data.sort((a, b) => {
          const tA = a.createdAt?.seconds || 0;
          const tB = b.createdAt?.seconds || 0;
          return tB - tA;
        });
        setOrders(data);
      } catch(e) {
        console.error('Fallback orders fetch failed:', e);
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  const handleCreateShipment = async (orderId) => {
    const orderData = orders.find(o => o.id === orderId);
    if (!orderData) return;

    setSyncingId(orderId);
    try {
      const res = await syncOrderToShiprocket(orderData);
      if (res.success) {
        alert(`Shiprocket Order Created!\nShipment ID: ${res.shipmentId || res.orderId}\nStatus: Ready in Shiprocket`);
        await fetchOrders();
      } else {
        alert(`Shiprocket Sync Alert:\n${res.error}`);
        await fetchOrders();
      }
    } catch (err) {
      alert('Error initiating Shiprocket sync: ' + err.message);
    } finally {
      setSyncingId(null);
    }
  };

  // Open Edit Modal
  const openEditModal = (order) => {
    setEditingOrder(order);
    setEditFormData({
      shippingStatus: order.shippingStatus || 'PENDING',
      paymentStatus: order.paymentStatus || 'PENDING',
      awbNumber: order.awbNumber || '',
      customerName: order.customer?.name || '',
      customerPhone: order.customer?.phone || '',
      customerAddress: order.customer?.address || '',
      customerCity: order.customer?.city || '',
      customerPincode: order.customer?.pincode || ''
    });
  };

  // Save Order Updates
  const handleSaveOrderUpdate = async (e) => {
    e.preventDefault();
    if (!editingOrder) return;

    setSavingEdit(true);
    try {
      await updateDoc(doc(db, 'orders', editingOrder.id), {
        shippingStatus: editFormData.shippingStatus,
        paymentStatus: editFormData.paymentStatus,
        awbNumber: editFormData.awbNumber.trim(),
        'customer.name': editFormData.customerName.trim(),
        'customer.phone': editFormData.customerPhone.trim(),
        'customer.address': editFormData.customerAddress.trim(),
        'customer.city': editFormData.customerCity.trim(),
        'customer.pincode': editFormData.customerPincode.trim(),
        updatedAt: new Date().toISOString()
      });

      alert('Order details updated successfully!');
      setEditingOrder(null);
      await fetchOrders();
    } catch (err) {
      alert('Failed to update order: ' + err.message);
    } finally {
      setSavingEdit(false);
    }
  };

  // Delete Order
  const handleDeleteOrder = async (orderId, orderNum) => {
    const confirmDelete = window.confirm(`Kya aap sach me Order #${orderNum || orderId.slice(0, 8)} delete karna chahte hain? Yeh order database se remove ho jayega.`);
    if (!confirmDelete) return;

    try {
      await deleteDoc(doc(db, 'orders', orderId));
      alert('Order deleted successfully!');
      setOrders(prev => prev.filter(o => o.id !== orderId));
    } catch (err) {
      alert('Failed to delete order: ' + err.message);
    }
  };

  const filteredOrders = orders.filter(o => {
    if (filter === 'Paid' && o.paymentStatus !== 'SUCCESS') return false;
    if (filter === 'Shipped' && o.shippingStatus !== 'SHIPPED') return false;
    if (filter === 'Pending' && o.paymentStatus !== 'PENDING' && o.paymentStatus !== 'COD_PENDING') return false;

    if (searchTerm.trim()) {
      const q = searchTerm.toLowerCase();
      const matchId = (o.id || '').toLowerCase().includes(q);
      const matchName = (o.customer?.name || '').toLowerCase().includes(q);
      const matchPhone = (o.customer?.phone || '').includes(q);
      const matchEmail = (o.customer?.email || '').toLowerCase().includes(q);
      const matchAwb = (o.awbNumber || '').toLowerCase().includes(q);
      return matchId || matchName || matchPhone || matchEmail || matchAwb;
    }
    return true;
  });

  return (
    <div className="space-y-6 pb-10 max-w-7xl mx-auto">
      {/* Header */}
      <div className="bg-white p-6 rounded-2xl shadow-sm border border-[#F0E8DF] flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-xl bg-[#8D1B1C]/10 flex items-center justify-center">
            <Package className="w-6 h-6 text-[#8D1B1C]" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-[#2D0B0C]">Order Management & Shiprocket Logistics</h1>
            <p className="text-sm text-gray-500">Live order tracking, status modification, manual shipment & deletion.</p>
          </div>
        </div>
        
        <div className="flex flex-wrap items-center gap-3">
          <button
            onClick={fetchOrders}
            disabled={loading}
            className="flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-gray-600 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors cursor-pointer"
            title="Refresh orders"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </button>

          <div className="flex gap-1 bg-gray-100 p-1 rounded-lg">
            {['All', 'Paid', 'Pending', 'Shipped'].map(f => (
              <button
                key={f}
                onClick={() => setFilter(f)}
                className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer ${filter === f ? 'bg-white text-[#8D1B1C] shadow-sm font-bold' : 'text-gray-500 hover:text-gray-900'}`}
              >
                {f}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Search Input */}
      <div className="bg-white p-3 rounded-xl border border-[#F0E8DF] flex items-center gap-2">
        <Search className="w-4 h-4 text-gray-400 ml-2" />
        <input
          type="text"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          placeholder="Search by customer name, phone, order ID, or AWB tracking..."
          className="w-full text-xs text-gray-700 bg-transparent focus:outline-none"
        />
        {searchTerm && (
          <button onClick={() => setSearchTerm('')} className="text-xs text-gray-400 hover:text-gray-600 mr-2 cursor-pointer">
            Clear
          </button>
        )}
      </div>

      {/* Orders List */}
      <div className="bg-white rounded-2xl shadow-sm border border-[#F0E8DF] overflow-hidden">
        {loading ? (
          <div className="p-12 text-center text-gray-400 flex flex-col items-center justify-center gap-2">
            <RefreshCw className="w-6 h-6 animate-spin text-[#8D1B1C]" />
            <p className="text-sm">Fetching live orders...</p>
          </div>
        ) : filteredOrders.length === 0 ? (
          <div className="p-12 text-center text-gray-400">No orders found matching criteria.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm whitespace-nowrap">
              <thead className="bg-[#FAF6F0] text-gray-600 text-xs uppercase font-semibold">
                <tr>
                  <th className="px-6 py-4">Order ID & Date/Time</th>
                  <th className="px-6 py-4">Customer & Location</th>
                  <th className="px-6 py-4">Ordered Products & Qty</th>
                  <th className="px-6 py-4">Payment</th>
                  <th className="px-6 py-4">Shiprocket Logistics Status</th>
                  <th className="px-6 py-4 text-right">Actions & Controls</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F0E8DF]">
                {filteredOrders.map(order => {
                  const isShipped = order.shippingStatus === 'SHIPPED';
                  const isSyncing = syncingId === order.id;
                  const orderNumShort = (order.id || '').substring(0, 8).toUpperCase();
                  const items = order.items || [];

                  return (
                    <tr key={order.id} className="hover:bg-gray-50/70 transition-colors align-top">
                      <td className="px-6 py-4 font-mono text-xs">
                        <span className="font-bold text-[#2D0B0C] block">
                          #PRB-{orderNumShort}
                        </span>
                        <span className="text-[11px] text-gray-500 font-sans block mt-0.5">
                          {formatOrderDate(order.createdAt)}
                        </span>
                      </td>

                      <td className="px-6 py-4 whitespace-normal min-w-[220px] max-w-[280px]">
                        <p className="font-semibold text-gray-900 text-xs">{order.customer?.name || 'Customer'}</p>
                        <p className="text-[11px] text-gray-600 mt-0.5">
                          {order.customer?.phone || 'N/A'}
                          {order.customer?.email ? ` • ${order.customer.email}` : ''}
                        </p>
                        <p className="text-[11px] text-gray-500 mt-1 leading-snug">
                          {[order.customer?.address, order.customer?.city, order.customer?.state, order.customer?.pincode]
                            .filter(Boolean)
                            .join(', ') || 'No address provided'}
                        </p>
                      </td>

                      <td className="px-6 py-4 whitespace-normal min-w-[220px] max-w-[300px]">
                        <div className="space-y-1 mb-1.5">
                          {items.slice(0, 3).map((item, idx) => {
                            const qty = item.quantity || item.qty || 1;
                            const label = item.title || item.name || 'Product';
                            const variant = item.weight || item.variant;
                            return (
                              <div key={idx} className="text-[11px] text-gray-800 flex items-start justify-between gap-2 bg-[#FAF6F0]/70 px-2 py-1 rounded">
                                <span className="font-medium leading-tight">
                                  {label}{variant ? ` (${variant})` : ''}
                                </span>
                                <span className="font-bold text-[#8D1B1C] shrink-0">× {qty}</span>
                              </div>
                            );
                          })}
                          {items.length > 3 && (
                            <button
                              type="button"
                              onClick={() => setViewingOrder(order)}
                              className="text-[10px] font-semibold text-[#8D1B1C] hover:underline cursor-pointer"
                            >
                              +{items.length - 3} more item(s) — View all
                            </button>
                          )}
                        </div>
                        <div className="flex items-center justify-between pt-1 border-t border-gray-100">
                          <span className="text-[10px] text-gray-500">
                            {items.length} item{items.length !== 1 ? 's' : ''}
                          </span>
                          <span className="font-bold text-[#8D1B1C] text-sm">
                            ₹{Number(order.totalAmount || 0).toLocaleString('en-IN')}
                          </span>
                        </div>
                      </td>
                      
                      {/* Payment Status */}
                      <td className="px-6 py-4">
                        {order.paymentStatus === 'SUCCESS' ? (
                          <div className="flex items-center gap-1.5 text-green-700 bg-green-100 px-2.5 py-1 rounded-full w-max text-[11px] font-bold">
                            <CheckCircle className="w-3.5 h-3.5" /> Paid (Online)
                          </div>
                        ) : order.paymentStatus === 'COD_PENDING' || order.paymentMethod === 'COD' ? (
                          <div className="flex items-center gap-1.5 text-amber-800 bg-amber-100 px-2.5 py-1 rounded-full w-max text-[11px] font-bold">
                            <Clock className="w-3.5 h-3.5" /> Cash on Delivery
                          </div>
                        ) : (
                          <div className="flex items-center gap-1.5 text-amber-700 bg-amber-50 border border-amber-200 px-2.5 py-1 rounded-full w-max text-[11px] font-bold">
                            <Clock className="w-3.5 h-3.5" /> Pending
                          </div>
                        )}
                        {order.razorpayPaymentId && (
                          <p className="text-[10px] font-mono text-gray-400 mt-1 max-w-[120px] truncate" title={order.razorpayPaymentId}>
                            {order.razorpayPaymentId}
                          </p>
                        )}
                      </td>

                      {/* Shipping Logistics Status */}
                      <td className="px-6 py-4">
                        {isShipped ? (
                          <div>
                            <div className="flex items-center gap-1.5 text-blue-700 bg-blue-100 px-2.5 py-0.5 rounded-full w-max text-[11px] font-bold mb-1">
                              <Truck className="w-3.5 h-3.5" /> Shipped / Dispatched
                            </div>
                            {order.awbNumber ? (
                              <p className="text-[11px] font-semibold text-gray-700">
                                AWB: <span className="text-[#8D1B1C] font-mono font-bold">{order.awbNumber}</span>
                              </p>
                            ) : null}
                            {order.shiprocketOrderId && (
                              <p className="text-[10px] text-gray-400">SR ID: #{order.shiprocketOrderId}</p>
                            )}
                          </div>
                        ) : order.shiprocketOrderId ? (
                          <div>
                            <div className="flex items-center gap-1.5 text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 rounded-full w-max text-[11px] font-bold mb-1">
                              <Package className="w-3.5 h-3.5" /> Created on Shiprocket
                            </div>
                            <p className="text-[10px] text-gray-600">SR ID: #{order.shiprocketOrderId}</p>
                            {order.shiprocketShipmentId && (
                              <p className="text-[10px] text-gray-400">Shipment #{order.shiprocketShipmentId}</p>
                            )}
                          </div>
                        ) : order.shiprocketError ? (
                          <div>
                            <div className="flex items-center gap-1 text-rose-700 bg-rose-50 border border-rose-200 px-2 py-0.5 rounded-md w-max text-[10px] font-semibold mb-1">
                              <AlertCircle className="w-3 h-3 text-rose-500" /> Sync Issue
                            </div>
                            <p className="text-[10px] text-rose-600 max-w-[180px] truncate" title={order.shiprocketError}>
                              {order.shiprocketError}
                            </p>
                          </div>
                        ) : (
                          <span className="text-gray-400 text-xs font-medium">Unshipped (Pending)</span>
                        )}
                      </td>

                      {/* Actions & Controls */}
                      <td className="px-6 py-4 text-right">
                        <div className="flex items-center justify-end gap-2">
                          {/* Ship via Shiprocket button */}
                          {!order.shiprocketOrderId && (
                            <button
                              onClick={() => handleCreateShipment(order.id)}
                              disabled={isSyncing}
                              className="bg-[#E6B747] hover:bg-[#d4a638] text-[#2D0B0C] px-3 py-1.5 rounded-lg text-xs font-bold shadow-xs transition-colors flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                              title="Send order to Shiprocket"
                            >
                              <Truck className={`w-3.5 h-3.5 ${isSyncing ? 'animate-bounce' : ''}`} />
                              {isSyncing ? 'Syncing...' : 'Send to Shiprocket'}
                            </button>
                          )}

                          {/* Quick Track link if AWB exists */}
                          {order.awbNumber && (
                            <a
                              href={`https://shiprocket.co/tracking/${order.awbNumber}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="px-2.5 py-1.5 text-xs text-[#8D1B1C] bg-[#8D1B1C]/5 hover:bg-[#8D1B1C]/10 rounded-lg font-semibold inline-flex items-center gap-1 transition-colors"
                              title="Live Courier Tracking"
                            >
                              Track <ExternalLink className="w-3 h-3" />
                            </a>
                          )}

                          {/* Print Parcel Address Label with Barcode */}
                          <button
                            onClick={() => setLabelOrder(order)}
                            className="p-1.5 text-[#2D0B0C] bg-[#FAF6F0] hover:bg-[#2D0B0C] hover:text-white border border-[#E8DDD0] rounded-lg transition-colors cursor-pointer"
                            title="Print Parcel Address Label (with Barcode)"
                          >
                            <Tag className="w-4 h-4" />
                          </button>

                          {/* Print Customer Bill / Invoice */}
                          <button
                            onClick={() => setInvoiceOrder(order)}
                            className="p-1.5 text-[#8D1B1C] bg-[#FAF6F0] hover:bg-[#8D1B1C] hover:text-white border border-[#E8DDD0] rounded-lg transition-colors cursor-pointer"
                            title="Print / View Customer Bill (Invoice)"
                          >
                            <Printer className="w-4 h-4" />
                          </button>

                          {/* View Full Order Details */}
                          <button
                            onClick={() => setViewingOrder(order)}
                            className="p-1.5 text-gray-600 hover:text-[#8D1B1C] bg-gray-100 hover:bg-[#8D1B1C]/10 rounded-lg transition-colors cursor-pointer"
                            title="View Full Order Details"
                          >
                            <Eye className="w-4 h-4" />
                          </button>

                          {/* Edit Order Modal Trigger */}
                          <button
                            onClick={() => openEditModal(order)}
                            className="p-1.5 text-gray-500 hover:text-[#8D1B1C] hover:bg-gray-100 rounded-lg transition-colors cursor-pointer"
                            title="Edit Order / Change Shipping Status"
                          >
                            <Edit3 className="w-4 h-4" />
                          </button>

                          {/* Delete Order Trigger */}
                          <button
                            onClick={() => handleDeleteOrder(order.id, orderNumShort)}
                            className="p-1.5 text-gray-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer"
                            title="Delete this order"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* ───────────────────────────────────────────────────────────── */}
      {/* EDIT ORDER MODAL */}
      {/* ───────────────────────────────────────────────────────────── */}
      {editingOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs animate-in fade-in duration-200">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-[#E8DDD0] max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-4 border-b border-gray-100">
              <div>
                <h3 className="font-serif font-bold text-lg text-[#2D0B0C]">
                  Edit Order #PRB-{(editingOrder.id || '').substring(0, 8).toUpperCase()}
                </h3>
                <p className="text-xs text-gray-500">Update shipping status, AWB, payment or customer details.</p>
              </div>
              <button 
                onClick={() => setEditingOrder(null)} 
                className="p-1 text-gray-400 hover:text-gray-600 rounded-lg cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveOrderUpdate} className="mt-5 space-y-4">
              {/* Shipping Status */}
              <div>
                <label className="text-[11px] font-bold text-gray-700 uppercase tracking-wider block mb-1">
                  Shipping Status *
                </label>
                <select
                  value={editFormData.shippingStatus}
                  onChange={e => setEditFormData({ ...editFormData, shippingStatus: e.target.value })}
                  className="w-full border border-gray-300 rounded-lg p-2.5 text-xs font-semibold focus:outline-none focus:border-[#8D1B1C] bg-white"
                >
                  <option value="PENDING">Pending / Unshipped</option>
                  <option value="READY_TO_SHIP">Ready To Ship</option>
                  <option value="SHIPPED">Shipped / Dispatched</option>
                  <option value="DELIVERED">Delivered</option>
                  <option value="CANCELLED">Cancelled</option>
                </select>
              </div>

              {/* Payment Status */}
              <div>
                <label className="text-[11px] font-bold text-gray-700 uppercase tracking-wider block mb-1">
                  Payment Status *
                </label>
                <select
                  value={editFormData.paymentStatus}
                  onChange={e => setEditFormData({ ...editFormData, paymentStatus: e.target.value })}
                  className="w-full border border-gray-300 rounded-lg p-2.5 text-xs font-semibold focus:outline-none focus:border-[#8D1B1C] bg-white"
                >
                  <option value="PENDING">Pending</option>
                  <option value="COD_PENDING">Cash on Delivery (Pending)</option>
                  <option value="SUCCESS">Paid / Success</option>
                  <option value="FAILED">Failed</option>
                  <option value="REFUNDED">Refunded</option>
                </select>
              </div>

              {/* AWB Tracking Number */}
              <div>
                <label className="text-[11px] font-bold text-gray-700 uppercase tracking-wider block mb-1">
                  AWB Tracking Number / Courier Code
                </label>
                <input
                  type="text"
                  placeholder="e.g. 1708015099 ya BlueDart AWB"
                  value={editFormData.awbNumber}
                  onChange={e => setEditFormData({ ...editFormData, awbNumber: e.target.value })}
                  className="w-full border border-gray-300 rounded-lg p-2.5 text-xs focus:outline-none focus:border-[#8D1B1C]"
                />
                <p className="text-[10px] text-gray-400 mt-0.5">
                  Shiprocket panel se courier assign hone ke baad generate hua real AWB yaha update kar sakte hain.
                </p>
              </div>

              {/* Customer Details */}
              <div className="pt-2 border-t border-gray-100">
                <p className="text-[11px] font-bold text-[#8D1B1C] uppercase tracking-wider mb-2">Customer Address</p>
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="text"
                    placeholder="Name"
                    value={editFormData.customerName}
                    onChange={e => setEditFormData({ ...editFormData, customerName: e.target.value })}
                    className="p-2 border border-gray-300 rounded-lg text-xs"
                  />
                  <input
                    type="tel"
                    placeholder="Phone"
                    value={editFormData.customerPhone}
                    onChange={e => setEditFormData({ ...editFormData, customerPhone: e.target.value })}
                    className="p-2 border border-gray-300 rounded-lg text-xs"
                  />
                  <input
                    type="text"
                    placeholder="Address"
                    value={editFormData.customerAddress}
                    onChange={e => setEditFormData({ ...editFormData, customerAddress: e.target.value })}
                    className="col-span-2 p-2 border border-gray-300 rounded-lg text-xs"
                  />
                  <input
                    type="text"
                    placeholder="City"
                    value={editFormData.customerCity}
                    onChange={e => setEditFormData({ ...editFormData, customerCity: e.target.value })}
                    className="p-2 border border-gray-300 rounded-lg text-xs"
                  />
                  <input
                    type="text"
                    placeholder="Pincode"
                    value={editFormData.customerPincode}
                    onChange={e => setEditFormData({ ...editFormData, customerPincode: e.target.value })}
                    className="p-2 border border-gray-300 rounded-lg text-xs"
                  />
                </div>
              </div>

              {/* Modal Buttons */}
              <div className="pt-4 flex items-center justify-between border-t border-gray-100">
                <button
                  type="button"
                  onClick={() => handleDeleteOrder(editingOrder.id, (editingOrder.id || '').substring(0, 8).toUpperCase())}
                  className="px-3 py-2 text-xs font-semibold text-rose-600 hover:bg-rose-50 rounded-lg transition-colors flex items-center gap-1 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" /> Delete Order
                </button>

                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setEditingOrder(null)}
                    className="px-4 py-2 text-xs font-semibold text-gray-600 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={savingEdit}
                    className="px-5 py-2 text-xs font-bold text-white bg-[#8D1B1C] hover:bg-[#6c1415] rounded-lg transition-colors flex items-center gap-1.5 shadow-sm cursor-pointer disabled:opacity-50"
                  >
                    <Save className="w-3.5 h-3.5" /> {savingEdit ? 'Saving...' : 'Save Changes'}
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}
      {/* View Full Order Details Modal */}
      {viewingOrder && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-2xl border border-[#F0E8DF] overflow-hidden max-h-[90vh] flex flex-col">
            <div className="bg-[#FAF6F0] px-6 py-4 border-b border-[#F0E8DF] flex items-center justify-between shrink-0">
              <div>
                <h2 className="font-bold text-[#2D0B0C] flex items-center gap-2 text-base">
                  <Package className="w-4 h-4 text-[#8D1B1C]" />
                  Order #PRB-{(viewingOrder.id || '').substring(0, 8).toUpperCase()}
                </h2>
                <p className="text-xs text-gray-500 flex items-center gap-1.5 mt-0.5">
                  <Calendar className="w-3.5 h-3.5" />
                  {formatOrderDate(viewingOrder.createdAt)}
                </p>
              </div>
              <button onClick={() => setViewingOrder(null)} className="text-gray-400 hover:text-gray-700 cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 overflow-y-auto space-y-5">
              {/* Customer & Location */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="bg-[#FAF6F0]/60 p-4 rounded-xl border border-[#F0E8DF] space-y-2">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-[#8D1B1C]">Customer & Contact</h3>
                  <p className="text-sm font-bold text-gray-900">{viewingOrder.customer?.name || 'Customer'}</p>
                  <p className="text-xs text-gray-700 flex items-center gap-1.5">
                    <Phone className="w-3.5 h-3.5 text-gray-400" />
                    {viewingOrder.customer?.phone || 'N/A'}
                  </p>
                  {viewingOrder.customer?.email && (
                    <p className="text-xs text-gray-700 flex items-center gap-1.5">
                      <Mail className="w-3.5 h-3.5 text-gray-400" />
                      {viewingOrder.customer.email}
                    </p>
                  )}
                </div>

                <div className="bg-[#FAF6F0]/60 p-4 rounded-xl border border-[#F0E8DF] space-y-2">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-[#8D1B1C]">Delivery Location</h3>
                  <p className="text-xs text-gray-700 flex items-start gap-1.5 leading-relaxed">
                    <MapPin className="w-3.5 h-3.5 text-gray-400 shrink-0 mt-0.5" />
                    <span>
                      {[
                        viewingOrder.customer?.address,
                        viewingOrder.customer?.city,
                        viewingOrder.customer?.state,
                        viewingOrder.customer?.pincode
                      ].filter(Boolean).join(', ') || 'No address provided'}
                    </span>
                  </p>
                </div>
              </div>

              {/* Ordered Products */}
              <div>
                <h3 className="text-xs font-bold uppercase tracking-wider text-[#8D1B1C] mb-2.5">
                  Ordered Products ({(viewingOrder.items || []).length})
                </h3>
                <div className="border border-[#F0E8DF] rounded-xl divide-y divide-[#F0E8DF] overflow-hidden">
                  {(viewingOrder.items || []).map((item, idx) => {
                    const qty = item.quantity || item.qty || 1;
                    const price = Number(item.price || 0);
                    const label = item.title || item.name || 'Product';
                    const variant = item.weight || item.variant;
                    return (
                      <div key={idx} className="p-3 flex items-center justify-between gap-3 bg-white">
                        <div className="flex items-center gap-3 min-w-0">
                          {item.image && (
                            <img
                              src={item.image}
                              alt={label}
                              className="w-11 h-11 rounded-lg object-contain bg-[#FAF6F0] border border-[#F0E8DF] p-1 shrink-0"
                            />
                          )}
                          <div className="min-w-0">
                            <p className="text-xs font-bold text-gray-900 truncate">
                              {label}{variant ? ` (${variant})` : ''}
                            </p>
                            <p className="text-[11px] text-gray-500">
                              ₹{price.toLocaleString('en-IN')} × <span className="font-bold text-[#8D1B1C]">{qty}</span>
                            </p>
                          </div>
                        </div>
                        <span className="text-xs font-bold text-gray-900 shrink-0">
                          ₹{(price * qty).toLocaleString('en-IN')}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Order Summary */}
              <div className="flex items-center justify-between bg-[#FAF6F0] px-4 py-3 rounded-xl border border-[#F0E8DF]">
                <div className="text-xs text-gray-600">
                  Payment: <span className="font-bold text-gray-900">{viewingOrder.paymentStatus || 'PENDING'}</span>
                  {viewingOrder.paymentMethod ? ` (${viewingOrder.paymentMethod})` : ''}
                </div>
                <div className="text-sm font-bold text-[#8D1B1C]">
                  Total: ₹{Number(viewingOrder.totalAmount || 0).toLocaleString('en-IN')}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
      {invoiceOrder && (
        <InvoiceModal order={invoiceOrder} onClose={() => setInvoiceOrder(null)} />
      )}
      {labelOrder && (
        <ShippingLabelModal order={labelOrder} onClose={() => setLabelOrder(null)} />
      )}
    </div>
  );
}
