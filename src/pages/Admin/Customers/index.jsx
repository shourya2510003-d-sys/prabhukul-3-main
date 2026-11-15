import React, { useState, useEffect } from 'react';
import { 
  Users, Search, Clock, Coins, ShoppingBag, 
  ExternalLink, ArrowUpDown, Filter, Eye, CheckCircle 
} from 'lucide-react';
import { getAllCustomersForAdmin } from '../../../services/customerAuth';

export default function AdminCustomers() {
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCustomer, setSelectedCustomer] = useState(null);

  useEffect(() => {
    async function load() {
      setLoading(true);
      const data = await getAllCustomersForAdmin();
      setCustomers(data);
      setLoading(false);
    }
    load();
  }, []);

  const filteredCustomers = customers.filter(c => {
    const q = searchTerm.toLowerCase();
    return (
      (c.name && c.name.toLowerCase().includes(q)) ||
      (c.phone && c.phone.includes(q)) ||
      (c.email && c.email.toLowerCase().includes(q)) ||
      (c.customerId && c.customerId.toLowerCase().includes(q))
    );
  });

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-12">
      {/* Header */}
      <div className="bg-white p-4 sm:p-6 rounded-2xl shadow-sm border border-[#E8DDD0] flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="w-12 h-12 rounded-xl bg-[#8D1B1C]/10 flex items-center justify-center border border-[#8D1B1C]/20 shrink-0">
            <Users className="w-6 h-6 text-[#8D1B1C]" />
          </div>
          <div>
            <h1 className="text-xl sm:text-2xl font-bold font-serif text-[#2D0B0C]">Customers & Activity CRM</h1>
            <p className="text-xs text-gray-500">Monitor active user sessions, login duration, purchased items & gold coin wallets</p>
          </div>
        </div>

        {/* Search */}
        <div className="relative w-full md:w-72">
          <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search by name, phone, email..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-9 pr-4 py-2 border rounded-xl text-xs bg-gray-50 outline-none focus:border-[#8D1B1C]"
          />
        </div>
      </div>

      {/* Main Customers Table */}
      <div className="bg-white rounded-2xl shadow-sm border border-[#E8DDD0] overflow-hidden">
        {loading ? (
          <div className="p-12 text-center text-xs text-gray-400">Loading customers database...</div>
        ) : filteredCustomers.length === 0 ? (
          <div className="p-12 text-center text-xs text-gray-400">No registered customers found yet.</div>
        ) : (
          <div className="overflow-x-auto w-full">
            <table className="min-w-[850px] w-full text-left text-xs">
              <thead className="bg-[#FAF6F0] text-gray-700 font-bold border-b border-[#E8DDD0]">
                <tr>
                  <th className="p-4 whitespace-nowrap min-w-[180px]">Customer Details</th>
                  <th className="p-4 whitespace-nowrap min-w-[130px]">Time Logged In</th>
                  <th className="p-4 whitespace-nowrap min-w-[120px]">Gold Coins</th>
                  <th className="p-4 whitespace-nowrap min-w-[140px]">Orders & Spend</th>
                  <th className="p-4 whitespace-nowrap min-w-[180px]">Items Purchased</th>
                  <th className="p-4 whitespace-nowrap min-w-[130px]">Last Active</th>
                  <th className="p-4 text-right whitespace-nowrap min-w-[110px]">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {filteredCustomers.map((cust) => (
                  <tr key={cust.customerId || cust.id} className="hover:bg-gray-50/80 transition-colors">
                    
                    {/* Customer info */}
                    <td className="p-4">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-full bg-[#8D1B1C]/10 text-[#8D1B1C] font-bold flex items-center justify-center shrink-0">
                          {cust.name?.charAt(0).toUpperCase() || 'U'}
                        </div>
                        <div>
                          <p className="font-bold text-gray-800">{cust.name}</p>
                          <p className="text-[11px] text-gray-500">{cust.phone}</p>
                          <p className="text-[10px] text-gray-400">{cust.email || 'No email'}</p>
                        </div>
                      </div>
                    </td>

                    {/* Logged in duration */}
                    <td className="p-4 whitespace-nowrap">
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-amber-50 text-amber-800 font-bold text-[11px] border border-amber-200">
                        <Clock className="w-3 h-3 text-[#C8922A]" />
                        {cust.sessionMinutes || 1} Mins Active
                      </span>
                    </td>

                    {/* Gold Coins Wallet */}
                    <td className="p-4 whitespace-nowrap">
                      <span className="font-bold font-serif text-sm text-[#8D1B1C] flex items-center gap-1">
                        <Coins className="w-3.5 h-3.5 text-[#E6B747]" />
                        {(cust.goldCoins || 0).toLocaleString()} Coins
                      </span>
                      <span className="text-[10px] text-gray-400 block">
                        ≈ ₹{Math.floor((cust.goldCoins || 0) / 10)} discount
                      </span>
                    </td>

                    {/* Orders count & spend */}
                    <td className="p-4 whitespace-nowrap">
                      <span className="font-bold text-gray-800">{cust.ordersCount || 0} Orders</span>
                      <span className="block text-[11px] font-semibold text-emerald-700">
                        ₹{(cust.lifetimeSpent || 0).toLocaleString()}
                      </span>
                    </td>

                    {/* Purchased items tags */}
                    <td className="p-4 max-w-xs">
                      {cust.purchasedItems && cust.purchasedItems.length > 0 ? (
                        <div className="flex flex-wrap gap-1 max-h-24 overflow-y-auto">
                          {cust.purchasedItems.map((item, i) => (
                            <span key={i} className="text-[10px] bg-gray-100 text-gray-700 px-2 py-0.5 rounded shrink-0">
                              {item}
                            </span>
                          ))}
                        </div>
                      ) : (
                        <span className="text-gray-400 italic text-[11px]">No orders yet</span>
                      )}
                    </td>

                    {/* Last active time */}
                    <td className="p-4 text-gray-500 text-[11px] whitespace-nowrap">
                      {cust.lastActiveAt ? new Date(cust.lastActiveAt).toLocaleString() : 'Just now'}
                    </td>

                    {/* Drawer view */}
                    <td className="p-4 text-right whitespace-nowrap">
                      <button
                        onClick={() => setSelectedCustomer(cust)}
                        className="px-3 py-1.5 rounded-lg border border-gray-200 text-gray-700 hover:bg-[#8D1B1C] hover:text-white hover:border-[#8D1B1C] text-[11px] font-bold transition-all cursor-pointer"
                      >
                        View Details
                      </button>
                    </td>

                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Detail Modal / Drawer */}
      {selectedCustomer && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-xs flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 sm:p-8 space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-gray-100">
              <h2 className="font-serif text-xl font-bold text-[#2D0B0C]">Customer Activity Dossier</h2>
              <button onClick={() => setSelectedCustomer(null)} className="text-gray-400 hover:text-black">✕</button>
            </div>

            <div className="space-y-3 text-xs">
              <div>
                <span className="text-gray-400 font-semibold uppercase block">Customer Name & ID</span>
                <span className="font-bold text-sm text-gray-800">{selectedCustomer.name} ({selectedCustomer.customerId})</span>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <span className="text-gray-400 font-semibold uppercase block">Phone</span>
                  <span className="font-bold text-gray-800">{selectedCustomer.phone}</span>
                </div>
                <div>
                  <span className="text-gray-400 font-semibold uppercase block">Email</span>
                  <span className="font-bold text-gray-800">{selectedCustomer.email || 'N/A'}</span>
                </div>
              </div>

              <div className="p-4 bg-[#FAF6F0] rounded-xl border border-[#E8DDD0] space-y-2">
                <div className="flex justify-between">
                  <span className="text-gray-600">Total Duration on Site:</span>
                  <strong className="text-[#8D1B1C]">{selectedCustomer.sessionMinutes || 1} Minutes</strong>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Gold Coins Balance:</span>
                  <strong className="text-amber-700">{selectedCustomer.goldCoins || 0} Coins (₹{Math.floor((selectedCustomer.goldCoins || 0) / 10)})</strong>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Total Completed Orders:</span>
                  <strong className="text-gray-800">{selectedCustomer.ordersCount || 0}</strong>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Total Amount Spent:</span>
                  <strong className="text-emerald-700">₹{(selectedCustomer.lifetimeSpent || 0).toLocaleString()}</strong>
                </div>
              </div>

              <div>
                <span className="text-gray-400 font-semibold uppercase block mb-1">Products Purchased</span>
                <div className="flex flex-wrap gap-1">
                  {(selectedCustomer.purchasedItems || ['None']).map((p, i) => (
                    <span key={i} className="px-2 py-1 bg-gray-100 rounded text-gray-800 font-medium">
                      {p}
                    </span>
                  ))}
                </div>
              </div>

              <div>
                <span className="text-gray-400 font-semibold uppercase block mb-1">Coins History Log</span>
                <div className="max-h-36 overflow-y-auto space-y-1.5 border rounded-xl p-3 bg-gray-50">
                  {(selectedCustomer.coinHistory || []).map((t, idx) => (
                    <div key={idx} className="flex justify-between text-[11px] pb-1 border-b border-gray-200 last:border-0">
                      <span>{t.title}</span>
                      <strong className={t.type === 'CREDIT' ? 'text-emerald-700' : 'text-rose-600'}>
                        {t.type === 'CREDIT' ? '+' : '-'}{t.amount}
                      </strong>
                    </div>
                  ))}
                </div>
              </div>

            </div>

            <button
              onClick={() => setSelectedCustomer(null)}
              className="w-full py-2.5 bg-[#8D1B1C] text-white rounded-xl text-xs font-bold"
            >
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
