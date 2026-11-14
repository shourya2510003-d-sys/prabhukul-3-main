import React, { useState, useEffect } from 'react';
import { X, Mail, Lock, User, Phone, ArrowRight, Gift, ShieldCheck, Sparkles, Eye, EyeOff } from 'lucide-react';
import logoImg from '../../assets/images/logo.png';
import { customerLogin, customerSignup, getCurrentCustomer } from '../../services/customerAuth';

const POPUP_DISMISSED_KEY = 'pk_welcome_popup_dismissed';
const POPUP_SHOWN_KEY = 'pk_welcome_popup_shown_at';
const SHOW_POPUP_AGAIN_AFTER_DAYS = 3;

function shouldShowPopup() {
  const customer = getCurrentCustomer();
  if (customer) return false;

  const dismissed = localStorage.getItem(POPUP_DISMISSED_KEY);
  if (!dismissed) return true;

  const lastShown = parseInt(localStorage.getItem(POPUP_SHOWN_KEY) || '0', 10);
  const daysSince = (Date.now() - lastShown) / (1000 * 60 * 60 * 24);
  return daysSince >= SHOW_POPUP_AGAIN_AFTER_DAYS;
}

export default function WelcomeLoginPopup() {
  const [show, setShow] = useState(false);
  const [isLogin, setIsLogin] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [showPass, setShowPass] = useState(false);

  const [form, setForm] = useState({ name: '', email: '', phone: '', password: '' });

  useEffect(() => {
    const timer = setTimeout(() => {
      if (shouldShowPopup()) {
        setShow(true);
        localStorage.setItem(POPUP_SHOWN_KEY, String(Date.now()));
      }
    }, 1200);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    const handleAuth = () => { if (getCurrentCustomer()) setShow(false); };
    window.addEventListener('pk_customer_auth_changed', handleAuth);
    return () => window.removeEventListener('pk_customer_auth_changed', handleAuth);
  }, []);

  const handleChange = (e) => { setForm({ ...form, [e.target.name]: e.target.value }); setError(''); };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true); setError(''); setSuccess('');
    try {
      if (isLogin) {
        if (!form.email.trim()) throw new Error('Please enter your email address');
        if (!form.password) throw new Error('Please enter your password');
        await customerLogin({ emailOrPhone: form.email.trim().toLowerCase(), password: form.password });
        setSuccess('Welcome back! You have signed in successfully.');
        setTimeout(() => setShow(false), 900);
      } else {
        if (!form.name.trim()) throw new Error('Please enter your full name');
        if (!form.email.trim() || !form.email.includes('@')) throw new Error('Please enter a valid email address');
        if (!form.password || form.password.length < 4) throw new Error('Password must be at least 4 characters long');
        await customerSignup({ name: form.name.trim(), email: form.email.trim().toLowerCase(), phone: form.phone.trim() || '', password: form.password });
        setSuccess('Account created! You have received 2,000 Gold Coins.');
        setTimeout(() => setShow(false), 1400);
      }
    } catch (err) { setError(err.message || 'Something went wrong. Please try again.');
    } finally { setLoading(false); }
  };

  const handleDismiss = () => { localStorage.setItem(POPUP_DISMISSED_KEY, '1'); setShow(false); };

  if (!show) return null;

  return (
    <div
      className="fixed inset-0 z-[999] flex items-center justify-center p-4"
      style={{ background: 'rgba(30,8,8,0.75)', backdropFilter: 'blur(7px)', WebkitBackdropFilter: 'blur(7px)' }}
      onClick={handleDismiss}
    >
      <div
        className="relative w-full max-w-sm bg-[#FAF6F0] rounded-3xl shadow-2xl overflow-hidden border border-[#E6B747]/30"
        onClick={e => e.stopPropagation()}
        style={{ animation: 'pkPopupIn 0.4s cubic-bezier(0.34,1.56,0.64,1) both' }}
      >
        {/* Close button */}
        <button onClick={handleDismiss} className="absolute top-3.5 right-3.5 z-20 w-8 h-8 rounded-full bg-white/70 border border-stone-200 flex items-center justify-center text-stone-500 hover:text-red-600 hover:bg-white transition-all shadow-sm cursor-pointer" aria-label="Close">
          <X className="w-4 h-4" />
        </button>

        {/* Top Crimson Brand Header */}
        <div className="bg-gradient-to-br from-[#8D1B1C] via-[#751617] to-[#3E0F12] px-6 pt-7 pb-6 text-center relative overflow-hidden">
          <div className="absolute top-2 left-2 w-16 h-16 border-l border-t border-[#E6B747]/30 rounded-tl-xl pointer-events-none" />
          <div className="absolute top-2 right-2 w-16 h-16 border-r border-t border-[#E6B747]/30 rounded-tr-xl pointer-events-none" />
          <div className="absolute -bottom-6 -left-6 w-24 h-24 bg-[#E6B747]/10 rounded-full blur-2xl pointer-events-none" />
          <div className="absolute -bottom-6 -right-6 w-24 h-24 bg-white/5 rounded-full blur-2xl pointer-events-none" />

          {/* Logo */}
          <div className="inline-flex items-center justify-center w-20 h-20 bg-white rounded-2xl shadow-xl border-2 border-[#E6B747]/50 mb-3 relative z-10">
            <img src={logoImg} alt="Prabhukul Logo" className="w-14 h-14 object-contain" />
          </div>

          {/* Brand Name */}
          <div className="relative z-10 flex flex-col items-center">
            <div className="flex items-start">
              <h2 className="font-serif text-2xl font-extrabold tracking-widest text-[#FAF6F0] leading-none">PRABHUKUL</h2>
              <span className="text-[#E6B747] text-[9px] font-bold ml-0.5">®</span>
            </div>
            <span className="font-sans text-[9px] font-extrabold tracking-[0.28em] text-[#E6B747] mt-1 uppercase">HATHRAS (U.P.) INDIA</span>
            <div className="flex items-center gap-1.5 mt-1.5">
              <span className="text-[10px] text-white/60 font-medium">GI Tagged</span>
              <span className="w-1 h-1 rounded-full bg-[#E6B747]/50"></span>
              <span className="text-[10px] text-white/60 font-medium">ODOP Recognized</span>
            </div>
          </div>
        </div>

        {/* Welcome Perk Banner */}
        <div className="mx-5 mt-4 bg-gradient-to-r from-[#8D1B1C]/8 to-[#C8922A]/8 border border-[#E6B747]/40 rounded-2xl px-3.5 py-2.5 flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-[#8D1B1C] flex items-center justify-center shrink-0">
            <Gift className="w-4 h-4 text-[#E6B747]" />
          </div>
          <div>
            <p className="text-[9.5px] font-extrabold uppercase tracking-wider text-[#8D1B1C]">New Account Bonus</p>
            <p className="text-[11px] font-bold text-stone-700 leading-tight">Sign Up & Get <span className="text-[#8D1B1C]">2,000 Gold Coins</span> (₹200 off)</p>
          </div>
        </div>

        {/* Tab Switcher */}
        <div className="mx-5 mt-4 bg-stone-100 p-1 rounded-2xl flex border border-stone-200">
          <button type="button" onClick={() => { setIsLogin(true); setError(''); }} className={`flex-1 py-2 rounded-xl text-[11px] font-bold uppercase tracking-wider transition-all cursor-pointer ${isLogin ? 'bg-[#8D1B1C] text-white shadow' : 'text-stone-500 hover:text-stone-700'}`}>Sign In</button>
          <button type="button" onClick={() => { setIsLogin(false); setError(''); }} className={`flex-1 py-2 rounded-xl text-[11px] font-bold uppercase tracking-wider transition-all cursor-pointer ${!isLogin ? 'bg-[#8D1B1C] text-white shadow' : 'text-stone-500 hover:text-stone-700'}`}>Register</button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="px-5 pt-4 pb-5 space-y-3">
          {error && (<div className="p-2.5 bg-red-50 border border-red-200 text-red-700 text-xs rounded-xl flex items-center gap-2"><span className="w-1.5 h-1.5 rounded-full bg-red-500 shrink-0" />{error}</div>)}
          {success && (<div className="p-2.5 bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs rounded-xl flex items-center gap-2"><ShieldCheck className="w-3.5 h-3.5 shrink-0" />{success}</div>)}

          {!isLogin && (
            <div>
              <label className="block text-[10px] font-bold uppercase tracking-wider text-stone-500 mb-1">Full Name *</label>
              <div className="relative"><User className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-stone-400" /><input type="text" name="name" required placeholder="e.g. Ramesh Sharma" value={form.name} onChange={handleChange} className="w-full bg-white border border-stone-200 rounded-xl pl-8 pr-3 py-2.5 text-xs text-stone-800 placeholder-stone-400 focus:outline-none focus:border-[#8D1B1C] focus:ring-1 focus:ring-[#8D1B1C]/20 transition-all" /></div>
            </div>
          )}

          <div>
            <label className="block text-[10px] font-bold uppercase tracking-wider text-stone-500 mb-1">Email Address *</label>
            <div className="relative"><Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-stone-400" /><input type="email" name="email" required placeholder="your@email.com" value={form.email} onChange={handleChange} className="w-full bg-white border border-stone-200 rounded-xl pl-8 pr-3 py-2.5 text-xs text-stone-800 placeholder-stone-400 focus:outline-none focus:border-[#8D1B1C] focus:ring-1 focus:ring-[#8D1B1C]/20 transition-all" /></div>
          </div>

          {!isLogin && (
            <div>
              <label className="block text-[10px] font-bold uppercase tracking-wider text-stone-500 mb-1">Mobile Number (Optional)</label>
              <div className="relative"><Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-stone-400" /><input type="tel" name="phone" placeholder="10-digit number" value={form.phone} onChange={handleChange} className="w-full bg-white border border-stone-200 rounded-xl pl-8 pr-3 py-2.5 text-xs text-stone-800 placeholder-stone-400 focus:outline-none focus:border-[#8D1B1C] focus:ring-1 focus:ring-[#8D1B1C]/20 transition-all" /></div>
            </div>
          )}

          <div>
            <label className="block text-[10px] font-bold uppercase tracking-wider text-stone-500 mb-1">Password *</label>
            <div className="relative">
              <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-stone-400" />
              <input type={showPass ? 'text' : 'password'} name="password" required placeholder="Enter your password" value={form.password} onChange={handleChange} className="w-full bg-white border border-stone-200 rounded-xl pl-8 pr-9 py-2.5 text-xs text-stone-800 placeholder-stone-400 focus:outline-none focus:border-[#8D1B1C] focus:ring-1 focus:ring-[#8D1B1C]/20 transition-all" />
              <button type="button" onClick={() => setShowPass(v => !v)} aria-label={showPass ? "Hide password" : "Show password"} className="absolute right-3 top-1/2 -translate-y-1/2 text-stone-400 hover:text-stone-600 cursor-pointer" tabIndex={0}>{showPass ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}</button>
            </div>
          </div>

          <button type="submit" disabled={loading || !!success} className="w-full py-3 bg-gradient-to-r from-[#8D1B1C] to-[#601112] text-white rounded-xl font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2 shadow-lg shadow-[#8D1B1C]/30 hover:brightness-110 active:scale-98 transition-all disabled:opacity-70 cursor-pointer mt-1">
            <Sparkles className="w-3.5 h-3.5 text-[#E6B747]" />
            <span>{loading ? 'Please wait...' : (isLogin ? 'Sign In to Prabhukul' : 'Register & Get 2000 Coins')}</span>
            {!loading && !success && <ArrowRight className="w-3.5 h-3.5 text-[#E6B747]" />}
          </button>

          <div className="text-center pt-1">
            <button type="button" onClick={handleDismiss} className="text-[11px] text-stone-400 hover:text-stone-600 underline underline-offset-2 cursor-pointer transition-colors">Continue as guest →</button>
          </div>
        </form>

        <div className="border-t border-stone-100 px-5 py-3 flex items-center justify-center gap-1.5 text-[10px] text-stone-400 font-semibold uppercase tracking-wider">
          <ShieldCheck className="w-3 h-3 text-emerald-500" /><span>100% Secure • Your data is safe</span>
        </div>
      </div>

      <style>{`@keyframes pkPopupIn { 0% { opacity:0; transform:scale(0.85) translateY(24px); } 100% { opacity:1; transform:scale(1) translateY(0); } }`}</style>
    </div>
  );
}
