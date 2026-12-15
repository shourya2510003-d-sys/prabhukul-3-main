import React, { useState, useEffect, useRef } from 'react';
import { 
  Sparkles, Gift, Clock, ArrowRight, CheckCircle2, 
  ShoppingBag, LogOut, Coins, RotateCw, ShieldCheck, ChevronRight,
  TrendingUp, Award, Zap, X, Camera, Loader2, Bell, BellRing, FileText
} from 'lucide-react';
import { db } from '../../../services/firebase';
import { collection, getDocs } from 'firebase/firestore';
import InvoiceModal from '../../../components/common/InvoiceModal';
import confetti from 'canvas-confetti';
import { getCurrentCustomer, customerLogout, claimSpinReward, trackCustomerHeartbeat, updateCustomerProfile } from '../../../services/customerAuth';
import { compressAndOptimizeImage } from '../../../utils/mediaOptimizer';
import { 
  requestNotificationPermission, 
  hasNotificationPermission, 
  scheduleSpinAvailableReminder,
  checkAndSendSpinReminder 
} from '../../../services/notificationService';
import { Link, useNavigate } from 'react-router-dom';
import SEO from '../../../components/common/SEO';

const SPIN_SLICES = [
  { 
    id: 1, 
    value: "50", 
    label: "COINS", 
    text: "50 Gold Coins", 
    coins: 50, 
    color: "#FFFFFF", // Crisp White
    textCol: "#2D0B0C", 
    badgeCol: "#C8922A",
    icon: "🪙"
  },
  { 
    id: 2, 
    value: "100", 
    label: "COINS", 
    text: "100 Gold Coins", 
    coins: 100, 
    color: "#FDF5E6", // Warm Cream Gold
    textCol: "#8D1B1C", 
    badgeCol: "#8D1B1C",
    icon: "🪙"
  },
  { 
    id: 3, 
    value: "SAMPLE", 
    label: "PACK", 
    text: "Free Hing Sample Pack", 
    coins: 150, 
    color: "#FFFFFF", 
    textCol: "#163728", 
    badgeCol: "#163728",
    icon: "🎁"
  },
  { 
    id: 4, 
    value: "200", 
    label: "COINS", 
    text: "200 Gold Coins", 
    coins: 200, 
    color: "#FDF5E6", 
    textCol: "#2D0B0C", 
    badgeCol: "#C8922A",
    icon: "⭐"
  },
  { 
    id: 5, 
    value: "500", 
    label: "JACKPOT", 
    text: "500 Gold Coins (Jackpot)", 
    coins: 500, 
    color: "#FFF0D4", // Rich Champagne Gold Accent
    textCol: "#8D1B1C", 
    badgeCol: "#8D1B1C",
    icon: "👑"
  },
  { 
    id: 6, 
    value: "75", 
    label: "COINS", 
    text: "75 Gold Coins", 
    coins: 75, 
    color: "#FDF5E6", 
    textCol: "#2D0B0C", 
    badgeCol: "#C8922A",
    icon: "✨"
  },
];

export default function CustomerProfile() {
  const navigate = useNavigate();
  const [customer, setCustomer] = useState(null);
  const [orderHistory, setOrderHistory] = useState([]);
  const [selectedInvoiceOrder, setSelectedInvoiceOrder] = useState(null);
  const [spinning, setSpinning] = useState(false);
  const [spinDegree, setSpinDegree] = useState(0);
  const [wonPrize, setWonPrize] = useState(null);
  const [uploadingAvatar, setUploadingAvatar] = useState(false);
  const [timeLeft, setTimeLeft] = useState('');
  const [isLocked24Hr, setIsLocked24Hr] = useState(false);
  const [notifGranted, setNotifGranted] = useState(false);
  const fileInputRef = useRef(null);

  // Compute 24-hour lock status and countdown
  useEffect(() => {
    checkAndSendSpinReminder();
    setNotifGranted(hasNotificationPermission());

    const updateTimer = () => {
      const cust = getCurrentCustomer();
      if (!cust) return;

      if (cust.nextSpinAvailableAt) {
        const diff = new Date(cust.nextSpinAvailableAt).getTime() - Date.now();
        if (diff > 0) {
          setIsLocked24Hr(true);
          const hrs = Math.floor(diff / (1000 * 60 * 60));
          const mins = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
          const secs = Math.floor((diff % (1000 * 60)) / 1000);
          setTimeLeft(`${hrs.toString().padStart(2, '0')}:${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`);
          return;
        }
      }
      setIsLocked24Hr(false);
      setTimeLeft('');
    };

    updateTimer();
    const interval = setInterval(updateTimer, 1000);
    return () => clearInterval(interval);
  }, [customer?.lastSpunAt, customer?.nextSpinAvailableAt]);

  useEffect(() => {
    const cust = getCurrentCustomer();
    if (!cust) {
      navigate('/customer/login');
      return;
    }
    setCustomer(cust);

    // Fetch live order history for this customer
    (async () => {
      try {
        const snap = await getDocs(collection(db, 'orders'));
        const allOrders = snap.docs.map(d => ({ id: d.id, ...d.data() }));
        const normPhone = (p) => String(p || '').replace(/\D/g, '').slice(-10);
        const cPhone = normPhone(cust.phone);
        const cEmail = String(cust.email || '').trim().toLowerCase();

        const matched = allOrders.filter(o => {
          const oPhone = normPhone(o.customer?.phone || o.phone);
          const oEmail = String(o.customer?.email || o.email || '').trim().toLowerCase();
          return (cPhone && oPhone && cPhone === oPhone) || (cEmail && oEmail && cEmail === oEmail);
        });

        matched.sort((a, b) => (b.createdAt?.seconds || 0) - (a.createdAt?.seconds || 0));
        setOrderHistory(matched);
      } catch (err) {
        console.warn('Failed to fetch customer order history:', err);
      }
    })();

    // Heartbeat tracking every 60s
    const heartbeat = setInterval(() => {
      trackCustomerHeartbeat(1);
      setCustomer(getCurrentCustomer());
    }, 60000);

    return () => clearInterval(heartbeat);
  }, [navigate]);

  const handleAvatarChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadingAvatar(true);
    try {
      let finalDataUrl = '';
      try {
        const optimized = await compressAndOptimizeImage(file, {
          maxWidth: 600,
          maxHeight: 600,
          quality: 0.85,
          targetType: 'image/webp'
        });
        if (optimized?.dataUrl) {
          finalDataUrl = optimized.dataUrl;
        }
      } catch (optErr) {
        console.warn('Optimizer error, fallback to FileReader:', optErr);
      }

      if (!finalDataUrl) {
        finalDataUrl = await new Promise((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = () => resolve(reader.result);
          reader.onerror = reject;
          reader.readAsDataURL(file);
        });
      }

      const updated = await updateCustomerProfile({ avatarUrl: finalDataUrl });
      if (updated) {
        setCustomer({ ...updated });
      }
    } catch (err) {
      console.error('Failed to upload DP:', err);
      alert('Could not update profile photo. Please try a smaller image.');
    } finally {
      setUploadingAvatar(false);
    }
  };

  const handleLogout = () => {
    customerLogout();
    navigate('/customer/login');
  };

  const [showBlastModal, setShowBlastModal] = useState(false);

  const triggerCelebrationBlast = () => {
    // Multi-stage celebratory confetti explosion
    const count = 200;
    const defaults = {
      origin: { y: 0.65 },
      colors: ['#FFD814', '#C8922A', '#8D1B1C', '#007600', '#F5D99F', '#FFFFFF']
    };

    function fire(particleRatio, opts) {
      confetti({
        ...defaults,
        ...opts,
        particleCount: Math.floor(count * particleRatio)
      });
    }

    fire(0.25, {
      spread: 26,
      startVelocity: 55,
    });
    fire(0.2, {
      spread: 60,
    });
    fire(0.35, {
      spread: 100,
      decay: 0.91,
      scalar: 0.8
    });
    fire(0.1, {
      spread: 120,
      startVelocity: 25,
      decay: 0.92,
      scalar: 1.2
    });
    fire(0.1, {
      spread: 120,
      startVelocity: 45,
    });
  };

  const handleSpin = async () => {
    if (spinning || isLocked24Hr) return;

    setSpinning(true);
    setWonPrize(null);
    setShowBlastModal(false);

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
      setShowBlastModal(true);
      triggerCelebrationBlast();
      await claimSpinReward(chosenSlice.coins, chosenSlice.text);
      const updated = getCurrentCustomer();
      setCustomer(updated);
      
      // Auto-schedule phone notification for 24 hours later
      if (updated?.nextSpinAvailableAt) {
        scheduleSpinAvailableReminder(updated.nextSpinAvailableAt);
      }
    }, 4500);
  };

  const handleEnableNotification = async () => {
    const res = await requestNotificationPermission();
    if (res === 'granted') {
      setNotifGranted(true);
      const cust = getCurrentCustomer();
      if (cust?.nextSpinAvailableAt) {
        scheduleSpinAvailableReminder(cust.nextSpinAvailableAt);
      }
      alert('✅ Phone Notifications Enabled! Aapko spin active hote hi mobile screen par reminder mil jayega.');
    } else {
      alert('Notification permission not granted. Please allow notifications in your browser settings.');
    }
  };

  if (!customer) return null;

  return (
    <>
      <SEO 
        title="My Prabhukul Rewards Wallet & Profile"
        description="View your Prabhukul Gold Coins wallet, spin & win rewards, purchased items and membership tier."
      />
      <div className="min-h-screen bg-[#F0F2F2] py-6 sm:py-10 px-4 sm:px-6 lg:px-8 font-sans">
        <div className="max-w-5xl mx-auto space-y-6">
          
          {/* Top Profile Card - Clean, Bright, Premium */}
          <div className="bg-white rounded-2xl p-5 sm:p-7 border border-[#D5D9D9] shadow-2xs">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-5">
              <div className="flex items-center gap-4">
                {/* User Avatar / DP with Upload Trigger */}
                <div className="relative group shrink-0">
                  <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl bg-[#FFF8EB] border-2 border-[#F5D99F] text-[#8D1B1C] flex items-center justify-center font-serif text-2xl font-bold shadow-2xs overflow-hidden relative">
                    {customer.avatar ? (
                      <img 
                        src={customer.avatar} 
                        alt={customer.name} 
                        className="w-full h-full object-cover" 
                      />
                    ) : (
                      <span>{customer.name?.charAt(0).toUpperCase() || 'P'}</span>
                    )}

                    {uploadingAvatar && (
                      <div className="absolute inset-0 bg-black/50 backdrop-blur-2xs flex items-center justify-center text-white">
                        <Loader2 className="w-5 h-5 animate-spin" />
                      </div>
                    )}
                  </div>

                  {/* Camera Upload Badge */}
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    disabled={uploadingAvatar}
                    className="absolute -bottom-1 -right-1 w-7 h-7 rounded-full bg-[#8D1B1C] text-white border-2 border-white shadow-md flex items-center justify-center hover:bg-[#6c1415] hover:scale-110 active:scale-95 transition-all cursor-pointer"
                    title="Change Profile Photo"
                  >
                    <Camera className="w-3.5 h-3.5" />
                  </button>

                  <input 
                    type="file" 
                    ref={fileInputRef} 
                    onChange={handleAvatarChange} 
                    accept="image/*" 
                    className="hidden" 
                  />
                </div>
                <div>
                  <div className="flex items-center gap-2.5 flex-wrap">
                    <h1 className="text-xl sm:text-2xl font-bold text-[#0F1111]">{customer.name}</h1>
                    <span className="bg-[#FFF8EB] text-[#8D1B1C] font-bold text-[11px] px-2.5 py-0.5 rounded-full border border-[#F5D99F] flex items-center gap-1 shadow-2xs">
                      <Sparkles className="w-3 h-3 text-[#C8922A] fill-[#C8922A]" /> Gold Member
                    </span>
                  </div>
                  <p className="text-xs text-[#565959] mt-1">
                    {customer.phone} {customer.email ? `• ${customer.email}` : ''}
                  </p>
                  <div className="flex items-center gap-3 text-[11px] text-[#565959] mt-2 flex-wrap">
                    <span className="flex items-center gap-1">
                      <Clock className="w-3 h-3 text-[#007185]" /> Time on Prabhukul: <strong className="text-[#0F1111]">{customer.sessionMinutes || 1} mins</strong>
                    </span>
                    <span>•</span>
                    <span>ID: <code className="font-mono text-[#0F1111] bg-[#F0F2F2] px-1.5 py-0.5 rounded text-[10.5px]">{customer.customerId}</code></span>
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center gap-2.5 w-full sm:w-auto">
                <Link 
                  to="/shop"
                  className="flex-1 sm:flex-none px-5 py-2.5 bg-[#FFD814] hover:bg-[#F7CA00] text-[#0F1111] border border-[#FCD200] text-xs font-bold rounded-full transition-all flex items-center justify-center gap-1.5 shadow-2xs cursor-pointer"
                >
                  <ShoppingBag className="w-3.5 h-3.5" /> Shop Spices
                </Link>
                <button
                  onClick={handleLogout}
                  className="px-3.5 py-2.5 border border-[#D5D9D9] bg-white hover:bg-[#F7F7F7] text-[#565959] hover:text-[#B12704] text-xs font-semibold rounded-full transition-colors flex items-center gap-1 cursor-pointer"
                  title="Sign Out"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Sign Out</span>
                </button>
              </div>
            </div>
          </div>

          {/* Wallet & Rewards Statistics Grid - Light & Royal Theme */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            
            {/* 1. Gold Coins Wallet - Light Gold Card */}
            <div className="bg-gradient-to-br from-[#FFFDF9] via-[#FFF8EC] to-[#FBF1DE] rounded-2xl p-5 sm:p-6 border border-[#ECCF87] shadow-2xs relative overflow-hidden flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between mb-3">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-[#8D1B1C] flex items-center gap-1.5">
                    <Coins className="w-4 h-4 text-amber-500 fill-amber-400" /> Prabhukul Wallet
                  </span>
                  <span className="bg-emerald-100/80 text-emerald-800 text-[10px] font-bold px-2 py-0.5 rounded-full border border-emerald-300">
                    Active
                  </span>
                </div>
                
                <div className="flex items-baseline gap-2 mt-1">
                  <span className="text-3xl sm:text-4xl font-extrabold text-[#0F1111] tracking-tight">
                    {(customer.goldCoins || 0).toLocaleString()}
                  </span>
                  <span className="text-xs font-bold uppercase tracking-wider text-[#C8922A]">Gold Coins</span>
                </div>

                <div className="mt-3 pt-3 border-t border-[#ECCF87]/60 text-xs text-[#565959] flex items-center justify-between">
                  <span>Cashback Value:</span>
                  <strong className="text-[#007600] font-bold text-sm">₹{Math.floor((customer.goldCoins || 0) / 10)} Off</strong>
                </div>
              </div>

              <div className="mt-4 pt-2 text-[10.5px] text-[#565959] leading-relaxed bg-white/70 p-2.5 rounded-lg border border-[#ECCF87]/50">
                🪙 <strong>2,000 Coins = ₹200 instant discount</strong> on orders above ₹999 at checkout.
              </div>
            </div>

            {/* 2. Lifetime Purchases & Spend */}
            <div className="bg-white rounded-2xl p-5 sm:p-6 border border-[#D5D9D9] shadow-2xs flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-[#565959]">
                    Total Orders Placed
                  </span>
                  <TrendingUp className="w-4 h-4 text-[#007185]" />
                </div>
                <div className="text-3xl font-extrabold text-[#0F1111]">
                  {customer.ordersCount || 0}
                </div>
                <p className="text-xs text-[#565959] mt-1.5">
                  Lifetime Spent: <strong className="text-[#0F1111]">₹{(customer.lifetimeSpent || 0).toLocaleString()}</strong>
                </p>
              </div>

              <div className="mt-4 pt-3 border-t border-[#E7E7E7]">
                <div className="text-[11px] font-semibold text-[#007600] bg-emerald-50 px-2.5 py-1.5 rounded-lg border border-emerald-200 flex items-center justify-center gap-1.5">
                  <Zap className="w-3.5 h-3.5 fill-emerald-600" /> Earn 1 Coin on every ₹1 spent
                </div>
              </div>
            </div>

            {/* 3. Digital Loyalty Stamp Card (5 Purchases + ₹1,999 Spend) */}
            <div className="bg-gradient-to-br from-[#FAF6F0] to-[#F5ECE1] rounded-2xl p-5 sm:p-6 border border-[#ECCF87] shadow-2xs flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-[#8D1B1C] flex items-center gap-1.5">
                    <Award className="w-4 h-4 text-[#8D1B1C]" /> Digital Loyalty Card
                  </span>
                  <span className="bg-amber-100 text-amber-800 text-[10px] font-extrabold px-2 py-0.5 rounded-full border border-amber-300">
                    5 Stamps + ₹1,999
                  </span>
                </div>
                
                <h4 className="font-bold text-sm text-[#2D0B0C] mt-1">
                  Complimentary 2-Pack Gift Box
                </h4>
                <p className="text-[11px] text-[#565959] mt-0.5">
                  Complete 5 qualifying purchases &amp; ₹1,999 spend to claim your heritage gift.
                </p>

                {/* 5-Stamp Visual Progress */}
                <div className="flex items-center justify-between gap-1.5 mt-3 pt-2 border-t border-[#ECCF87]/60">
                  {[1, 2, 3, 4, 5].map((stampNum) => {
                    const isEarned = (customer.ordersCount || 0) >= stampNum;
                    return (
                      <div 
                        key={stampNum}
                        className={`flex-1 h-9 rounded-lg border flex flex-col items-center justify-center transition-all ${
                          isEarned 
                            ? 'bg-[#8D1B1C] border-[#8D1B1C] text-white shadow-3xs' 
                            : 'bg-white/80 border-dashed border-[#C8922A]/60 text-gray-400'
                        }`}
                      >
                        <span className="text-[10px] font-black">{isEarned ? '✓' : stampNum}</span>
                        <span className="text-[8px] uppercase tracking-tighter">{isEarned ? 'STAMP' : 'ORDER'}</span>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="mt-4 pt-2 flex items-center justify-between text-[11px] text-[#565959]">
                <span>Progress: <strong className="text-[#8D1B1C]">{Math.min(5, customer.ordersCount || 0)} / 5 Stamps</strong></span>
                <span>Spend: <strong className="text-[#8D1B1C]">₹{customer.lifetimeSpent || 0} / ₹1,999</strong></span>
              </div>
            </div>

          </div>

          {/* Refer & Earn Shareable Card */}
          <div className="bg-gradient-to-r from-blue-50/70 via-indigo-50/40 to-white rounded-2xl p-5 sm:p-6 border border-blue-200/80 shadow-2xs flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="space-y-1 text-center sm:text-left">
              <span className="inline-flex items-center gap-1.5 text-blue-800 text-[11px] font-bold uppercase tracking-wider bg-blue-100/80 px-2.5 py-0.5 rounded-full border border-blue-200">
                <Sparkles className="w-3.5 h-3.5 text-blue-600" /> Refer &amp; Earn +500 Gold Coins
              </span>
              <h3 className="text-lg font-bold text-gray-900">Invite Friends to Taste Pure Hathras Hing</h3>
              <p className="text-xs text-gray-600 max-w-lg">
                Share your unique invite link. When your friend completes their first order, you both get rewarded with 500 bonus coins!
              </p>
            </div>

            <div className="flex items-center gap-2 w-full sm:w-auto">
              <a
                href={`https://api.whatsapp.com/send?text=${encodeURIComponent(`Try pure authentic Hathras Hing from Prabhukul! Use my link to get a special discount on your first order: https://prabhukul.com?ref=PK-${(customer.name || 'FRIEND').toUpperCase().slice(0, 4)}`)}`}
                target="_blank"
                rel="noreferrer"
                className="w-full sm:w-auto px-5 py-2.5 rounded-xl bg-[#25D366] hover:bg-[#20ba59] text-white font-bold text-xs shadow-xs transition-all flex items-center justify-center gap-2"
              >
                <span>Share on WhatsApp</span>
              </a>
            </div>
          </div>

          {/* Interactive Spin & Win Section */}
          <div className="bg-white rounded-2xl p-5 sm:p-8 border border-[#D5D9D9] shadow-2xs">
            <div className="flex flex-col md:flex-row items-center justify-between gap-8">
              
              {/* Spin Details */}
              <div className="max-w-md space-y-3.5 text-center md:text-left">
                <div className="inline-flex items-center gap-1.5 bg-[#FFF8EB] text-[#8D1B1C] px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider border border-[#F5D99F]">
                  <Gift className="w-3.5 h-3.5 text-amber-600" /> Daily Luck Wheel
                </div>
                <h2 className="text-2xl sm:text-3xl font-bold text-[#0F1111] tracking-tight">
                  Prabhukul Spin &amp; Win
                </h2>
                <p className="text-xs sm:text-sm text-[#565959] leading-relaxed">
                  Spin the wheel once daily to win up to <strong className="text-[#B12704]">500 Extra Gold Coins</strong>, sample packs or instant shopping coupons added straight to your wallet.
                </p>

                {wonPrize && (
                  <div className="p-3.5 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-xl text-xs font-bold flex items-center gap-2">
                    <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                    <span>Congratulations! You won {wonPrize.text} (+{wonPrize.coins} Coins credited)!</span>
                  </div>
                )}

                {/* 24 Hours Countdown & Active Status */}
                {isLocked24Hr && !wonPrize && (
                  <div className="p-3.5 bg-[#FFF8EB] border border-[#F5D99F] rounded-xl text-xs space-y-2">
                    <div className="flex items-center justify-between font-semibold text-[#8D1B1C]">
                      <span className="flex items-center gap-1.5">
                        <Clock className="w-4 h-4 text-[#C8922A]" /> Next Spin in:
                      </span>
                      <span className="font-mono font-bold text-sm bg-white px-2.5 py-0.5 rounded border border-[#F5D99F] text-[#8D1B1C]">
                        {timeLeft || '24h 00m'}
                      </span>
                    </div>
                    <p className="text-[11px] text-[#565959] leading-snug">
                      Daily spin is locked for 24 hours from your last turn to keep the contest fair for all patrons.
                    </p>

                    {/* Phone Notification Opt-in Reminder */}
                    <div className="pt-2 border-t border-[#F5D99F]/50 flex items-center justify-between">
                      <span className="text-[10.5px] text-[#0F1111] font-medium flex items-center gap-1">
                        <Bell className="w-3.5 h-3.5 text-[#C8922A]" /> Remind on phone:
                      </span>
                      {notifGranted ? (
                        <span className="text-[10px] text-[#007600] font-bold bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200 flex items-center gap-1">
                          <CheckCircle2 className="w-3 h-3" /> Reminder Set
                        </span>
                      ) : (
                        <button
                          type="button"
                          onClick={handleEnableNotification}
                          className="text-[10px] font-bold text-[#007185] hover:text-[#C7511F] hover:underline flex items-center gap-1 cursor-pointer"
                        >
                          <BellRing className="w-3 h-3 text-amber-600 animate-bounce" /> Notify Me
                        </button>
                      )}
                    </div>
                  </div>
                )}

                <div>
                  <button
                    onClick={handleSpin}
                    disabled={spinning || isLocked24Hr}
                    className="w-full sm:w-auto px-8 py-3 bg-[#FFD814] hover:bg-[#F7CA00] active:bg-[#F0B800] border border-[#FCD200] text-[#0F1111] rounded-full text-xs sm:text-sm font-bold uppercase tracking-wider shadow-xs transition-all disabled:opacity-50 disabled:bg-[#E3E6E6] disabled:border-[#D5D9D9] disabled:cursor-not-allowed flex items-center justify-center gap-2 mx-auto md:mx-0 cursor-pointer"
                  >
                    <RotateCw className={`w-4 h-4 ${spinning ? 'animate-spin' : ''}`} />
                    {spinning ? 'Spinning Wheel...' : (isLocked24Hr ? `Locked (${timeLeft})` : 'Spin the Wheel Now')}
                  </button>
                </div>
              </div>

              {/* The Wheel Visual - Golden Prabhukul / Amazon Luxury Style */}
              <div className="relative w-72 h-72 sm:w-84 sm:h-84 flex items-center justify-center shrink-0">
                
                {/* Pointer Arrow at Top (12 o'clock) - Golden Marker with Maroon Gem */}
                <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 z-40 flex flex-col items-center pointer-events-none drop-shadow-md">
                  <div className="w-5 h-5 bg-[#C8922A] border-2 border-white rounded-full flex items-center justify-center shadow-xs">
                    <div className="w-2 h-2 bg-[#8D1B1C] rounded-full" />
                  </div>
                  <div className="w-0 h-0 border-x-[8px] border-x-transparent border-t-[14px] border-t-[#8D1B1C] -mt-1" />
                </div>

                {/* Outer Ring - Gold Accent Border Frame */}
                <div className="relative w-full h-full rounded-full p-2 bg-gradient-to-b from-[#FFFDF9] via-[#FDF5E6] to-[#F5E6CC] border-2 border-[#D4A64A] shadow-md flex items-center justify-center">
                  
                  {/* Rotating Wheel Disc */}
                  <div 
                    className="w-full h-full rounded-full border border-[#D4A64A]/60 shadow-inner overflow-hidden relative bg-white"
                    style={{
                      transform: `rotate(${spinDegree}deg)`,
                      transition: spinning ? 'transform 4.5s cubic-bezier(0.17, 0.67, 0.12, 0.99)' : 'none'
                    }}
                  >
                    {/* SVG Wheel with Clean Golden-Toned Slices */}
                    <svg viewBox="0 0 100 100" className="w-full h-full select-none">
                      <circle cx="50" cy="50" r="50" fill="#FFFFFF" />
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
                            
                            {/* Subtle Golden Divider Line */}
                            <line x1="50" y1="50" x2={x1} y2={y1} stroke="#D4A64A" strokeWidth="0.7" opacity="0.65" />

                            {/* Upright Slice Content */}
                            <g transform={`rotate(${midAngle}, 50, 50)`}>
                              
                              {/* Mini Icon */}
                              <text
                                x="50"
                                y="14"
                                textAnchor="middle"
                                fontSize="4.6"
                              >
                                {slice.icon}
                              </text>

                              {/* Primary Value */}
                              <text
                                x="50"
                                y="21.5"
                                textAnchor="middle"
                                fontSize="4.5"
                                fontWeight="900"
                                fontFamily="system-ui, -apple-system, sans-serif"
                                fill={slice.textCol}
                              >
                                {slice.value}
                              </text>

                              {/* Secondary Label */}
                              <text
                                x="50"
                                y="27"
                                textAnchor="middle"
                                fontSize="2.5"
                                fontWeight="800"
                                fontFamily="system-ui, -apple-system, sans-serif"
                                letterSpacing="0.06em"
                                fill={slice.badgeCol}
                              >
                                {slice.label}
                              </text>
                            </g>
                          </g>
                        );
                      })}
                    </svg>
                  </div>

                  {/* Golden Center Hub / SPIN Button */}
                  <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-20">
                    <div className="w-16 h-16 sm:w-18 sm:h-18 rounded-full p-1 bg-white border border-[#D4A64A] shadow-md flex items-center justify-center">
                      <div className="w-full h-full rounded-full bg-gradient-to-b from-[#FFE066] via-[#FFD814] to-[#E5A817] border border-[#FCD200] shadow-xs flex flex-col items-center justify-center text-center">
                        <Sparkles className="w-3.5 h-3.5 text-[#8D1B1C] animate-pulse" />
                        <span className="text-[10.5px] font-black tracking-wider text-[#0F1111] uppercase leading-none mt-0.5">
                          SPIN
                        </span>
                      </div>
                    </div>
                  </div>

                </div>
              </div>

            </div>
          </div>

          {/* Wallet Transactions History Table */}
          <div className="bg-white rounded-2xl p-5 sm:p-7 border border-[#D5D9D9] shadow-2xs">
            <div className="flex items-center justify-between mb-4 pb-2 border-b border-[#E7E7E7]">
              <div>
                <h3 className="text-base font-bold text-[#0F1111]">
                  Gold Coins Ledger &amp; Rewards Activity
                </h3>
                <p className="text-xs text-[#565959]">All credits and debits from purchases &amp; wheel spins</p>
              </div>
              <ShieldCheck className="w-5 h-5 text-emerald-600" />
            </div>
            
            {customer.coinHistory && customer.coinHistory.length > 0 ? (
              <div className="divide-y divide-[#E7E7E7]">
                {customer.coinHistory.map((txn, idx) => (
                  <div key={idx} className="py-3 flex items-center justify-between text-xs hover:bg-[#F9F9F9] px-2 rounded-lg transition-colors">
                    <div>
                      <p className="font-semibold text-[#0F1111]">{txn.title}</p>
                      <p className="text-[11px] text-[#565959] mt-0.5">{new Date(txn.date).toLocaleString('en-IN')}</p>
                    </div>
                    <span className={`font-bold text-sm ${
                      txn.type === 'CREDIT' ? 'text-[#007600]' : 'text-[#B12704]'
                    }`}>
                      {txn.type === 'CREDIT' ? '+' : '-'}{txn.amount} Coins
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-xs text-[#565959] italic py-3">No transactions recorded yet.</p>
            )}
          </div>

          {/* 📦 My Orders & Invoices */}
          <div className="bg-white rounded-2xl border border-[#E8DDD0] p-5 sm:p-6 shadow-xs">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-[#8D1B1C]/10 flex items-center justify-center">
                  <ShoppingBag className="w-4 h-4 text-[#8D1B1C]" />
                </div>
                <div>
                  <h3 className="text-sm sm:text-base font-bold text-[#2D0B0C]">My Orders &amp; Invoices</h3>
                  <p className="text-[11px] text-gray-500">View your complete order history and download invoices</p>
                </div>
              </div>
              <span className="text-xs font-bold text-[#8D1B1C] bg-[#FAF6F0] px-2.5 py-1 rounded-full border border-[#E8DDD0]">
                {orderHistory.length} Order{orderHistory.length !== 1 ? 's' : ''}
              </span>
            </div>

            {orderHistory.length > 0 ? (
              <div className="space-y-3">
                {orderHistory.map((ord) => {
                  const shortId = String(ord.id || '').substring(0, 8).toUpperCase();
                  const dateStr = ord.createdAt?.seconds
                    ? new Date(ord.createdAt.seconds * 1000).toLocaleString('en-IN', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit', hour12: true })
                    : 'Recent';
                  const items = ord.items || [];
                  return (
                    <div key={ord.id} className="p-4 rounded-xl border border-[#E8DDD0] bg-[#FAF6F0]/50 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div className="space-y-1 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="font-mono text-xs font-bold text-[#2D0B0C]">#PRB-{shortId}</span>
                          <span className="text-[11px] text-gray-500">{dateStr}</span>
                          <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                            ord.paymentStatus === 'SUCCESS' ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-800'
                          }`}>
                            {ord.paymentStatus === 'SUCCESS' ? 'Paid' : ord.paymentMethod || 'COD'}
                          </span>
                        </div>
                        <p className="text-xs text-gray-700 truncate">
                          {items.map((it) => `${it.title || it.name} × ${it.quantity || it.qty || 1}`).join(', ')}
                        </p>
                        <p className="text-sm font-extrabold text-[#8D1B1C]">
                          ₹{Number(ord.totalAmount || 0).toLocaleString('en-IN')}
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={() => setSelectedInvoiceOrder(ord)}
                        className="px-3.5 py-2 rounded-lg bg-[#2D0B0C] hover:bg-[#3E0F12] text-white text-xs font-bold flex items-center justify-center gap-1.5 transition-colors shrink-0 cursor-pointer"
                      >
                        <FileText className="w-3.5 h-3.5 text-[#E6B747]" />
                        View / Download Invoice
                      </button>
                    </div>
                  );
                })}
              </div>
            ) : (
              <p className="text-xs text-[#565959] italic py-3">No orders placed yet.</p>
            )}
          </div>

        </div>
      </div>

      {selectedInvoiceOrder && (
        <InvoiceModal order={selectedInvoiceOrder} onClose={() => setSelectedInvoiceOrder(null)} />
      )}

      {/* 🎉 Celebratory Blast Winner Popup Modal */}
      {showBlastModal && wonPrize && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-300">
          <div className="relative w-full max-w-sm bg-white rounded-3xl p-6 sm:p-8 text-center shadow-2xl border-2 border-[#D4A64A] animate-in zoom-in-95 duration-300">
            
            {/* Close Button */}
            <button
              onClick={() => setShowBlastModal(false)}
              className="absolute top-4 right-4 w-8 h-8 rounded-full bg-[#F0F2F2] hover:bg-[#E3E6E6] text-[#565959] hover:text-[#0F1111] flex items-center justify-center transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>

            {/* Glowing Trophy / Gift Blast Icon */}
            <div className="w-20 h-20 mx-auto rounded-full bg-gradient-to-tr from-[#FFF8EB] to-[#FDF5E6] border-2 border-[#D4A64A] shadow-md flex items-center justify-center text-4xl mb-4 animate-bounce">
              {wonPrize.icon || '🎁'}
            </div>

            <span className="inline-block px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-800 text-[11px] font-bold uppercase tracking-wider mb-2">
              🎉 Congratulations!
            </span>

            <h3 className="text-2xl font-extrabold text-[#0F1111] mt-1">
              {wonPrize.text}
            </h3>

            <p className="text-xs text-[#565959] mt-2 leading-relaxed">
              We have credited <strong className="text-[#B12704]">+{wonPrize.coins} Gold Coins</strong> to your Prabhukul Wallet instantly!
            </p>

            <div className="mt-5 p-3 bg-[#FFFDF9] rounded-xl border border-[#D4A64A]/50 flex items-center justify-between text-xs">
              <span className="text-[#565959] font-medium">New Wallet Balance:</span>
              <span className="font-extrabold text-[#0F1111] text-sm flex items-center gap-1">
                <Coins className="w-4 h-4 text-amber-500 fill-amber-400" />
                {(customer.goldCoins || 0).toLocaleString()} Coins
              </span>
            </div>

            <button
              onClick={() => setShowBlastModal(false)}
              className="w-full mt-6 py-3 bg-[#FFD814] hover:bg-[#F7CA00] active:bg-[#F0B800] border border-[#FCD200] text-[#0F1111] font-bold text-sm rounded-full shadow-xs transition-all cursor-pointer"
            >
              Claim &amp; Continue Shopping
            </button>
          </div>
        </div>
      )}
    </>
  );
}
