import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { User, Mail, Phone, Lock, Sparkles, Award, ArrowRight, ShieldCheck, Gift } from 'lucide-react';
import { customerLogin, customerSignup } from '../../../services/customerAuth';
import { getAdminSettings } from '../../../services/db';
import SEO from '../../../components/common/SEO';

export default function CustomerAuthPage() {
  const navigate = useNavigate();
  const [isLogin, setIsLogin] = useState(false); // default to Signup so they see the 2000 Gold Coins perk!
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    password: ''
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
        await customerLogin({
          emailOrPhone: formData.email || formData.phone,
          password: formData.password
        });
      } else {
        if (!formData.name.trim()) throw new Error('Please enter your full name');
        if (!formData.phone.trim() || formData.phone.length < 10) throw new Error('Valid 10-digit mobile number required');
        if (!formData.password || formData.password.length < 4) throw new Error('Password must be at least 4 characters');
        
        await customerSignup({
          name: formData.name,
          email: formData.email,
          phone: formData.phone,
          password: formData.password
        });

        // Notify Admin of new customer signup & loyalty coins credit
        const settings = getAdminSettings() || {};
        fetch('/api/enquiry-notify', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            type: 'CUSTOMER_SIGNUP',
            enquiryId: `USER-${Date.now().toString().slice(-6)}`,
            categoryTitle: 'New Customer Signup (+2,000 Gold Coins)',
            leadPriority: 'HOT',
            name: formData.name,
            phone: formData.phone,
            email: formData.email,
            city: '',
            details: { bonusCoins: 2000, valueDiscount: '₹200' },
            adminAlertPhone: settings.adminAlertPhone || ''
          })
        }).catch(err => console.log('Signup notification error:', err));
      }

      navigate('/customer/profile');
    } catch (err) {
      setError(err.message || 'Authentication failed. Please check details.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <SEO 
        title={isLogin ? "Customer Sign In – Prabhukul Heritage" : "Create Account & Get 2,000 Gold Coins – Prabhukul"}
        description="Sign up to Prabhukul to get 2000 welcome gold coins, exclusive shopping discounts, spin & win rewards and express checkout."
      />
      <div className="min-h-screen bg-[#F8F3EA] py-12 px-4 sm:px-6 lg:px-8 flex items-center justify-center relative overflow-hidden">
        {/* Ambient Decorative Blurs */}
        <div className="absolute top-1/4 -left-20 w-96 h-96 bg-[#E6B747]/15 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-1/4 -right-20 w-96 h-96 bg-[#8D1B1C]/10 rounded-full blur-3xl pointer-events-none" />

        <div className="max-w-md w-full relative z-10">
          
          {/* Welcome Bonus Callout Banner (Especially for Signup) */}
          <div className="mb-6 bg-gradient-to-r from-[#8D1B1C] via-[#631213] to-[#2D0B0C] p-4 rounded-2xl text-white shadow-xl border border-[#E6B747]/30 flex items-center gap-3.5">
            <div className="w-12 h-12 rounded-xl bg-white/10 flex items-center justify-center shrink-0 border border-[#E6B747]/40 shadow-inner">
              <Gift className="w-6 h-6 text-[#E6B747] animate-bounce" />
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="text-[10px] font-bold uppercase tracking-wider text-[#E6B747] bg-black/30 px-2 py-0.5 rounded-full">
                  Instant Bonus
                </span>
                <span className="text-xs text-white/80">New Customer Offer</span>
              </div>
              <p className="text-sm font-bold mt-0.5 text-[#FAF6F0]">
                Sign Up & Get <span className="text-[#E6B747]">2,000 Gold Coins</span> (₹200 Off on min ₹999)
              </p>
            </div>
          </div>

          {/* Form Card */}
          <div className="bg-white rounded-3xl p-6 sm:p-8 shadow-xl border border-[#E8DDD0]">
            
            {/* Header Tabs */}
            <div className="flex bg-[#FAF6F0] p-1 rounded-xl mb-6 border border-[#E8DDD0]">
              <button
                type="button"
                onClick={() => { setIsLogin(false); setError(''); }}
                className={`flex-1 py-2.5 rounded-lg text-xs font-bold uppercase tracking-wider transition-all ${
                  !isLogin 
                    ? 'bg-[#8D1B1C] text-white shadow-sm' 
                    : 'text-gray-600 hover:text-[#2D0B0C]'
                }`}
              >
                Sign Up (+2000 Coins)
              </button>
              <button
                type="button"
                onClick={() => { setIsLogin(true); setError(''); }}
                className={`flex-1 py-2.5 rounded-lg text-xs font-bold uppercase tracking-wider transition-all ${
                  isLogin 
                    ? 'bg-[#8D1B1C] text-white shadow-sm' 
                    : 'text-gray-600 hover:text-[#2D0B0C]'
                }`}
              >
                Sign In
              </button>
            </div>

            <div className="text-center mb-6">
              <h2 className="font-serif text-2xl font-bold text-[#2D0B0C]">
                {isLogin ? 'Welcome Back!' : 'Join the Prabhukul Family'}
              </h2>
              <p className="text-xs text-[#5C534E] mt-1">
                {isLogin 
                  ? 'Access your saved address, wallet balance & order history.' 
                  : 'Earn coins on every purchase + enjoy daily spin & win rewards.'}
              </p>
            </div>

            {error && (
              <div className="mb-4 p-3 bg-rose-50 border border-rose-200 text-rose-700 text-xs rounded-xl font-medium">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              {!isLogin && (
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-[#5C534E] mb-1">
                    Full Name <span className="text-[#8D1B1C]">*</span>
                  </label>
                  <div className="relative">
                    <User className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      name="name"
                      required={!isLogin}
                      placeholder="e.g. Ramesh Kumar"
                      value={formData.name}
                      onChange={handleChange}
                      className="w-full pl-10 pr-4 py-3 rounded-xl border border-gray-200 text-sm bg-gray-50/50 outline-none focus:border-[#8D1B1C] focus:bg-white transition-all"
                    />
                  </div>
                </div>
              )}

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#5C534E] mb-1">
                  Mobile / WhatsApp Number <span className="text-[#8D1B1C]">*</span>
                </label>
                <div className="relative">
                  <Phone className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="tel"
                    name="phone"
                    required
                    placeholder="10-digit mobile number"
                    value={formData.phone}
                    onChange={handleChange}
                    className="w-full pl-10 pr-4 py-3 rounded-xl border border-gray-200 text-sm bg-gray-50/50 outline-none focus:border-[#8D1B1C] focus:bg-white transition-all"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#5C534E] mb-1">
                  Email Address {isLogin ? '' : <span className="text-gray-400 font-normal">(Optional)</span>}
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="email"
                    name="email"
                    placeholder="name@example.com"
                    value={formData.email}
                    onChange={handleChange}
                    className="w-full pl-10 pr-4 py-3 rounded-xl border border-gray-200 text-sm bg-gray-50/50 outline-none focus:border-[#8D1B1C] focus:bg-white transition-all"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#5C534E] mb-1">
                  Password <span className="text-[#8D1B1C]">*</span>
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="password"
                    name="password"
                    required
                    placeholder="Create your secure password"
                    value={formData.password}
                    onChange={handleChange}
                    className="w-full pl-10 pr-4 py-3 rounded-xl border border-gray-200 text-sm bg-gray-50/50 outline-none focus:border-[#8D1B1C] focus:bg-white transition-all"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3.5 bg-gradient-to-r from-[#8D1B1C] to-[#6E1415] hover:from-[#6E1415] hover:to-[#520e0f] text-white rounded-xl text-xs font-bold uppercase tracking-widest shadow-lg hover:shadow-xl transition-all duration-200 flex items-center justify-center gap-2 mt-2 disabled:opacity-50"
              >
                {loading ? 'Processing...' : (isLogin ? 'Sign In' : 'Sign Up & Claim 2,000 Coins')}
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>

            <div className="mt-6 pt-4 border-t border-gray-100 flex items-center justify-center gap-2 text-xs text-gray-500">
              <ShieldCheck className="w-4 h-4 text-emerald-600" />
              <span>100% Secure & Authentic Prabhukul Account</span>
            </div>

          </div>

        </div>
      </div>
    </>
  );
}
