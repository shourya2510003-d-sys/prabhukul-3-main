import React, { useState } from 'react';
import { Snowflake, ArrowRight, X } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function DiwaliDhamakaBanner() {
  const [isVisible, setIsVisible] = useState(true);

  if (!isVisible) return null;

  return (
    <div className="relative w-full overflow-hidden bg-gradient-to-r from-[#0B1D3A] via-[#1B3B6F] to-[#0F2747] text-[#F8FAFC] border-b border-sky-300/40 shadow-[0_4px_16px_rgba(11,29,58,0.35)] z-50">
      {/* Frosty Winter Sparkle & Ambient Snow Glow */}
      <div className="absolute inset-0 opacity-20 pointer-events-none bg-[radial-gradient(#BAE6FD_1px,transparent_1px)] [background-size:16px_16px]" />
      <div className="absolute -top-10 left-1/4 w-36 h-36 bg-sky-300/20 rounded-full blur-2xl pointer-events-none animate-pulse" />
      <div className="absolute -bottom-10 right-1/4 w-36 h-36 bg-cyan-300/15 rounded-full blur-2xl pointer-events-none animate-pulse" />
      <div className="absolute top-0 left-0 w-full h-[1px] bg-gradient-to-r from-transparent via-sky-300 to-transparent opacity-70" />

      {/* MOBILE COMPACT PREMIUM VIEW (<sm) */}
      <div className="sm:hidden px-3 py-1.5 flex items-center justify-between gap-2 bg-gradient-to-r from-[#07142B]/95 via-[#153973]/95 to-[#07142B]/95">
        <div className="flex items-center gap-1.5 min-w-0 flex-1">
          <span className="w-5 h-5 rounded-full bg-sky-400/20 border border-sky-300/40 flex items-center justify-center shrink-0">
            <Snowflake className="w-3 h-3 text-sky-200 animate-spin" style={{ animationDuration: '8s' }} />
          </span>
          <span className="bg-gradient-to-r from-white via-[#E0F2FE] to-[#BAE6FD] text-[#07142B] font-black text-[8.5px] px-2 py-0.5 rounded-full uppercase tracking-wider shrink-0 shadow-[0_0_10px_rgba(186,230,253,0.45)]">
            WINTER SALE
          </span>
          <span className="text-[10px] font-bold text-sky-50 truncate tracking-tight">
            18% OFF Tea • 10% OFF Hing
          </span>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <Link
            to="/shop"
            className="bg-gradient-to-r from-[#F5C85C] via-[#E6B747] to-[#D4A64A] text-[#2D0B0C] font-black text-[9px] py-1 px-3 rounded-full uppercase tracking-wider shadow-[0_2px_10px_rgba(230,183,71,0.4)] shrink-0 flex items-center gap-1 active:scale-95 transition-transform"
          >
            <span>CLAIM</span>
            <ArrowRight className="w-2.5 h-2.5" />
          </Link>
          <button
            onClick={() => setIsVisible(false)}
            aria-label="Close Winter Sale Banner"
            className="text-sky-200/80 hover:text-white p-1 flex items-center justify-center cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* TABLET & DESKTOP VIEW (>=sm) */}
      <div className="hidden sm:flex max-w-[1440px] mx-auto px-4 lg:px-6 py-2 relative items-center justify-between gap-2.5">
        {/* Left: Winter Dhamaka Badge */}
        <div className="flex items-center gap-2 shrink-0">
          <span className="text-sm animate-pulse">❄️</span>
          <span className="bg-gradient-to-r from-[#E0F2FE] via-[#BAE6FD] to-[#7DD3FC] text-[#0B1D3A] font-black text-[10px] sm:text-[11px] px-2.5 py-0.5 rounded-full uppercase tracking-wider shadow-sm flex items-center gap-1">
            <Snowflake className="w-3 h-3" />
            <span>WINTER DHAMAKA SALE</span>
          </span>
        </div>

        {/* Center: Offer Highlights */}
        <div className="flex items-center gap-2 text-xs font-semibold text-sky-100 truncate">
          <span>🔥 Flat 18% OFF on Royal Tea</span>
          <span className="text-sky-300/60">•</span>
          <span>10% OFF on Pure Hathras Hing</span>
          <span className="hidden lg:inline text-sky-300/60">•</span>
          <span className="hidden lg:inline text-[#E6B747] font-bold">Free Shipping ₹500+</span>
        </div>

        {/* Right: CTA + Close */}
        <div className="flex items-center gap-2 shrink-0">
          <Link
            to="/shop"
            className="bg-gradient-to-r from-[#E6B747] to-[#D4A64A] hover:from-[#f0c558] hover:to-[#e0b254] text-[#2D0B0C] font-black text-[10px] py-1 px-3.5 rounded-full uppercase tracking-wider shadow-md flex items-center gap-1 transition-all"
          >
            <span>Shop Winter Deals</span>
            <ArrowRight className="w-3 h-3" />
          </Link>
          <button
            onClick={() => setIsVisible(false)}
            aria-label="Close Winter Sale Banner"
            className="text-sky-200 hover:text-white p-1 rounded-full hover:bg-white/10 transition-colors cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
}
