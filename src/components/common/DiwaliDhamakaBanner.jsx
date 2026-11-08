import React, { useState, useEffect } from 'react';
import { Sparkles, Flame, Gift, ArrowRight, X, Clock } from 'lucide-react';
import { Link } from 'react-router-dom';
import { fireDiwaliCrackers } from '../../utils/confetti';

export default function DiwaliDhamakaBanner() {
  const [isVisible, setIsVisible] = useState(true);

  // Trigger celebration cracker fireworks on initial website load
  useEffect(() => {
    const timer = setTimeout(() => {
      fireDiwaliCrackers();
    }, 600);
    return () => clearTimeout(timer);
  }, []);

  if (!isVisible) return null;

  return (
    <div className="relative w-full overflow-hidden bg-gradient-to-r from-[#2A0508] via-[#651014] to-[#200305] text-[#FAF6F0] border-b-2 border-[#D4A64A]/70 shadow-[0_8px_30px_rgba(42,5,8,0.45)] z-50">
      
      {/* Royal Indian Festive Gold Filigree & Ambient Lantern Glow */}
      <div className="absolute inset-0 opacity-20 pointer-events-none bg-[radial-gradient(#FFD700_1.5px,transparent_1.5px)] [background-size:20px_20px]" />
      <div className="absolute -top-12 left-1/5 w-48 h-48 bg-[#FFD700]/20 rounded-full blur-3xl pointer-events-none animate-pulse" />
      <div className="absolute -bottom-12 right-1/4 w-48 h-48 bg-[#FF8C00]/20 rounded-full blur-3xl pointer-events-none animate-pulse" />
      
      {/* Shimmer Light Bar */}
      <div className="absolute top-0 left-0 w-full h-[1px] bg-gradient-to-r from-transparent via-[#FFD700] to-transparent opacity-80" />

      <div className="max-w-[1440px] mx-auto px-3 sm:px-6 py-2 sm:py-2.5 relative flex items-center justify-between gap-2.5">
        
        {/* Left: Traditional Golden Diya & Royal Auspicious Badge */}
        <div className="hidden lg:flex items-center gap-2.5 shrink-0">
          <div className="w-8 h-8 rounded-full bg-gradient-to-br from-[#FFD700]/30 to-transparent border border-[#FFD700]/50 flex items-center justify-center shadow-inner text-base shadow-[0_0_12px_rgba(255,215,0,0.4)] animate-bounce">
            🪔
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <span className="font-serif text-[11px] font-bold text-[#FFD700] tracking-widest uppercase">
                SHUBH DEEPAWALI
              </span>
              <span className="w-1.5 h-1.5 rounded-full bg-amber-400 animate-ping" />
            </div>
            <p className="text-[9px] text-[#F3E5D0] tracking-wider font-medium">Hathras Royal Heritage Offer</p>
          </div>
        </div>

        {/* Center: Hero Announcement with Golden Shimmer Ribbon */}
        <div className="flex-1 flex flex-wrap items-center justify-center gap-2 sm:gap-3.5 text-center py-0.5">
          
          {/* Pulsing Dhamaka Bumper Sale Pill */}
          <div className="inline-flex items-center gap-1.5 bg-gradient-to-r from-[#FFD700] via-[#F5B027] to-[#E69500] text-[#2A0508] font-black text-[10px] sm:text-xs px-3 py-1 rounded-full uppercase tracking-wider shadow-[0_2px_12px_rgba(255,215,0,0.4)] border border-[#FFF3B0] shrink-0">
            <Flame className="w-3.5 h-3.5 fill-[#8D1B1C] text-[#8D1B1C] animate-pulse" />
            <span>DIWALI DHAMAKA BUMPER SALE</span>
          </div>

          {/* Offer Proposition */}
          <div className="flex items-center gap-2 text-xs sm:text-sm font-semibold tracking-wide text-amber-50">
            <span>
              Flat <strong className="text-[#FFD700] font-black text-sm sm:text-base tracking-tight bg-black/25 px-2 py-0.5 rounded border border-[#FFD700]/30 shadow-xs">30% OFF</strong>
            </span>
            <span className="text-amber-200/60 hidden sm:inline">•</span>
            <span className="hidden sm:inline text-amber-100 text-[11px] sm:text-xs">
              + Free Pure Hing Sampler on ₹599+
            </span>
          </div>

          {/* Interactive Crackers Re-trigger & CTA Button */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              onClick={fireDiwaliCrackers}
              title="Burst celebratory Diwali crackers!"
              className="hidden md:inline-flex items-center gap-1.5 bg-white/10 hover:bg-white/20 text-[#FFD700] text-[10px] font-bold px-2.5 py-1 rounded-full border border-[#FFD700]/40 transition-all hover:scale-105 active:scale-95 cursor-pointer backdrop-blur-xs shadow-xs"
            >
              <span>✨ Crackers Burst</span>
            </button>

            <Link
              to="/shop"
              className="inline-flex items-center gap-1 bg-gradient-to-r from-[#FFD700] to-[#E5A823] hover:from-[#FFE066] hover:to-[#FFD700] text-[#2A0508] font-extrabold text-[10.5px] sm:text-xs px-4 py-1.5 rounded-full uppercase tracking-widest shadow-[0_4px_16px_rgba(255,215,0,0.35)] hover:shadow-[0_6px_20px_rgba(255,215,0,0.5)] transition-all hover:scale-105 active:scale-95 cursor-pointer shrink-0 border border-[#FFF8D6]"
            >
              <span>Shop Sale</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

        </div>

        {/* Right: Golden Diya & Dismiss Button */}
        <div className="flex items-center gap-2 shrink-0">
          <div className="hidden lg:flex w-8 h-8 rounded-full bg-gradient-to-bl from-[#FFD700]/30 to-transparent border border-[#FFD700]/50 items-center justify-center shadow-inner text-base shadow-[0_0_12px_rgba(255,215,0,0.4)] animate-bounce">
            🪔
          </div>
          <button
            onClick={() => setIsVisible(false)}
            aria-label="Close Diwali Banner"
            className="text-amber-200/70 hover:text-white p-1 rounded-full hover:bg-white/10 transition-colors cursor-pointer"
            title="Dismiss Announcement"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

      </div>

      {/* Bottom Subtle Shimmer Border */}
      <div className="w-full h-[1px] bg-gradient-to-r from-transparent via-[#E6B747]/60 to-transparent" />

    </div>
  );
}
