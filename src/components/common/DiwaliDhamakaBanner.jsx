import React, { useState } from 'react';
import { Snowflake, ArrowRight, X } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function DiwaliDhamakaBanner() {
  const [isVisible, setIsVisible] = useState(true);

  if (!isVisible) return null;

  return (
    <div className="relative w-full overflow-hidden bg-[#2D0B0C] text-[#FAF6F0] border-b border-[#D4A64A]/35 z-50">
      {/* Subtle Frosty Snow-Dusted Bottom Edge */}
      <div className="absolute bottom-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-white/40 to-transparent pointer-events-none" />

      {/* MOBILE COMPACT EDITORIAL VIEW (<sm) */}
      <div className="sm:hidden px-3 py-1.5 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0 flex-1">
          <Snowflake className="w-3.5 h-3.5 text-[#E6B747] shrink-0" strokeWidth={1.75} />
          <span className="text-[10px] font-bold uppercase tracking-wider text-[#E6B747] shrink-0">
            Winter Sale
          </span>
          <span className="text-white/30 text-[10px]">|</span>
          <span className="text-[10.5px] font-medium text-[#FAF6F0]/90 truncate">
            18% OFF Tea • 10% OFF Hing
          </span>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <Link
            to="/shop"
            className="bg-[#FAF6F0] text-[#2D0B0C] font-bold text-[9.5px] py-1 px-2.5 rounded uppercase tracking-wider shrink-0 flex items-center gap-1 hover:bg-[#E6B747] transition-colors"
          >
            <span>Shop</span>
            <ArrowRight className="w-2.5 h-2.5" />
          </Link>
          <button
            onClick={() => setIsVisible(false)}
            aria-label="Close Winter Sale Banner"
            className="text-[#FAF6F0]/60 hover:text-white p-0.5 flex items-center justify-center cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* TABLET & DESKTOP EDITORIAL VIEW (>=sm) */}
      <div className="hidden sm:flex max-w-[1440px] mx-auto px-4 lg:px-6 py-2 relative items-center justify-between gap-3">
        <div className="flex items-center gap-2 shrink-0">
          <Snowflake className="w-3.5 h-3.5 text-[#E6B747]" strokeWidth={1.75} />
          <span className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#E6B747]">
            Winter Dhamaka Sale
          </span>
        </div>

        <div className="flex items-center gap-2.5 text-xs font-medium text-[#FAF6F0]/90 truncate">
          <span>18% OFF on Royal Tea</span>
          <span className="text-[#D4A64A]/60">•</span>
          <span>10% OFF on Pure Hathras Hing</span>
          <span className="hidden lg:inline text-[#D4A64A]/60">•</span>
          <span className="hidden lg:inline text-[#E6B747]">Free Shipping ₹500+</span>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          <Link
            to="/shop"
            className="bg-[#FAF6F0] hover:bg-[#E6B747] text-[#2D0B0C] font-bold text-[10.5px] py-1 px-3.5 rounded uppercase tracking-wider flex items-center gap-1 transition-colors"
          >
            <span>Shop Winter Deals</span>
            <ArrowRight className="w-3 h-3" />
          </Link>
          <button
            onClick={() => setIsVisible(false)}
            aria-label="Close Winter Sale Banner"
            className="text-[#FAF6F0]/60 hover:text-white p-1 rounded transition-colors cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
}
