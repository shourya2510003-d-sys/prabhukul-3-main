import React, { useState, useEffect } from 'react';
import { Package, Truck, Search, CheckCircle, Clock, AlertCircle, RefreshCw, ExternalLink } from 'lucide-react';
import { db } from '../../../services/firebase';
import { collection, getDocs, orderBy, query, doc, updateDoc } from 'firebase/firestore';
import { getAdminSettings } from '../../../services/db';
import { syncOrderToShiprocket } from '../../../services/shiprocketService';

export default function AdminOrders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [syncingId, setSyncingId] = useState(null);
  const [filter, setFilter] = useState('All');
  const [searchTerm, setSearchTerm] = useState('');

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
        // Sort in memory by createdAt or timestamp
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
        alert(`Shiprocket Order Created! Shipment ID: ${res.shipmentId || res.orderId}\nAWB / Tracking: ${res.awb}`);
        await fetchOrders();
      } else {
        alert(`Shiprocket Sync Alert:\n${res.error}\n\nTip: Make sure you have created an API User in Shiprocket Dashboard (Settings > API > Add New API User) and entered those credentials in Prabhukul Admin > Settings.`);
        await fetchOrders();
      }
    } catch (err) {
      alert('Error initiating Shiprocket sync: ' + err.message);
    } finally {
      setSyncingId(null);
    }
  };

  const filteredOrders = orders.filter(o => {
    if (filter === 'Paid' && o.paymentStatus !== 'SUCCESS') return false;
    if (filter === 'Shipped' && o.shippingStatus !== 'SHIPPED') return false;
    if (filter === 'Pending' && o.paymentStatus !== 'PENDING') return false;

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
            <p className="text-sm text-gray-500">Live order tracking, automatic dispatch & real-time AWB sync.</p>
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
                className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors ${filter === f ? 'bg-white text-[#8D1B1C] shadow-sm' : 'text-gray-500 hover:text-gray-900'}`}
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
          <button onClick={() => setSearchTerm('')} className="text-xs text-gray-400 hover:text-gray-600 mr-2">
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
                  <th className="px-6 py-4">Order ID & Date</th>
                  <th className="px-6 py-4">Customer Details</th>
                  <th className="px-6 py-4">Order Total</th>
                  <th className="px-6 py-4">Payment</th>
                  <th className="px-6 py-4">Shiprocket Logistics Status</th>
                  <th className="px-6 py-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F0E8DF]">
                {filteredOrders.map(order => {
                  const isShipped = order.shippingStatus === 'SHIPPED' || Boolean(order.awbNumber);
                  const isSyncing = syncingId === order.id;

                  return (
                    <tr key={order.id} className="hover:bg-gray-50/70 transition-colors">
                      <td className="px-6 py-4 font-mono text-xs">
                        <span className="font-bold text-[#2D0B0C] block">
                          #PRB-{(order.id || '').substring(0, 8).toUpperCase()}
                        </span>
                        <span className="text-[10px] text-gray-400">
                          {order.createdAt?.seconds 
                            ? new Date(order.createdAt.seconds * 1000).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' })
                            : 'Recent'}
                        </span>
                      </td>

                      <td className="px-6 py-4">
                        <p className="font-semibold text-gray-900 text-xs">{order.customer?.name || 'Customer'}</p>
                        <p className="text-[11px] text-gray-500">{order.customer?.phone} • {order.customer?.city || 'Hathras'}</p>
                        <p className="text-[10px] text-gray-400 truncate max-w-xs">{order.customer?.address}</p>
                      </td>

                      <td className="px-6 py-4">
                        <span className="font-bold text-[#8D1B1C] text-sm">
                          ₹{Number(order.totalAmount || 0).toLocaleString('en-IN')}
                        </span>
                        <p className="text-[10px] text-gray-500">
                          {(order.items || []).length} item{(order.items || []).length > 1 ? 's' : ''}
                        </p>
                      </td>
                      
                      {/* Payment Status */}
                      <td className="px-6 py-4">
                        {order.paymentStatus === 'SUCCESS' ? (
                          <div className="flex items-center gap-1.5 text-green-700 bg-green-100 px-2.5 py-1 rounded-full w-max text-[11px] font-bold">
                            <CheckCircle className="w-3.5 h-3.5" /> Paid
                          </div>
                        ) : (
                          <div className="flex items-center gap-1.5 text-amber-700 bg-amber-100 px-2.5 py-1 rounded-full w-max text-[11px] font-bold">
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
                              <Truck className="w-3.5 h-3.5" /> Synced & Ready
                            </div>
                            <p className="text-[11px] font-semibold text-gray-700">
                              AWB: <span className="text-[#8D1B1C] font-mono font-bold">{order.awbNumber}</span>
                            </p>
                            {order.shiprocketOrderId && (
                              <p className="text-[10px] text-gray-400">SR ID: #{order.shiprocketOrderId}</p>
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

                      {/* Actions */}
                      <td className="px-6 py-4 text-right">
                        {!isShipped ? (
                          <button
                            onClick={() => handleCreateShipment(order.id)}
                            disabled={isSyncing}
                            className="bg-[#E6B747] hover:bg-[#d4a638] text-[#2D0B0C] px-3.5 py-2 rounded-lg text-xs font-bold shadow-xs transition-colors flex items-center justify-end gap-1.5 ml-auto cursor-pointer disabled:opacity-50"
                          >
                            <Truck className={`w-3.5 h-3.5 ${isSyncing ? 'animate-bounce' : ''}`} />
                            {isSyncing ? 'Syncing...' : 'Send to Shiprocket'}
                          </button>
                        ) : (
                          <a
                            href={`https://shiprocket.co/tracking/${order.awbNumber}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 text-xs text-[#8D1B1C] hover:underline font-semibold"
                          >
                            Track Shipment <ExternalLink className="w-3 h-3" />
                          </a>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
