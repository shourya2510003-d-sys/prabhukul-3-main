import React from 'react';
import { Link } from 'react-router-dom';
import { Sparkles, Snowflake, ArrowRight, Gift } from 'lucide-react';

export default function NewYearWinterBanner() {
  return (
    <section
      id="new-year-winter-sale"
      className="relative overflow-hidden bg-gradient-to-r from-[#2D0B0C] via-[#4A1214] to-[#2D0B0C] text-white py-8 sm:py-10 px-4 sm:px-6 lg:px-8 border-y border-[#D4A64A]/40"
    >
      {/* Lightweight CSS Snowflakes & Sparkles */}
      <style>{`
        @keyframes winterFloat {
          0% { transform: translateY(-10px) rotate(0deg); opacity: 0.2; }
          50% { opacity: 0.7; }
          100% { transform: translateY(24px) rotate(180deg); opacity: 0.2; }
        }
        .winter-flake {
          animation: winterFloat 4.5s ease-in-out infinite alternate;
        }
      `}</style>

      <div className="pointer-events-none absolute inset-0 overflow-hidden opacity-30" aria-hidden="true">
        <Snowflake className="winter-flake w-5 h-5 text-[#F6DF9C] absolute top-3 left-[8%]" />
        <Sparkles className="winter-flake w-4 h-4 text-[#D4A64A] absolute top-6 left-[25%]" style={{ animationDelay: '0.8s' }} />
        <Snowflake className="winter-flake w-6 h-6 text-white absolute bottom-4 left-[45%]" style={{ animationDelay: '1.4s' }} />
        <Sparkles className="winter-flake w-5 h-5 text-[#F6DF9C] absolute top-4 right-[28%]" style={{ animationDelay: '0.4s' }} />
        <Snowflake className="winter-flake w-5 h-5 text-[#D4A64A] absolute bottom-5 right-[10%]" style={{ animationDelay: '1.9s' }} />
      </div>

      <div className="relative max-w-6xl mx-auto flex flex-col md:flex-row items-center justify-between gap-6 text-center md:text-left">
        <div className="space-y-2 max-w-2xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#D4A64A]/20 border border-[#D4A64A]/50 text-[#F6DF9C] text-[10px] sm:text-xs font-bold uppercase tracking-widest">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Happy New Year 2027 • Winter Special Sale</span>
          </div>
          <h2 className="font-serif text-2xl sm:text-3xl font-bold text-white leading-tight">
            Warmth, Purity &amp; Aroma for Your Winter Kitchen
          </h2>
          <p className="font-sans text-xs sm:text-sm text-[#E8DDD0]/90">
            Celebrate 2027 with authentic Hathras GI Tag Hing, Winter Digestives &amp; Value Gift Combos — Free Shipping above ₹399.
          </p>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-3 shrink-0">
          <Link
            to="/combos"
            className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#D4A64A] to-[#E6B747] text-[#2D0B0C] text-xs sm:text-sm font-extrabold inline-flex items-center gap-1.5 shadow-lg hover:scale-105 transition-transform"
          >
            <Gift className="w-4 h-4" />
            <span>Shop Winter Combos</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
          <Link
            to="/shop?category=Hing"
            className="px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/25 text-white text-xs sm:text-sm font-bold inline-flex items-center gap-1.5 transition-colors"
          >
            <span>Explore Pure Hing</span>
          </Link>
        </div>
      </div>
    </section>
  );
}
