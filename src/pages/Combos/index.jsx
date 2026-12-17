import React from 'react';
import SEO from '../../components/common/SEO';
import { ValueCombosSection, PremiumCombosSection } from '../../components/sections/ValueCombosSection';

export default function Combos() {
  return (
    <>
      <SEO
        title="Premium Combo & Gifting Packs | Prabhukul"
        description="Explore Prabhukul's value-for-money Trial Pack, 7-in-1 Family Combo, and Premium Hathras Hing Gifting Packs with flat discounts."
      />
      <div className="bg-[#FAF6F0] pt-8 sm:pt-12 pb-4 text-center px-4">
        <span className="inline-block px-3 py-1 rounded-full bg-[#8D1B1C]/10 text-[#8D1B1C] text-[10px] sm:text-xs font-extrabold uppercase tracking-widest mb-2">
          Curated Collections
        </span>
        <h1 className="text-2xl sm:text-4xl font-serif font-extrabold text-[#2D0B0C]">
          Premium Combo &amp; Gifting Packs
        </h1>
        <p className="text-xs sm:text-sm text-[#5C534E] mt-2 max-w-xl mx-auto">
          Handpicked Hathras Hing, Hing Goli, Hing Peda, and digestive combos crafted for everyday kitchens and festive gifting.
        </p>
      </div>
      <ValueCombosSection />
      <PremiumCombosSection />
    </>
  );
}
