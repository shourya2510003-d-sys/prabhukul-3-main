import React, { useState, useEffect } from 'react';
import { Package, Truck, Search, CheckCircle, Clock, AlertCircle } from 'lucide-react';
import { db } from '../../../services/firebase';
import { collection, getDocs, orderBy, query, updateDoc, doc } from 'firebase/firestore';
import { getAdminSettings } from '../../../services/db';

export default function AdminOrders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('All');

  const fetchOrders = async () => {
    try {
      const q = query(collection(db, 'orders'), orderBy('createdAt', 'desc'));
      const snapshot = await getDocs(q);
      const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setOrders(data);
    } catch (err) {
      console.error('Failed to fetch orders', err);
      // Fallback if index missing or offline
      try {
        const snapshot = await getDocs(collection(db, 'orders'));
        const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
        setOrders(data);
      } catch(e) {}
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  const handleCreateShipment = async (orderId) => {
    const settings = getAdminSettings() || {};
    if (!settings.shiprocketEmail || !settings.shiprocketPassword) {
      alert("Please configure Shiprocket Email and Password in Admin Settings first.");
      return;
    }

    const orderData = orders.find(o => o.id === orderId);
    if (!orderData) return;

    try {
      const res = await fetch('/api/shiprocket', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: settings.shiprocketEmail,
          password: settings.shiprocketPassword,
          orderData
        })
      });

      const data = await res.json();
      if (data.success) {
        const shipmentId = data.shiprocket_response?.shipment_id || data.shiprocket_response?.order_id;
        
        // Update order status in Firebase
        try {
           await updateDoc(doc(db, 'orders', orderId), {
             shippingStatus: 'SHIPPED',
             awbNumber: shipmentId
           });
        } catch(e) {}
        
        alert(`Shiprocket Shipment Created Successfully! ID: ${shipmentId}`);
        fetchOrders();
      } else {
        alert("Shiprocket Error: " + (data.error || "Unknown error"));
      }
    } catch (err) {
      alert('Failed to connect to Shiprocket API: ' + err.message);
    }
  };

  const filteredOrders = orders.filter(o => {
    if (filter === 'Paid') return o.paymentStatus === 'SUCCESS';
    if (filter === 'Shipped') return o.shippingStatus === 'SHIPPED';
    if (filter === 'Pending') return o.paymentStatus === 'PENDING';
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
            <h1 className="text-2xl font-bold text-[#2D0B0C]">Order Management</h1>
            <p className="text-sm text-gray-500">Track payments and manage Shiprocket shipments.</p>
          </div>
        </div>
        
        <div className="flex gap-2 bg-gray-100 p-1 rounded-lg">
          {['All', 'Paid', 'Pending', 'Shipped'].map(f => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`px-4 py-2 text-sm font-semibold rounded-md transition-colors ${filter === f ? 'bg-white text-[#8D1B1C] shadow-sm' : 'text-gray-500 hover:text-gray-900'}`}
            >
              {f}
            </button>
          ))}
        </div>
      </div>

      {/* Orders List */}
      <div className="bg-white rounded-2xl shadow-sm border border-[#F0E8DF] overflow-hidden">
        {loading ? (
          <div className="p-10 text-center text-gray-400">Loading orders...</div>
        ) : filteredOrders.length === 0 ? (
          <div className="p-10 text-center text-gray-400">No orders found.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm whitespace-nowrap">
              <thead className="bg-[#FAF6F0] text-gray-600 text-xs uppercase font-semibold">
                <tr>
                  <th className="px-6 py-4">Order ID</th>
                  <th className="px-6 py-4">Customer</th>
                  <th className="px-6 py-4">Amount</th>
                  <th className="px-6 py-4">Razorpay Status</th>
                  <th className="px-6 py-4">Shiprocket Logistics</th>
                  <th className="px-6 py-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F0E8DF]">
                {filteredOrders.map(order => (
                  <tr key={order.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-6 py-4 font-bold text-[#2D0B0C]">#PRB-{order.id.substring(0, 6).toUpperCase()}</td>
                    <td className="px-6 py-4">
                      <p className="font-semibold text-gray-800">{order.customer?.name || 'Guest'}</p>
                      <p className="text-xs text-gray-500">{order.customer?.email}</p>
                    </td>
                    <td className="px-6 py-4 font-bold text-[#8D1B1C]">₹{order.totalAmount.toLocaleString('en-IN')}</td>
                    
                    {/* Payment Status */}
                    <td className="px-6 py-4">
                      {order.paymentStatus === 'SUCCESS' ? (
                        <div className="flex items-center gap-1.5 text-green-700 bg-green-100 px-3 py-1 rounded-full w-max text-xs font-bold">
                          <CheckCircle className="w-3.5 h-3.5" /> Paid
                        </div>
                      ) : (
                        <div className="flex items-center gap-1.5 text-amber-700 bg-amber-100 px-3 py-1 rounded-full w-max text-xs font-bold">
                          <Clock className="w-3.5 h-3.5" /> Pending
                        </div>
                      )}
                      {order.razorpayPaymentId && <p className="text-[10px] text-gray-400 mt-1">{order.razorpayPaymentId}</p>}
                    </td>

                    {/* Shipping Status */}
                    <td className="px-6 py-4">
                      {order.shippingStatus === 'SHIPPED' ? (
                        <div>
                          <div className="flex items-center gap-1.5 text-blue-700 bg-blue-100 px-3 py-1 rounded-full w-max text-xs font-bold mb-1">
                            <Truck className="w-3.5 h-3.5" /> Shipped
                          </div>
                          <p className="text-xs font-semibold text-gray-600">AWB: <span className="text-[#8D1B1C]">{order.awbNumber}</span></p>
                        </div>
                      ) : (
                        <span className="text-gray-400 text-xs font-medium">Unshipped</span>
                      )}
                    </td>

                    {/* Actions */}
                    <td className="px-6 py-4 text-right">
                      {order.paymentStatus === 'SUCCESS' && order.shippingStatus !== 'SHIPPED' ? (
                        <button
                          onClick={() => handleCreateShipment(order.id)}
                          className="bg-[#E6B747] hover:bg-[#d4a638] text-[#2D0B0C] px-4 py-2 rounded-lg text-xs font-bold shadow-sm transition-colors flex items-center justify-end gap-2 ml-auto"
                        >
                          <Truck className="w-4 h-4" /> Ship via Shiprocket
                        </button>
                      ) : (
                         <span className="text-xs text-gray-400">No actions</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
