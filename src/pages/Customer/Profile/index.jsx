import React, { useState, useEffect } from 'react';
import { 
  Sparkles, Gift, Award, Clock, ArrowRight, CheckCircle2, 
  ShoppingBag, LogOut, Coins, RotateCw 
} from 'lucide-react';
import { getCurrentCustomer, customerLogout, claimSpinReward, trackCustomerHeartbeat } from '../../../services/customerAuth';
import { Link, useNavigate } from 'react-router-dom';
import SEO from '../../../components/common/SEO';

const SPIN_SLICES = [
  { 
    id: 1, 
    value: "50", 
    label: "COINS", 
    text: "50 Gold Coins", 
    coins: 50, 
    color: "#8D1B1C", 
    textCol: "#FFFFFF", 
    badgeCol: "#FDE047" 
  },
  { 
    id: 2, 
    value: "100", 
    label: "COINS", 
    text: "100 Gold Coins", 
    coins: 100, 
    color: "#C8922A", 
    textCol: "#2D0B0C", 
    badgeCol: "#3E0F12" 
  },
  { 
    id: 3, 
    value: "SAMPLE", 
    label: "PACK", 
    text: "Free Hing Sample Pack", 
    coins: 150, 
    color: "#163728", 
    textCol: "#FFFFFF", 
    badgeCol: "#6EE7B7" 
  },
  { 
    id: 4, 
    value: "200", 
    label: "COINS", 
    text: "200 Gold Coins", 
    coins: 200, 
    color: "#FAF6F0", 
    textCol: "#8D1B1C", 
    badgeCol: "#C8922A" 
  },
  { 
    id: 5, 
    value: "500", 
    label: "JACKPOT", 
    text: "500 Gold Coins (Jackpot)", 
    coins: 500, 
    color: "#731113", 
    textCol: "#FDE047", 
    badgeCol: "#FFFFFF" 
  },
  { 
    id: 6, 
    value: "75", 
    label: "COINS", 
    text: "75 Gold Coins", 
    coins: 75, 
    color: "#2D0B0C", 
    textCol: "#FDE047", 
    badgeCol: "#E8DDD0" 
  },
];

export default function CustomerProfile() {
  const navigate = useNavigate();
  const [customer, setCustomer] = useState(null);
  const [spinning, setSpinning] = useState(false);
  const [spinDegree, setSpinDegree] = useState(0);
  const [wonPrize, setWonPrize] = useState(null);

  useEffect(() => {
    const cust = getCurrentCustomer();
    if (!cust) {
      navigate('/customer/login');
      return;
    }
    setCustomer(cust);

    // Heartbeat tracking every 60s
    const heartbeat = setInterval(() => {
      trackCustomerHeartbeat(1);
      setCustomer(getCurrentCustomer());
    }, 60000);

    return () => clearInterval(heartbeat);
  }, [navigate]);

  const handleLogout = () => {
    customerLogout();
    navigate('/customer/login');
  };

  const handleSpin = async () => {
    if (spinning || customer?.hasSpunToday) return;

    setSpinning(true);
    setWonPrize(null);

    // Pick random slice index (0 to 5)
    const randomIndex = Math.floor(Math.random() * SPIN_SLICES.length);
    const chosenSlice = SPIN_SLICES[randomIndex];

    // Compute angle to align chosenSlice with top pointer (12 o'clock / 0 deg)
    const sliceAngle = 360 / SPIN_SLICES.length;
    const midAngle = (randomIndex * sliceAngle) + (sliceAngle / 2);
    const extraRounds = 5 * 360; // 5 full rotations (1800 deg)
    const targetDegree = extraRounds + (360 - midAngle);

    setSpinDegree(targetDegree);

    setTimeout(async () => {
      setSpinning(false);
      setWonPrize(chosenSlice);
      await claimSpinReward(chosenSlice.coins, chosenSlice.text);
      setCustomer(getCurrentCustomer());
    }, 4500);
  };

  if (!customer) return null;

  return (
    <>
      <SEO 
        title="My Prabhukul Rewards Wallet & Profile"
        description="View your Prabhukul Gold Coins wallet, spin & win rewards, purchased items and membership tier."
      />
      <div className="min-h-screen bg-[#F8F3EA] py-10 px-4 sm:px-6 lg:px-8">
        <div className="max-w-5xl mx-auto space-y-8">
          
          {/* Top Profile Card */}
          <div className="bg-white rounded-3xl p-6 sm:p-8 border border-[#E8DDD0] shadow-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-[#8D1B1C] to-[#520E0F] text-white flex items-center justify-center font-serif text-2xl font-bold shadow-md border border-[#E6B747]/40">
                {customer.name?.charAt(0).toUpperCase() || 'P'}
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h1 className="font-serif text-2xl font-bold text-[#2D0B0C]">{customer.name}</h1>
                  <span className="bg-[#E6B747]/20 text-[#8D1B1C] font-bold text-[10px] uppercase px-2.5 py-0.5 rounded-full border border-[#E6B747]/40 flex items-center gap-1">
                    <Sparkles className="w-3 h-3 text-[#C8922A]" /> Gold Member
                  </span>
                </div>
                <p className="text-xs text-gray-500 mt-0.5">{customer.phone} • {customer.email || 'No email provided'}</p>
                <div className="flex items-center gap-3 text-[11px] text-gray-500 mt-2">
                  <span className="flex items-center gap-1">
                    <Clock className="w-3 h-3 text-[#C8922A]" /> Time on Prabhukul: <strong className="text-gray-800">{customer.sessionMinutes || 1} mins</strong>
                  </span>
                  <span>•</span>
                  <span>Customer ID: <code className="font-mono text-gray-700">{customer.customerId}</code></span>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2 self-stretch sm:self-auto">
              <Link 
                to="/shop"
                className="flex-1 sm:flex-none px-5 py-2.5 bg-[#163728] text-white text-xs font-bold uppercase tracking-wider rounded-xl hover:bg-[#0D251B] transition-colors flex items-center justify-center gap-1.5 shadow-sm"
              >
                <ShoppingBag className="w-3.5 h-3.5" /> Shop Now
              </Link>
              <button
                onClick={handleLogout}
                className="px-4 py-2.5 border border-gray-300 text-gray-600 hover:text-rose-600 hover:border-rose-200 text-xs font-bold rounded-xl transition-colors flex items-center gap-1"
                title="Sign Out"
              >
                <LogOut className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* Wallet & Rewards Statistics Grid */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {/* 1. Gold Coins Wallet */}
            <div className="bg-gradient-to-br from-[#2D0B0C] via-[#3E0F12] to-[#1A0607] rounded-3xl p-6 text-white shadow-xl border border-[#E6B747]/30 relative overflow-hidden">
              <div className="absolute -right-8 -bottom-8 w-32 h-32 bg-[#E6B747]/10 rounded-full blur-xl pointer-events-none" />
              <div className="flex items-center justify-between mb-4">
                <span className="text-[10px] font-bold uppercase tracking-widest text-[#E6B747] flex items-center gap-1">
                  <Coins className="w-3.5 h-3.5" /> Prabhukul Wallet
                </span>
                <span className="bg-[#E6B747]/20 text-[#E6B747] text-[10px] font-bold px-2 py-0.5 rounded-full border border-[#E6B747]/30">
                  Active
                </span>
              </div>
              <div className="flex items-baseline gap-2">
                <span className="font-serif text-4xl font-extrabold text-[#E6B747]">
                  {(customer.goldCoins || 0).toLocaleString()}
                </span>
                <span className="text-xs uppercase tracking-wider text-gray-300">Gold Coins</span>
              </div>
              <div className="mt-3 pt-3 border-t border-white/10 text-xs text-gray-300 flex items-center justify-between">
                <span>Cashback Value:</span>
                <strong className="text-[#E6B747] font-serif text-sm">₹{Math.floor((customer.goldCoins || 0) / 10)} Off</strong>
              </div>
              <p className="text-[10px] text-gray-400 mt-2 leading-relaxed">
                *2,000 Coins = ₹200 instant discount on minimum purchase of ₹999 at checkout.
              </p>
            </div>

            {/* 2. Lifetime Purchases & Spend */}
            <div className="bg-white rounded-3xl p-6 border border-[#E8DDD0] shadow-sm flex flex-col justify-between">
              <div>
                <span className="text-[10px] font-bold uppercase tracking-widest text-[#5C534E] block mb-2">
                  Total Orders Placed
                </span>
                <span className="font-serif text-3xl font-extrabold text-[#2D0B0C]">
                  {customer.ordersCount || 0}
                </span>
                <p className="text-xs text-gray-500 mt-1">
                  Lifetime Value: <strong className="text-[#163728]">₹{(customer.lifetimeSpent || 0).toLocaleString()}</strong>
                </p>
              </div>

              <div className="mt-4 pt-3 border-t border-gray-100">
                <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-700 bg-emerald-50 px-2 py-1 rounded-md block text-center">
                  Earn 1 Coin on Every ₹1 Spent
                </span>
              </div>
            </div>

            {/* 3. Items Purchased Tracker */}
            <div className="bg-white rounded-3xl p-6 border border-[#E8DDD0] shadow-sm flex flex-col justify-between">
              <div>
                <span className="text-[10px] font-bold uppercase tracking-widest text-[#5C534E] block mb-2">
                  Products You Love & Buy
                </span>
                {customer.purchasedItems && customer.purchasedItems.length > 0 ? (
                  <div className="flex flex-wrap gap-1.5 max-h-24 overflow-y-auto">
                    {customer.purchasedItems.map((item, idx) => (
                      <span key={idx} className="bg-[#FAF6F0] text-[#2D0B0C] border border-[#E8DDD0] text-[10px] font-semibold px-2 py-0.5 rounded-md">
                        {item}
                      </span>
                    ))}
                  </div>
                ) : (
                  <p className="text-xs text-gray-400 italic">No past purchases yet. First order unlocks double coin reward!</p>
                )}
              </div>

              <div className="mt-4 pt-3 border-t border-gray-100">
                <Link to="/best-sellers" className="text-xs font-bold text-[#8D1B1C] hover:underline flex items-center justify-between">
                  Explore Best Sellers <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
          </div>

          {/* Interactive Spin & Win Section */}
          <div className="bg-white rounded-3xl p-6 sm:p-8 border border-[#E8DDD0] shadow-sm">
            <div className="flex flex-col md:flex-row items-center justify-between gap-8">
              
              {/* Spin Details */}
              <div className="max-w-md space-y-3 text-center md:text-left">
                <div className="inline-flex items-center gap-1.5 bg-[#E6B747]/20 text-[#8D1B1C] px-3 py-1 rounded-full text-[11px] font-bold uppercase tracking-wider border border-[#E6B747]/40">
                  <Gift className="w-3.5 h-3.5 text-[#C8922A]" /> Daily Luck Wheel
                </div>
                <h2 className="font-serif text-2xl sm:text-3xl font-bold text-[#2D0B0C]">
                  Prabhukul Spin & Win
                </h2>
                <p className="text-xs sm:text-sm text-[#5C534E] leading-relaxed">
                  Spin the wheel once daily to win up to <strong className="text-[#8D1B1C]">500 Extra Gold Coins</strong>, sample packs or instant shopping coupons added straight to your wallet.
                </p>

                {wonPrize && (
                  <div className="p-4 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-2xl text-xs font-bold flex items-center gap-2">
                    <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                    <span>Congratulations! You won {wonPrize.text} (+{wonPrize.coins} Coins credited)!</span>
                  </div>
                )}

                {customer?.hasSpunToday && !wonPrize && (
                  <div className="p-3 bg-amber-50 border border-amber-200 text-amber-800 rounded-xl text-xs font-semibold">
                    You have already spun the wheel for today! Come back tomorrow for another chance.
                  </div>
                )}

                <button
                  onClick={handleSpin}
                  disabled={spinning || customer?.hasSpunToday}
                  className="px-8 py-3.5 bg-gradient-to-r from-[#8D1B1C] to-[#6E1415] hover:from-[#6E1415] hover:to-[#520E0F] text-white rounded-xl text-xs font-bold uppercase tracking-widest shadow-lg hover:shadow-xl transition-all duration-200 disabled:opacity-50 flex items-center gap-2 mx-auto md:mx-0"
                >
                  <RotateCw className={`w-4 h-4 ${spinning ? 'animate-spin' : ''}`} />
                  {spinning ? 'Spinning Wheel...' : (customer?.hasSpunToday ? 'Come Back Tomorrow' : 'Spin the Wheel Now')}
                </button>
              </div>

              {/* The Wheel Visual */}
              <div className="relative w-64 h-64 sm:w-80 sm:h-80 flex items-center justify-center shrink-0">
                {/* Pointer Arrow at Top (12 o'clock) */}
                <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 z-30 flex flex-col items-center pointer-events-none drop-shadow-lg">
                  <div className="w-5 h-5 bg-[#8D1B1C] border-2 border-[#E6B747] rounded-full flex items-center justify-center shadow-md">
                    <div className="w-1.5 h-1.5 bg-[#E6B747] rounded-full" />
                  </div>
                  <div className="w-0 h-0 border-x-[8px] border-x-transparent border-t-[16px] border-t-[#8D1B1C] -mt-1" />
                </div>

                {/* Rotating Wheel Circle */}
                <div 
                  className="w-full h-full rounded-full border-4 border-[#E6B747] shadow-2xl overflow-hidden relative bg-[#2D0B0C]"
                  style={{
                    transform: `rotate(${spinDegree}deg)`,
                    transition: spinning ? 'transform 4.5s cubic-bezier(0.17, 0.67, 0.12, 0.99)' : 'none'
                  }}
                >
                  {/* Wheel Slices generated dynamically with 12 o'clock coordinates */}
                  <svg viewBox="0 0 100 100" className="w-full h-full select-none">
                    <circle cx="50" cy="50" r="50" fill="#2D0B0C" />
                    {SPIN_SLICES.map((slice, i) => {
                      const angle = 360 / SPIN_SLICES.length;
                      const startAngle = i * angle;
                      const endAngle = (i + 1) * angle;
                      const midAngle = startAngle + angle / 2;

                      // 12 o'clock clockwise radians:
                      const radStart = (Math.PI * startAngle) / 180;
                      const radEnd = (Math.PI * endAngle) / 180;

                      const x1 = 50 + 50 * Math.sin(radStart);
                      const y1 = 50 - 50 * Math.cos(radStart);
                      const x2 = 50 + 50 * Math.sin(radEnd);
                      const y2 = 50 - 50 * Math.cos(radEnd);

                      const pathData = `M 50 50 L ${x1} ${y1} A 50 50 0 0 1 ${x2} ${y2} Z`;

                      return (
                        <g key={slice.id}>
                          {/* Segment Path */}
                          <path d={pathData} fill={slice.color} />
                          
                          {/* Gold Divider Line */}
                          <line x1="50" y1="50" x2={x1} y2={y1} stroke="#E6B747" strokeWidth="0.5" opacity="0.7" />

                          {/* Upright Slice Content rotated to centerline */}
                          <g transform={`rotate(${midAngle}, 50, 50)`}>
                            {/* Primary Value */}
                            <text
                              x="50"
                              y="16.5"
                              textAnchor="middle"
                              fontSize="4.8"
                              fontWeight="900"
                              fontFamily="sans-serif"
                              fill={slice.textCol}
                              style={{ textShadow: '0 1px 2px rgba(0,0,0,0.4)' }}
                            >
                              {slice.value}
                            </text>

                            {/* Secondary Label */}
                            <text
                              x="50"
                              y="22.5"
                              textAnchor="middle"
                              fontSize="2.7"
                              fontWeight="800"
                              fontFamily="sans-serif"
                              letterSpacing="0.08em"
                              fill={slice.badgeCol}
                              style={{ textShadow: '0 1px 2px rgba(0,0,0,0.3)' }}
                            >
                              {slice.label}
                            </text>

                            {/* Decorative Pip */}
                            <circle cx="50" cy="27" r="0.75" fill={slice.badgeCol} opacity="0.9" />
                          </g>
                        </g>
                      );
                    })}
                  </svg>
                </div>

                {/* Center Hub */}
                <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-10">
                  <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-full bg-gradient-to-br from-[#8D1B1C] via-[#520E0F] to-[#2D0B0C] border-4 border-[#E6B747] shadow-xl flex flex-col items-center justify-center text-center">
                    <Sparkles className="w-3.5 h-3.5 text-[#E6B747] animate-pulse" />
                    <span className="text-[9px] font-black tracking-widest text-[#E6B747] uppercase leading-none mt-0.5">SPIN</span>
                  </div>
                </div>
              </div>

            </div>
          </div>

          {/* Wallet Transactions History Table */}
          <div className="bg-white rounded-3xl p-6 sm:p-8 border border-[#E8DDD0] shadow-sm">
            <h3 className="font-serif text-lg font-bold text-[#2D0B0C] mb-4">
              Gold Coins Ledger & Rewards Activity
            </h3>
            
            {customer.coinHistory && customer.coinHistory.length > 0 ? (
              <div className="divide-y divide-gray-100">
                {customer.coinHistory.map((txn, idx) => (
                  <div key={idx} className="py-3 flex items-center justify-between text-xs">
                    <div>
                      <p className="font-bold text-gray-800">{txn.title}</p>
                      <p className="text-[10px] text-gray-400 mt-0.5">{new Date(txn.date).toLocaleString()}</p>
                    </div>
                    <span className={`font-bold font-serif text-sm ${
                      txn.type === 'CREDIT' ? 'text-emerald-700' : 'text-rose-600'
                    }`}>
                      {txn.type === 'CREDIT' ? '+' : '-'}{txn.amount} Coins
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-xs text-gray-400 italic">No transactions recorded yet.</p>
            )}
          </div>

        </div>
      </div>
    </>
  );
}
