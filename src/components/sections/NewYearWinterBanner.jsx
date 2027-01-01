import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Sparkles, Snowflake, ArrowRight, Gift, X } from 'lucide-react';

export default function NewYearWinterBanner() {
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    const dismissed = sessionStorage.getItem('prabhukul_ny2027_popup_closed');
    if (!dismissed) {
      const timer = setTimeout(() => setIsOpen(true), 350);
      return () => clearTimeout(timer);
    }
  }, []);

  const handleClose = () => {
    setIsOpen(false);
    sessionStorage.setItem('prabhukul_ny2027_popup_closed', '1');
  };

  if (!isOpen) return null;

  return (
    <div
      id="new-year-winter-sale"
      role="dialog"
      aria-modal="true"
      aria-label="Happy New Year 2027 & Winter Special Sale"
      className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/65 backdrop-blur-sm animate-fadeIn"
      onClick={handleClose}
    >
      <style>{`
        @keyframes winterPopIn {
          0% { opacity: 0; transform: scale(0.9) translateY(16px); }
          100% { opacity: 1; transform: scale(1) translateY(0); }
        }
        @keyframes winterFloat {
          0% { transform: translateY(-8px) rotate(0deg); opacity: 0.25; }
          50% { opacity: 0.85; }
          100% { transform: translateY(18px) rotate(180deg); opacity: 0.25; }
        }
        .winter-pop {
          animation: winterPopIn 0.35s cubic-bezier(0.16, 1, 0.3, 1) forwards;
        }
        .winter-flake {
          animation: winterFloat 4s ease-in-out infinite alternate;
        }
      `}</style>

      <div
        className="winter-pop relative w-full max-w-md rounded-3xl overflow-hidden bg-gradient-to-b from-[#2D0B0C] via-[#4A1214] to-[#240809] text-white border-2 border-[#D4A64A]/60 shadow-[0_25px_70px_rgba(0,0,0,0.65)] p-6 sm:p-8 text-center"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Close Button */}
        <button
          type="button"
          onClick={handleClose}
          aria-label="Close popup"
          className="absolute top-3.5 right-3.5 z-20 w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 border border-white/20 flex items-center justify-center text-white transition-colors cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Floating Snowflakes & Sparkles */}
        <div className="pointer-events-none absolute inset-0 overflow-hidden opacity-35" aria-hidden="true">
          <Snowflake className="winter-flake w-5 h-5 text-[#F6DF9C] absolute top-6 left-6" />
          <Sparkles className="winter-flake w-4 h-4 text-[#D4A64A] absolute top-12 right-12" style={{ animationDelay: '0.6s' }} />
          <Snowflake className="winter-flake w-6 h-6 text-white absolute bottom-10 left-10" style={{ animationDelay: '1.2s' }} />
          <Sparkles className="winter-flake w-5 h-5 text-[#F6DF9C] absolute bottom-8 right-8" style={{ animationDelay: '1.7s' }} />
        </div>

        <div className="relative z-10 space-y-4">
          <div className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-[#D4A64A]/20 border border-[#D4A64A]/50 text-[#F6DF9C] text-[10px] sm:text-xs font-bold uppercase tracking-widest">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Happy New Year 2027</span>
          </div>

          <h2 className="font-serif text-2xl sm:text-3xl font-bold text-white leading-tight">
            Winter Heritage Sale
          </h2>

          <p className="font-sans text-xs sm:text-sm text-[#E8DDD0]/90 leading-relaxed">
            Celebrate 2027 with <strong className="text-[#F6DF9C]">100% Pure Hathras GI Tag Hing</strong>, Winter Digestives &amp; Value Gift Combos. Free Shipping above ₹399!
          </p>

          <div className="pt-2 flex flex-col gap-2.5">
            <Link
              to="/combos"
              onClick={handleClose}
              className="w-full py-3 px-5 rounded-xl bg-gradient-to-r from-[#D4A64A] to-[#E6B747] text-[#2D0B0C] text-xs sm:text-sm font-extrabold inline-flex items-center justify-center gap-2 shadow-lg hover:scale-[1.02] transition-transform"
            >
              <Gift className="w-4 h-4" />
              <span>Shop Winter Combos</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              to="/shop?category=Hing"
              onClick={handleClose}
              className="w-full py-2.5 px-4 rounded-xl bg-white/10 hover:bg-white/20 border border-white/25 text-white text-xs font-bold inline-flex items-center justify-center transition-colors"
            >
              Explore Pure Hing
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
