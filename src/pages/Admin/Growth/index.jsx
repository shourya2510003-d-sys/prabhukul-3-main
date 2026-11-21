import React, { useState, useEffect } from 'react';
import { 
  Flame, Sparkles, Plus, Trash2, CheckCircle2, AlertTriangle, 
  TrendingUp, Users, Gift, Share2, Coins, ArrowRight, ShieldCheck,
  Package, DollarSign
} from 'lucide-react';

const API_BASE_URL = import.meta.env.VITE_BACKEND_URL || 'http://localhost:4000';

export default function GrowthManager() {
  const [tiers, setTiers] = useState([]);
  const [products, setProducts] = useState([]);
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('tiers'); // 'tiers' | 'loyalty' | 'referrals'

  // Modal State for new deal
  const [showAddDealModal, setShowAddDealModal] = useState(false);
  const [selectedTierId, setSelectedTierId] = useState(null);
  const [dealForm, setDealForm] = useState({
    productId: '',
    promotionalPrice: 1, // default ₹1
    campaignStock: 100,
    maxPerCustomer: 1
  });

  const fetchData = async () => {
    setLoading(true);
    try {
      const [tiersRes, prodRes, anaRes] = await Promise.all([
        fetch(`${API_BASE_URL}/api/growth/tiers`).then(r => r.json()).catch(() => []),
        fetch(`${API_BASE_URL}/api/products?all=true`).then(r => r.json()).catch(() => []),
        fetch(`${API_BASE_URL}/api/growth/admin/analytics`).then(r => r.json()).catch(() => null)
      ]);
      setTiers(tiersRes || []);
      setProducts(prodRes || []);
      setAnalytics(anaRes);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleCreateDeal = async (e) => {
    e.preventDefault();
    if (!dealForm.productId || !selectedTierId) return;

    try {
      const res = await fetch(`${API_BASE_URL}/api/growth/admin/deals`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          tierId: selectedTierId,
          productId: Number(dealForm.productId),
          promotionalPricePaise: Math.round(Number(dealForm.promotionalPrice) * 100),
          campaignStock: Number(dealForm.campaignStock),
          maxPerCustomer: Number(dealForm.maxPerCustomer)
        })
      });

      const data = await res.json();
      if (data.warning) {
        alert(`Warning: ${data.warning}`);
      }
      setShowAddDealModal(false);
      setDealForm({ productId: '', promotionalPrice: 1, campaignStock: 100, maxPerCustomer: 1 });
      fetchData();
    } catch (err) {
      alert('Failed to save promotional deal: ' + err.message);
    }
  };

  const handleDeleteDeal = async (dealId) => {
    if (!window.confirm('Are you sure you want to remove this promotional deal?')) return;
    try {
      await fetch(`${API_BASE_URL}/api/growth/admin/deals/${dealId}`, { method: 'DELETE' });
      fetchData();
    } catch (err) {
      alert('Failed to delete deal');
    }
  };

  return (
    <div className="p-4 sm:p-6 lg:p-8 space-y-6 max-w-7xl mx-auto">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-gray-200 pb-5">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2.5">
            <Flame className="w-7 h-7 text-[#8D1B1C]" />
            Marketing &amp; Growth Engine
          </h1>
          <p className="text-sm text-gray-500 mt-1">
            Blinkit-inspired threshold deals (₹399, ₹599, ₹999), 5-stamp loyalty cards, and referral mechanics.
          </p>
        </div>

        {/* Tab switchers */}
        <div className="flex items-center gap-1.5 bg-gray-100 p-1.5 rounded-xl border border-gray-200">
          <button
            onClick={() => setActiveTab('tiers')}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
              activeTab === 'tiers' ? 'bg-white text-gray-900 shadow-2xs' : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            Unlockable Deals
          </button>
          <button
            onClick={() => setActiveTab('loyalty')}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
              activeTab === 'loyalty' ? 'bg-white text-gray-900 shadow-2xs' : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            Digital Loyalty Cards
          </button>
          <button
            onClick={() => setActiveTab('referrals')}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
              activeTab === 'referrals' ? 'bg-white text-gray-900 shadow-2xs' : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            Refer &amp; Earn
          </button>
        </div>
      </div>

      {/* KPI Overview Strip */}
      {analytics && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          <div className="p-4 rounded-xl bg-white border border-gray-200 shadow-2xs">
            <span className="text-xs font-bold text-gray-500 uppercase tracking-wider block">Campaign Tiers</span>
            <span className="text-2xl font-black text-gray-900 mt-1 block">{analytics.totalTiers} Active Tiers</span>
            <span className="text-[11px] text-emerald-600 font-semibold mt-0.5 block">₹399 / ₹599 / ₹999</span>
          </div>
          <div className="p-4 rounded-xl bg-white border border-gray-200 shadow-2xs">
            <span className="text-xs font-bold text-gray-500 uppercase tracking-wider block">Live Deal SKUs</span>
            <span className="text-2xl font-black text-[#8D1B1C] mt-1 block">{analytics.activeDeals} Deals</span>
            <span className="text-[11px] text-gray-500 font-medium mt-0.5 block">Starting at ₹1 and ₹9</span>
          </div>
          <div className="p-4 rounded-xl bg-white border border-gray-200 shadow-2xs">
            <span className="text-xs font-bold text-gray-500 uppercase tracking-wider block">Loyalty Stamps</span>
            <span className="text-2xl font-black text-amber-700 mt-1 block">{analytics.totalLoyaltyCards} Active</span>
            <span className="text-[11px] text-gray-500 font-medium mt-0.5 block">{analytics.completedLoyaltyCards} Claimed 2-Pack Gifts</span>
          </div>
          <div className="p-4 rounded-xl bg-white border border-gray-200 shadow-2xs">
            <span className="text-xs font-bold text-gray-500 uppercase tracking-wider block">Referral Attributions</span>
            <span className="text-2xl font-black text-blue-700 mt-1 block">{analytics.totalReferrals} Codes</span>
            <span className="text-[11px] text-emerald-600 font-medium mt-0.5 block">2-Sided 500 Coin Rewards</span>
          </div>
        </div>
      )}

      {/* TAB 1: THRESHOLD DEALS MANAGER */}
      {activeTab === 'tiers' && (
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-gray-900">Campaign Tiers &amp; Promotional Products</h2>
            <span className="text-xs text-gray-500 bg-gray-100 px-3 py-1 rounded-full font-medium">
              Server-Enforced Eligible Subtotal
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {tiers.map((tier) => (
              <div 
                key={tier.id} 
                className="bg-white rounded-2xl border border-gray-200 shadow-xs flex flex-col overflow-hidden"
              >
                {/* Tier Card Header */}
                <div className="p-5 border-b border-gray-100 bg-gradient-to-r from-stone-50 to-amber-50/30">
                  <div className="flex items-center justify-between">
                    <span className="px-2.5 py-0.5 rounded-full text-[11px] font-extrabold bg-[#8D1B1C] text-white">
                      TIER {tier.tierNumber}
                    </span>
                    <span className="font-serif text-lg font-black text-gray-900">
                      ₹{Math.round(tier.minSubtotalPaise / 100)}+
                    </span>
                  </div>
                  <h3 className="font-bold text-base text-gray-900 mt-2">{tier.name}</h3>
                  <p className="text-xs text-gray-600 mt-1 leading-snug">{tier.benefitsDescription}</p>
                  
                  <div className="flex gap-2 mt-3 text-[10.5px]">
                    {tier.freeShipping && (
                      <span className="bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded font-bold">
                        ✓ Free Delivery
                      </span>
                    )}
                    {tier.coinsRedeemEligible && (
                      <span className="bg-amber-100 text-amber-800 px-2 py-0.5 rounded font-bold">
                        ✓ Coins Redeemable
                      </span>
                    )}
                  </div>
                </div>

                {/* Tier Deal Products List */}
                <div className="p-4 flex-1 space-y-3">
                  <div className="flex items-center justify-between text-xs text-gray-500 font-bold uppercase tracking-wider">
                    <span>Unlocked Deal SKUs ({tier.dealProducts?.length || 0})</span>
                    <button
                      onClick={() => { setSelectedTierId(tier.id); setShowAddDealModal(true); }}
                      className="text-[#8D1B1C] hover:underline flex items-center gap-1 cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" /> Add Deal
                    </button>
                  </div>

                  {tier.dealProducts && tier.dealProducts.length > 0 ? (
                    tier.dealProducts.map((dp) => (
                      <div 
                        key={dp.id}
                        className="p-2.5 rounded-xl border border-gray-100 bg-stone-50 flex items-center justify-between gap-3 shadow-3xs"
                      >
                        <div className="w-10 h-10 rounded-lg bg-white border border-gray-200 p-1 shrink-0 overflow-hidden">
                          <img src={dp.product.image} alt={dp.product.title} className="w-full h-full object-contain" />
                        </div>
                        <div className="flex-1 min-w-0 text-xs">
                          <p className="font-bold text-gray-900 truncate">{dp.product.title}</p>
                          <p className="text-[11px] text-gray-500 mt-0.5">
                            Special: <strong className="text-[#8D1B1C]">₹{Math.round(dp.promotionalPricePaise / 100)}</strong>
                            {' '}(Stock: {dp.campaignStock - dp.claimedCount})
                          </p>
                        </div>
                        <button
                          onClick={() => handleDeleteDeal(dp.id)}
                          className="text-gray-400 hover:text-red-600 p-1.5 rounded-lg transition-colors cursor-pointer"
                          title="Remove deal"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    ))
                  ) : (
                    <div className="py-6 text-center text-xs text-gray-400 border-2 border-dashed border-gray-200 rounded-xl">
                      No deals assigned to this tier yet.
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 2: DIGITAL LOYALTY CARD MANAGER */}
      {activeTab === 'loyalty' && (
        <div className="bg-white rounded-2xl border border-gray-200 p-6 shadow-xs space-y-4">
          <div className="flex items-start justify-between">
            <div>
              <h2 className="text-lg font-bold text-gray-900 flex items-center gap-2">
                <Gift className="w-5 h-5 text-amber-600" />
                Digital Loyalty Stamp Program
              </h2>
              <p className="text-xs text-gray-500 mt-1">
                Rule: 5 Qualifying purchases AND at least ₹1,999 cumulative shopping value unlocks a Free 2-Pack Gift.
              </p>
            </div>
            <span className="px-3 py-1 bg-amber-50 text-amber-800 border border-amber-200 rounded-full text-xs font-bold">
              Active Rule: 5 Stamps + ₹1,999
            </span>
          </div>

          <div className="p-4 bg-gradient-to-r from-amber-50/60 to-orange-50/40 rounded-xl border border-amber-200 text-xs text-stone-800 leading-relaxed">
            <p className="font-bold text-sm text-[#8D1B1C] mb-1">Automated Integrity System:</p>
            <ul className="list-disc pl-5 space-y-1 text-gray-600">
              <li>Each qualifying order completed via Razorpay stamps the digital loyalty card automatically.</li>
              <li>Order cancellations and refunds instantly reverse the qualifying spend and stamp.</li>
              <li>When unlocked, the complimentary 2-Pack Gift Box is automatically tagged for dispatch in the orders dashboard.</li>
            </ul>
          </div>
        </div>
      )}

      {/* TAB 3: REFER & EARN MANAGER */}
      {activeTab === 'referrals' && (
        <div className="bg-white rounded-2xl border border-gray-200 p-6 shadow-xs space-y-4">
          <div className="flex items-start justify-between">
            <div>
              <h2 className="text-lg font-bold text-gray-900 flex items-center gap-2">
                <Share2 className="w-5 h-5 text-blue-600" />
                Two-Sided Refer &amp; Earn Engine
              </h2>
              <p className="text-xs text-gray-500 mt-1">
                Configurable customer rewards: 500 Coins for the referrer and welcome discount for the friend.
              </p>
            </div>
            <span className="px-3 py-1 bg-blue-50 text-blue-800 border border-blue-200 rounded-full text-xs font-bold">
              Fraud Control: Verified Deliveries Only
            </span>
          </div>

          <div className="p-4 bg-gradient-to-r from-blue-50/60 to-indigo-50/40 rounded-xl border border-blue-200 text-xs text-stone-800 leading-relaxed">
            <p className="font-bold text-sm text-[#1A73E8] mb-1">Referral Fraud Protection Matrix:</p>
            <ul className="list-disc pl-5 space-y-1 text-gray-600">
              <li>Self-referrals (same phone, address, or email) are automatically blocked.</li>
              <li>Referral bonuses remain <strong className="text-stone-900">PENDING</strong> and are credited only after the referred order passes delivery.</li>
              <li>Unique shareable URLs and WhatsApp direct links are generated for each customer profile.</li>
            </ul>
          </div>
        </div>
      )}

      {/* MODAL: ADD PROMOTIONAL DEAL TO TIER */}
      {showAddDealModal && (
        <div className="fixed inset-0 z-[9999] bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-6 space-y-4 animate-scaleUp">
            <div className="flex items-center justify-between border-b pb-3">
              <h3 className="font-bold text-base text-gray-900">Add Deal to Tier {tiers.find(t => t.id === selectedTierId)?.tierNumber}</h3>
              <button onClick={() => setShowAddDealModal(false)} className="text-gray-400 hover:text-gray-600">
                ✕
              </button>
            </div>

            <form onSubmit={handleCreateDeal} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">Select Catalog Product</label>
                <select
                  required
                  value={dealForm.productId}
                  onChange={(e) => setDealForm({ ...dealForm, productId: e.target.value })}
                  className="w-full px-3 py-2 bg-white border border-gray-300 rounded-lg text-sm text-gray-900 focus:outline-none focus:border-[#8D1B1C]"
                >
                  <option value="">-- Choose from Prabhukul Catalog --</option>
                  {products.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.title} (Regular: ₹{p.price})
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">Promotional Price (₹)</label>
                  <input
                    type="number"
                    min="1"
                    required
                    value={dealForm.promotionalPrice}
                    onChange={(e) => setDealForm({ ...dealForm, promotionalPrice: e.target.value })}
                    className="w-full px-3 py-2 bg-white border border-gray-300 rounded-lg text-sm text-gray-900 focus:outline-none focus:border-[#8D1B1C]"
                    placeholder="e.g. 1 or 9"
                  />
                  <span className="text-[10px] text-gray-400">e.g. ₹1 or ₹9 special price</span>
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">Campaign Stock</label>
                  <input
                    type="number"
                    min="1"
                    required
                    value={dealForm.campaignStock}
                    onChange={(e) => setDealForm({ ...dealForm, campaignStock: e.target.value })}
                    className="w-full px-3 py-2 bg-white border border-gray-300 rounded-lg text-sm text-gray-900 focus:outline-none focus:border-[#8D1B1C]"
                    placeholder="e.g. 100"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">Max Units Per Customer</label>
                <input
                  type="number"
                  min="1"
                  max="5"
                  value={dealForm.maxPerCustomer}
                  onChange={(e) => setDealForm({ ...dealForm, maxPerCustomer: e.target.value })}
                  className="w-full px-3 py-2 bg-white border border-gray-300 rounded-lg text-sm text-gray-900 focus:outline-none focus:border-[#8D1B1C]"
                />
              </div>

              <div className="pt-2 flex gap-3">
                <button
                  type="button"
                  onClick={() => setShowAddDealModal(false)}
                  className="w-1/2 py-2.5 rounded-xl border border-gray-300 text-gray-700 text-xs font-bold hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="w-1/2 py-2.5 rounded-xl bg-[#8D1B1C] text-white text-xs font-bold hover:bg-[#6c1415] shadow-xs cursor-pointer"
                >
                  Save Deal
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
