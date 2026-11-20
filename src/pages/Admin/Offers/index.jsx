import React, { useState, useEffect } from 'react';
import { 
  Sparkles, Plus, Search, Tag, Calendar, Percent, Gift, Truck, 
  Layers, CheckCircle, Clock, Trash2, Edit3, Power, AlertCircle, TrendingUp
} from 'lucide-react';
import { 
  fetchAdminOffers, createAdminOffer, updateAdminOffer, 
  toggleOfferStatus, archiveOffer, fetchOfferAnalyticsSummary 
} from '../../../services/offerApi';

export default function Offers() {
  const [offers, setOffers] = useState([]);
  const [analytics, setAnalytics] = useState({ totalOffers: 0, activeOffers: 0, totalRedemptions: 0, totalSavingsRupees: 0 });
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingOffer, setEditingOffer] = useState(null);

  // Form State
  const [formData, setFormData] = useState({
    code: '',
    name: '',
    description: '',
    offerType: 'PERCENTAGE',
    priority: 10,
    minCartValue: '',
    discountPercentage: '',
    maxDiscount: '',
    discountAmount: '',
    isStackable: false,
    globalUsageLimit: '',
    perCustomerLimit: 1
  });

  const loadData = async () => {
    setLoading(true);
    try {
      const [offersData, stats] = await Promise.all([
        fetchAdminOffers({ search, type: typeFilter }),
        fetchOfferAnalyticsSummary()
      ]);
      setOffers(offersData);
      setAnalytics(stats);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [search, typeFilter]);

  const handleToggleStatus = async (id, currentStatus) => {
    try {
      await toggleOfferStatus(id, !currentStatus);
      loadData();
    } catch (err) {
      alert('Failed to update status');
    }
  };

  const handleArchive = async (id) => {
    if (!window.confirm('Are you sure you want to archive this offer?')) return;
    try {
      await archiveOffer(id);
      loadData();
    } catch (err) {
      alert('Failed to archive offer');
    }
  };

  const handleSaveOffer = async (e) => {
    e.preventDefault();
    try {
      if (editingOffer) {
        await updateAdminOffer(editingOffer.id, formData);
      } else {
        await createAdminOffer(formData);
      }
      setIsModalOpen(false);
      setEditingOffer(null);
      loadData();
    } catch (err) {
      alert(err.message || 'Failed to save offer');
    }
  };

  const openCreateModal = () => {
    setEditingOffer(null);
    setFormData({
      code: `PROMO_${Math.floor(100 + Math.random() * 900)}`,
      name: '',
      description: '',
      offerType: 'PERCENTAGE',
      priority: 10,
      minCartValue: '',
      discountPercentage: '',
      maxDiscount: '',
      discountAmount: '',
      isStackable: false,
      globalUsageLimit: '',
      perCustomerLimit: 1
    });
    setIsModalOpen(true);
  };

  return (
    <div className="p-4 sm:p-6 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#2D0B0C] flex items-center gap-2">
            <Sparkles className="w-6 h-6 text-[#D4A64A]" /> Smart Offers & Promotions Engine
          </h1>
          <p className="text-sm text-gray-500 mt-1">
            Authoritative promotional rules, automated tier progress, free gifts and checkout stacking
          </p>
        </div>

        <button
          onClick={openCreateModal}
          className="flex items-center gap-2 px-4 py-2.5 bg-[#8D1B1C] hover:bg-[#6e1415] text-white rounded-lg text-sm font-semibold transition-all shadow-sm cursor-pointer"
        >
          <Plus className="w-4 h-4" /> Create New Offer
        </button>
      </div>

      {/* Metrics Row */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-white p-4 rounded-xl border border-gray-100 shadow-xs">
          <div className="flex items-center gap-2 text-gray-500 text-xs font-medium">
            <Tag className="w-4 h-4 text-[#1A73E8]" /> Active Campaigns
          </div>
          <div className="text-2xl font-bold text-gray-900 mt-2">
            {analytics.activeOffers} <span className="text-xs text-gray-400 font-normal">/ {analytics.totalOffers} total</span>
          </div>
        </div>

        <div className="bg-white p-4 rounded-xl border border-gray-100 shadow-xs">
          <div className="flex items-center gap-2 text-gray-500 text-xs font-medium">
            <TrendingUp className="w-4 h-4 text-emerald-600" /> Total Redemptions
          </div>
          <div className="text-2xl font-bold text-emerald-600 mt-2">
            {analytics.totalRedemptions}
          </div>
        </div>

        <div className="bg-white p-4 rounded-xl border border-gray-100 shadow-xs">
          <div className="flex items-center gap-2 text-gray-500 text-xs font-medium">
            <Gift className="w-4 h-4 text-[#D4A64A]" /> Customer Savings Delivered
          </div>
          <div className="text-2xl font-bold text-[#D4A64A] mt-2">
            ₹{analytics.totalSavingsRupees.toLocaleString('en-IN')}
          </div>
        </div>

        <div className="bg-white p-4 rounded-xl border border-gray-100 shadow-xs">
          <div className="flex items-center gap-2 text-gray-500 text-xs font-medium">
            <Truck className="w-4 h-4 text-purple-600" /> Free Shipping Threshold
          </div>
          <div className="text-2xl font-bold text-purple-600 mt-2">
            ₹399 <span className="text-xs text-gray-400 font-normal">pan-India</span>
          </div>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white p-3 rounded-xl border border-gray-100 shadow-xs flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-gray-400 absolute left-3 top-3" />
          <input
            type="text"
            placeholder="Search by offer title or promo code..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-4 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:border-[#8D1B1C]"
          />
        </div>

        <select
          value={typeFilter}
          onChange={(e) => setTypeFilter(e.target.value)}
          className="border border-gray-200 rounded-lg px-3 py-2 text-sm text-gray-700 focus:outline-none focus:border-[#8D1B1C]"
        >
          <option value="">All Offer Types</option>
          <option value="PERCENTAGE">Percentage Discount</option>
          <option value="FLAT">Flat Discount</option>
          <option value="TIERED">Tiered Cart</option>
          <option value="FREE_GIFT">Free Gift</option>
          <option value="FREE_SHIPPING">Free Shipping</option>
          <option value="FIRST_ORDER">First Order</option>
          <option value="REPEAT_CUSTOMER">Repeat Customer</option>
          <option value="COMBO">Combo Bundle</option>
        </select>
      </div>

      {/* Offers Table */}
      <div className="bg-white rounded-xl border border-gray-100 shadow-xs overflow-hidden">
        {loading ? (
          <div className="p-8 text-center text-gray-400 text-sm">Loading smart offers...</div>
        ) : offers.length === 0 ? (
          <div className="p-12 text-center">
            <Sparkles className="w-12 h-12 text-gray-300 mx-auto mb-3" />
            <h3 className="text-base font-semibold text-gray-800">No offers found</h3>
            <p className="text-xs text-gray-500 mt-1">Create your first automated promotional offer above.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-gray-50 border-b border-gray-100 text-gray-600 font-semibold uppercase tracking-wider">
                  <th className="py-3 px-4">Offer Code / Name</th>
                  <th className="py-3 px-4">Type</th>
                  <th className="py-3 px-4">Discount / Value</th>
                  <th className="py-3 px-4">Min Purchase</th>
                  <th className="py-3 px-4">Priority</th>
                  <th className="py-3 px-4">Redemptions</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 text-gray-700">
                {offers.map((offer) => (
                  <tr key={offer.id} className="hover:bg-gray-50/60 transition-colors">
                    <td className="py-3.5 px-4">
                      <div className="font-bold text-gray-900 font-mono text-sm">{offer.code}</div>
                      <div className="text-gray-500 text-[11px] mt-0.5">{offer.name}</div>
                    </td>
                    <td className="py-3.5 px-4">
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-blue-50 text-blue-700 border border-blue-200">
                        {offer.offerType}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 font-semibold text-gray-900">
                      {offer.discountPercentage ? `${offer.discountPercentage}% OFF` : ''}
                      {offer.discountAmountPaise ? `₹${offer.discountAmountPaise / 100} Flat` : ''}
                      {offer.maxDiscountPaise ? (
                        <div className="text-[10px] text-gray-400 font-normal">Cap: ₹{offer.maxDiscountPaise / 100}</div>
                      ) : null}
                    </td>
                    <td className="py-3.5 px-4">
                      {offer.minCartValuePaise > 0 ? `₹${offer.minCartValuePaise / 100}` : 'None'}
                    </td>
                    <td className="py-3.5 px-4">
                      <span className="font-mono bg-gray-100 px-2 py-0.5 rounded text-gray-600 font-medium">
                        {offer.priority}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 font-semibold text-emerald-600">
                      {offer.usageCount || 0}
                    </td>
                    <td className="py-3.5 px-4">
                      <button
                        onClick={() => handleToggleStatus(offer.id, offer.isActive)}
                        className={`px-2.5 py-1 rounded-full text-[11px] font-semibold flex items-center gap-1 cursor-pointer transition-colors ${
                          offer.isActive 
                            ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' 
                            : 'bg-amber-50 text-amber-700 border border-amber-200'
                        }`}
                      >
                        <Power className="w-3 h-3" />
                        {offer.isActive ? 'Active' : 'Paused'}
                      </button>
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <button
                        onClick={() => handleArchive(offer.id)}
                        className="p-1.5 hover:bg-red-50 text-red-600 rounded-md transition-colors cursor-pointer"
                        title="Archive Offer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Create / Edit Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-gray-100 overflow-y-auto max-h-[90vh]">
            <h2 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-[#8D1B1C]" /> Create Promotional Offer
            </h2>

            <form onSubmit={handleSaveOffer} className="space-y-4 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-gray-700 font-semibold mb-1">Offer Code</label>
                  <input
                    type="text"
                    required
                    value={formData.code}
                    onChange={(e) => setFormData({ ...formData, code: e.target.value.toUpperCase() })}
                    className="w-full px-3 py-2 border border-gray-200 rounded-lg uppercase font-mono"
                    placeholder="e.g. HATHRAS10"
                  />
                </div>

                <div>
                  <label className="block text-gray-700 font-semibold mb-1">Offer Type</label>
                  <select
                    value={formData.offerType}
                    onChange={(e) => setFormData({ ...formData, offerType: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-200 rounded-lg"
                  >
                    <option value="PERCENTAGE">Percentage Discount</option>
                    <option value="FLAT">Flat Discount</option>
                    <option value="TIERED">Tiered Cart Discount</option>
                    <option value="FREE_GIFT">Free Gift Offer</option>
                    <option value="FREE_SHIPPING">Free Shipping Offer</option>
                    <option value="FIRST_ORDER">First Order Offer</option>
                    <option value="REPEAT_CUSTOMER">Repeat Customer Offer</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-gray-700 font-semibold mb-1">Offer Title</label>
                <input
                  type="text"
                  required
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-200 rounded-lg"
                  placeholder="e.g. 10% Off on Pure Hathras Hing"
                />
              </div>

              <div>
                <label className="block text-gray-700 font-semibold mb-1">Description</label>
                <textarea
                  rows={2}
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-200 rounded-lg"
                  placeholder="Customer facing badge description"
                />
              </div>

              {formData.offerType === 'PERCENTAGE' && (
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-gray-700 font-semibold mb-1">Discount %</label>
                    <input
                      type="number"
                      step="0.1"
                      required
                      value={formData.discountPercentage}
                      onChange={(e) => setFormData({ ...formData, discountPercentage: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-200 rounded-lg"
                      placeholder="e.g. 10"
                    />
                  </div>
                  <div>
                    <label className="block text-gray-700 font-semibold mb-1">Max Discount Cap (₹)</label>
                    <input
                      type="number"
                      value={formData.maxDiscount}
                      onChange={(e) => setFormData({ ...formData, maxDiscount: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-200 rounded-lg"
                      placeholder="e.g. 100"
                    />
                  </div>
                </div>
              )}

              {formData.offerType === 'FLAT' && (
                <div>
                  <label className="block text-gray-700 font-semibold mb-1">Flat Discount (₹)</label>
                  <input
                    type="number"
                    required
                    value={formData.discountAmount}
                    onChange={(e) => setFormData({ ...formData, discountAmount: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-200 rounded-lg"
                    placeholder="e.g. 50"
                  />
                </div>
              )}

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-gray-700 font-semibold mb-1">Min Cart Value (₹)</label>
                  <input
                    type="number"
                    value={formData.minCartValue}
                    onChange={(e) => setFormData({ ...formData, minCartValue: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-200 rounded-lg"
                    placeholder="0 for none"
                  />
                </div>

                <div>
                  <label className="block text-gray-700 font-semibold mb-1">Priority (Higher runs first)</label>
                  <input
                    type="number"
                    value={formData.priority}
                    onChange={(e) => setFormData({ ...formData, priority: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-200 rounded-lg"
                  />
                </div>
              </div>

              <div className="flex items-center gap-2 pt-2">
                <input
                  type="checkbox"
                  id="stackable"
                  checked={formData.isStackable}
                  onChange={(e) => setFormData({ ...formData, isStackable: e.target.checked })}
                  className="rounded text-[#8D1B1C] focus:ring-[#8D1B1C]"
                />
                <label htmlFor="stackable" className="text-gray-700 font-medium">
                  Allow stacking with other eligible offers
                </label>
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-gray-100">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 border border-gray-200 rounded-lg text-gray-600 hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-[#8D1B1C] text-white rounded-lg font-semibold hover:bg-[#6e1415]"
                >
                  Save Offer
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
