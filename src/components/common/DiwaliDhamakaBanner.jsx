import React, { useState, useEffect } from 'react';
import { Sparkles, Flame, Gift, ArrowRight, X } from 'lucide-react';
import { Link } from 'react-router-dom';
import { fireDiwaliCrackers } from '../../utils/confetti';

export default function DiwaliDhamakaBanner() {
  const [isVisible, setIsVisible] = useState(true);

  // Trigger celebration cracker fireworks on initial website load
  useEffect(() => {
    // Slight delay so the DOM has painted and visitor gets the delightful pop!
    const timer = setTimeout(() => {
      fireDiwaliCrackers();
    }, 600);

    return () => clearTimeout(timer);
  }, []);

  if (!isVisible) return null;

  return (
    <div className="relative w-full bg-gradient-to-r from-[#4A0E11] via-[#8D1B1C] to-[#3B0A0D] text-white overflow-hidden border-b-2 border-[#E6B747]/60 shadow-[0_4px_25px_rgba(141,27,28,0.35)] z-50">
      
      {/* Decorative Gold Festive Light Strands & Glow */}
      <div className="absolute inset-0 opacity-15 pointer-events-none bg-[radial-gradient(#FFD700_1px,transparent_1px)] [background-size:16px_16px]"></div>
      <div className="absolute -top-10 left-1/4 w-32 h-32 bg-[#FFD700]/25 rounded-full blur-2xl pointer-events-none animate-pulse"></div>
      <div className="absolute -bottom-10 right-1/4 w-32 h-32 bg-[#FF8C00]/25 rounded-full blur-2xl pointer-events-none animate-pulse"></div>

      <div className="max-w-7xl mx-auto px-3 sm:px-6 py-2.5 sm:py-3 relative flex items-center justify-between gap-3">
        
        {/* Left Diya & Sparkle Accent */}
        <div className="hidden md:flex items-center gap-2 text-[#E6B747] shrink-0 font-serif text-xs font-bold uppercase tracking-widest">
          <span className="text-base animate-bounce">🪔</span>
          <span className="bg-[#E6B747]/20 border border-[#E6B747]/40 px-2 py-0.5 rounded-full text-[10px] text-amber-200">
            Shubh Deepawali
          </span>
        </div>

        {/* Center Main Diwali Dhamaka Announcement */}
        <div className="flex-1 flex flex-wrap items-center justify-center gap-2 sm:gap-3 text-center">
          
          <div className="inline-flex items-center gap-1.5 bg-gradient-to-r from-[#FFD700] to-[#E6B747] text-[#3E0F12] font-black text-[10px] sm:text-xs px-2.5 py-0.5 rounded-md uppercase tracking-wider shadow-sm animate-pulse">
            <Flame className="w-3.5 h-3.5 fill-[#8D1B1C] text-[#8D1B1C]" />
            <span>DIWALI DHAMAKA BUMPER SALE</span>
          </div>

          <span className="text-xs sm:text-sm font-semibold tracking-wide text-amber-100 flex items-center gap-1.5">
            Flat <span className="font-extrabold text-[#FFD700] text-sm sm:text-base underline decoration-wavy decoration-[#FF8C00]">30% OFF</span> + Free Hathras Hing Sample on Orders Above ₹599
          </span>

          {/* Interactive Re-fire Popper Button & Shop Link */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              onClick={fireDiwaliCrackers}
              title="Burst Diwali Crackers!"
              className="hidden sm:inline-flex items-center gap-1 bg-white/10 hover:bg-white/20 text-[#FFD700] text-[10px] font-bold px-2 py-1 rounded-full border border-[#FFD700]/30 transition-all cursor-pointer active:scale-95"
            >
              <span>🎉 Burst Crackers</span>
            </button>

            <Link
              to="/shop"
              className="inline-flex items-center gap-1 bg-[#FFD700] hover:bg-[#F3C538] text-[#3E0F12] font-extrabold text-[11px] sm:text-xs px-3.5 py-1 rounded-full uppercase tracking-wider shadow-md hover:shadow-lg transition-all hover:scale-105 active:scale-95 cursor-pointer shrink-0"
            >
              <span>Claim Offer</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

        </div>

        {/* Right Diya & Dismiss Button */}
        <div className="flex items-center gap-1.5 shrink-0">
          <span className="hidden md:inline-block text-base animate-bounce">🪔</span>
          <button
            onClick={() => setIsVisible(false)}
            aria-label="Close Diwali Banner"
            className="text-white/60 hover:text-white p-1 transition-colors cursor-pointer rounded-full hover:bg-white/10"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

      </div>

    </div>
  );
}
