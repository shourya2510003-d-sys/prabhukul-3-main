import React, { useState, useEffect } from 'react';
import { Sparkles, Gift, Lock, User, Phone, Mail, ArrowRight, ShieldCheck, CheckCircle2 } from 'lucide-react';
import logoImg from '../../assets/images/logo.png';
import { customerLogin, customerSignup, getCurrentCustomer } from '../../services/customerAuth';
import { getAdminSettings } from '../../services/db';

export default function MobileAppAuthGate({ onAuthenticated }) {
  const [isLogin, setIsLogin] = useState(false); // default to signup for bonus
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    email: '',
    password: '',
  });

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      if (isLogin) {
        if (!formData.phone.trim()) throw new Error('Please enter your mobile number');
        if (!formData.password) throw new Error('Please enter your password');
        await customerLogin({
          emailOrPhone: formData.phone,
          password: formData.password,
        });
      } else {
        if (!formData.name.trim()) throw new Error('Please enter your full name');
        if (!formData.phone.trim() || formData.phone.length < 10) throw new Error('Please enter a valid 10-digit mobile number');
        if (!formData.password || formData.password.length < 4) throw new Error('Password must be at least 4 characters long');

        await customerSignup({
          name: formData.name,
          phone: formData.phone,
          email: formData.email,
          password: formData.password,
        });

        // Notify Admin of App Signup
        try {
          const settings = getAdminSettings() || {};
          fetch('/api/enquiry-notify', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              type: 'APP_CUSTOMER_SIGNUP',
              enquiryId: `APP-${Date.now().toString().slice(-6)}`,
              categoryTitle: 'Mobile App Customer Signup (+2,000 Coins)',
              leadPriority: 'HOT',
              name: formData.name,
              phone: formData.phone,
              email: formData.email,
              adminAlertPhone: settings.adminAlertPhone || '',
            }),
          }).catch(() => {});
        } catch (e) {}
      }

      if (onAuthenticated) {
        onAuthenticated();
      }
    } catch (err) {
      setError(err.message || 'Authentication error. Please retry.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#FAF6F0] flex flex-col justify-between px-5 pt-[calc(2rem+env(safe-area-inset-top,0px))] pb-[calc(1.5rem+env(safe-area-inset-bottom,0px))] text-gray-900 relative overflow-hidden">
      
      {/* Background Ambience */}
      <div className="absolute -top-24 -right-24 w-72 h-72 bg-[#E6B747]/20 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute -bottom-24 -left-24 w-72 h-72 bg-[#8D1B1C]/15 rounded-full blur-3xl pointer-events-none" />

      {/* Top Header & Prabhukul Brand Block */}
      <div className="w-full text-center pt-2 relative z-10">
        <div className="inline-flex items-center justify-center p-3.5 bg-white rounded-3xl shadow-lg border border-[#E8DDD0] mb-3">
          <img 
            src={logoImg} 
            alt="Prabhukul Logo" 
            className="w-16 h-16 object-contain select-none"
          />
        </div>

        <div className="flex flex-col items-center">
          <div className="flex items-start justify-center">
            <h1 className="font-serif text-3xl font-extrabold text-[#8D1B1C] tracking-wider leading-none">
              PRABHUKUL
            </h1>
            <span className="text-[#8D1B1C] text-xs font-bold ml-0.5">®</span>
          </div>
          <p className="font-sans text-[10px] font-extrabold tracking-[0.25em] text-[#8D1B1C] mt-1.5 uppercase">
            HATHRAS (U.P.) INDIA
          </p>
          <p className="text-xs text-stone-600 mt-2 font-medium">
            Pure, Authentic Heritage Hathras Hing & Digestives
          </p>
        </div>
      </div>

      {/* Center Auth Card */}
      <div className="w-full max-w-sm mx-auto my-auto py-4 relative z-10">
        
        {/* Perk Ribbon */}
        <div className="bg-gradient-to-r from-[#8D1B1C] via-[#751617] to-[#3E0F12] text-white p-3.5 rounded-2xl shadow-lg border border-[#E6B747]/40 flex items-center gap-3 mb-4">
          <div className="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center border border-white/20 shrink-0">
            <Gift className="w-5 h-5 text-[#E6B747]" />
          </div>
          <div className="text-left">
            <span className="text-[9px] font-bold uppercase tracking-wider text-[#E6B747]">App Exclusive Welcome Perk</span>
            <p className="text-xs font-bold leading-tight text-[#FAF6F0]">
              Sign Up & Get <span className="text-[#E6B747]">2,000 Coins</span> (₹200 Off Value)
            </p>
          </div>
        </div>

        {/* Tab Switcher */}
        <div className="bg-white/80 backdrop-blur-md p-1 rounded-2xl border border-[#E8DDD0] flex mb-4 shadow-sm">
          <button
            type="button"
            onClick={() => { setIsLogin(false); setError(''); }}
            className={`flex-1 py-2.5 rounded-xl text-xs font-bold uppercase tracking-wider transition-all ${
              !isLogin 
                ? 'bg-[#8D1B1C] text-white shadow-md' 
                : 'text-stone-600 hover:text-stone-900'
            }`}
          >
            Create Account
          </button>
          <button
            type="button"
            onClick={() => { setIsLogin(true); setError(''); }}
            className={`flex-1 py-2.5 rounded-xl text-xs font-bold uppercase tracking-wider transition-all ${
              isLogin 
                ? 'bg-[#8D1B1C] text-white shadow-md' 
                : 'text-stone-600 hover:text-stone-900'
            }`}
          >
            Sign In
          </button>
        </div>

        {/* Form Container */}
        <div className="bg-white rounded-3xl p-5 shadow-xl border border-[#E8DDD0] text-left">
          {error && (
            <div className="mb-4 p-3 bg-red-50 border border-red-200 text-red-700 text-xs rounded-xl flex items-center gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-red-600 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-3.5">
            {!isLogin && (
              <div>
                <label className="block text-[10px] font-bold uppercase tracking-wider text-stone-600 mb-1">
                  Full Name *
                </label>
                <div className="relative">
                  <User className="w-4 h-4 text-stone-400 absolute left-3 top-3" />
                  <input
                    type="text"
                    name="name"
                    required
                    placeholder="e.g. Ramesh Sharma"
                    value={formData.name}
                    onChange={handleChange}
                    className="w-full bg-[#FAF6F0] border border-[#E8DDD0] rounded-xl pl-9 pr-3 py-2.5 text-xs text-stone-800 placeholder-stone-400 focus:outline-none focus:border-[#8D1B1C] focus:bg-white"
                  />
                </div>
              </div>
            )}

            <div>
              <label className="block text-[10px] font-bold uppercase tracking-wider text-stone-600 mb-1">
                Mobile Number *
              </label>
              <div className="relative">
                <Phone className="w-4 h-4 text-stone-400 absolute left-3 top-3" />
                <input
                  type="tel"
                  name="phone"
                  required
                  placeholder="10-digit mobile number"
                  value={formData.phone}
                  onChange={handleChange}
                  className="w-full bg-[#FAF6F0] border border-[#E8DDD0] rounded-xl pl-9 pr-3 py-2.5 text-xs text-stone-800 placeholder-stone-400 focus:outline-none focus:border-[#8D1B1C] focus:bg-white"
                />
              </div>
            </div>

            {!isLogin && (
              <div>
                <label className="block text-[10px] font-bold uppercase tracking-wider text-stone-600 mb-1">
                  Email Address (Optional)
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-stone-400 absolute left-3 top-3" />
                  <input
                    type="email"
                    name="email"
                    placeholder="example@gmail.com"
                    value={formData.email}
                    onChange={handleChange}
                    className="w-full bg-[#FAF6F0] border border-[#E8DDD0] rounded-xl pl-9 pr-3 py-2.5 text-xs text-stone-800 placeholder-stone-400 focus:outline-none focus:border-[#8D1B1C] focus:bg-white"
                  />
                </div>
              </div>
            )}

            <div>
              <label className="block text-[10px] font-bold uppercase tracking-wider text-stone-600 mb-1">
                Password *
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-stone-400 absolute left-3 top-3" />
                <input
                  type="password"
                  name="password"
                  required
                  placeholder="Enter your password"
                  value={formData.password}
                  onChange={handleChange}
                  className="w-full bg-[#FAF6F0] border border-[#E8DDD0] rounded-xl pl-9 pr-3 py-2.5 text-xs text-stone-800 placeholder-stone-400 focus:outline-none focus:border-[#8D1B1C] focus:bg-white"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full mt-2 py-3.5 px-4 bg-gradient-to-r from-[#8D1B1C] to-[#601112] text-white rounded-xl font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2 shadow-lg shadow-[#8D1B1C]/25 active:scale-98 transition-all disabled:opacity-75"
            >
              <span>{loading ? 'Please wait...' : (isLogin ? 'Sign In & Enter App' : 'Create Account & Enter App')}</span>
              <ArrowRight className="w-4 h-4 text-[#E6B747]" />
            </button>
          </form>
        </div>

      </div>

      {/* Footer Assurance */}
      <div className="w-full text-center relative z-10 pt-2">
        <div className="flex items-center justify-center gap-1.5 text-[10px] text-stone-500 font-semibold uppercase tracking-wider">
          <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
          <span>100% Secure & Verified Prabhukul App</span>
        </div>
      </div>

    </div>
  );
}
