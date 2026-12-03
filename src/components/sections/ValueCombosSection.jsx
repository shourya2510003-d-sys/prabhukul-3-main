import React from 'react';
import { Sparkles, ShoppingBag, Check, Crown, Tag, ShieldCheck, ArrowRight } from 'lucide-react';
import { addToCart } from '../../services/cart';

// 1. Value For Money Combos (Combos 3 & 4)
const VALUE_FOR_MONEY_COMBOS = [
  {
    id: 'combo-trial-pack',
    title: 'Trial Pack',
    tagline: 'First-Timer Favourite • 3 Essentials',
    subtitle: 'Experience authentic Hathras aroma & digestive goodness in a starter bundle.',
    discountRibbon: 'FLAT ₹50 OFF',
    price: 255,
    originalPrice: 305,
    saveAmount: 50,
    rating: 4.9,
    reviews: 128,
    image: '/assets/images/super-compound-hing.png',
    items: [
      '25gm Select Hing',
      '50gm Hing Peda',
      '50gm Hing Goli',
    ],
    isPopular: false,
  },
  {
    id: 'combo-family-pack',
    title: 'Family Combo',
    tagline: 'Best Value • Complete 7-in-1 Box',
    subtitle: 'Everything your kitchen & family digestion needs for a full month.',
    discountRibbon: 'FLAT ₹100 OFF',
    price: 499,
    originalPrice: 599,
    saveAmount: 100,
    rating: 4.9,
    reviews: 214,
    image: '/assets/images/about-digestives.jpg',
    items: [
      '25gm Select Hing',
      '50gm Hing Peda',
      '50gm Hing Goli',
      '1gm Hing Dana',
      '50gm Pathar Hajam Churan',
      '50gm Mouth Freshner',
      '50gm Anardana',
    ],
    isPopular: true,
  },
];

// 2. Premium Combos (Combos 1 & 2)
const PREMIUM_COMBOS = [
  {
    id: 'combo-premium-499',
    title: 'Royal Heritage Pack',
    tagline: 'Signature 4-Pack • Full-Size Jars',
    subtitle: 'Generous 50gm & 100gm jars of our bestselling Hing & Ayurvedic digestives.',
    discountRibbon: 'SAVE ₹100',
    price: 499,
    originalPrice: 599,
    saveAmount: 100,
    rating: 4.9,
    reviews: 165,
    image: '/assets/images/about-hing-2.jpg',
    items: [
      '50gm Select Hing',
      '100gm Hing Goli',
      '100gm Hing Peda',
      '100gm Anardana',
    ],
    isPopular: false,
  },
  {
    id: 'combo-premium-699',
    title: 'Grand Signature Pack',
    tagline: 'Ultimate 6-Pack • With Pure Hing Dana',
    subtitle: 'All Royal Heritage items + 100gm Pathar Hajam Churan & 2gm Pure Hing Dana.',
    discountRibbon: 'BESTSELLER • SAVE ₹150',
    price: 699,
    originalPrice: 849,
    saveAmount: 150,
    rating: 5.0,
    reviews: 192,
    image: '/assets/images/about-hing-1.jpg',
    items: [
      '50gm Select Hing',
      '100gm Hing Goli',
      '100gm Hing Peda',
      '100gm Anardana',
      '100gm Pathar Hajam Churan',
      '2gm Hing Dana',
    ],
    isPopular: true,
  },
];

export default function ValueCombosSection() {
  const handleAddCombo = (combo) => {
    addToCart(
      {
        id: combo.id,
        title: combo.title,
        price: combo.price,
        originalPrice: combo.originalPrice,
        image: combo.image,
        category: 'Combo Pack',
        stock: 50,
      },
      1
    );
    window.dispatchEvent(new CustomEvent('pk_open_cart_drawer'));
  };

  return (
    <div id="value-combos">
      {/* ── SECTION 1: VALUE FOR MONEY COMBOS (Tassyam-Inspired Editorial Cards) ── */}
      <section className="w-full py-12 sm:py-16 bg-gradient-to-b from-[#FAF6F0] via-[#F7EFE4] to-[#FAF6F0] border-y border-[#E8DDD0] relative overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          {/* Editorial Header */}
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8 sm:mb-10">
            <div className="text-left">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#8D1B1C]/10 border border-[#8D1B1C]/20 text-[#8D1B1C] text-[10.5px] font-extrabold uppercase tracking-widest mb-2.5">
                <Tag className="w-3.5 h-3.5 text-[#8D1B1C]" />
                <span>Value For Money • Flat Discounts</span>
              </div>
              <h2 className="font-serif text-2xl sm:text-4xl font-extrabold text-[#2D0B0C] tracking-tight">
                Curated Value Combos
              </h2>
              <p className="text-xs sm:text-sm text-[#5C534E] mt-1.5 font-sans max-w-xl">
                Handpicked everyday kitchen &amp; digestive bundles with instant flat savings.
              </p>
            </div>
            <div className="hidden sm:flex items-center gap-2 text-xs font-semibold text-[#163728] bg-white/80 px-3.5 py-2 rounded-full border border-[#D4A64A]/30 shadow-2xs">
              <ShieldCheck className="w-4 h-4 text-emerald-600" />
              <span>100% Pure Hathras Origin • Free Shipping ₹500+</span>
            </div>
          </div>

          {/* 2-Column Rich Cards */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 sm:gap-8">
            {VALUE_FOR_MONEY_COMBOS.map((combo) => (
              <div
                key={combo.id}
                className={`group rounded-2xl bg-white overflow-hidden shadow-md hover:shadow-2xl transition-all duration-300 flex flex-col justify-between border ${
                  combo.isPopular
                    ? 'border-[#C8922A] ring-2 ring-[#C8922A]/20'
                    : 'border-[#E8DDD0]'
                }`}
              >
                <div>
                  {/* Full-Bleed Top Visual Banner */}
                  <div className="relative h-48 sm:h-56 w-full overflow-hidden bg-[#2D0B0C]">
                    <img
                      src={combo.image}
                      alt={combo.title}
                      className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-500 opacity-95"
                      loading="lazy"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/20 to-transparent" />

                    {/* Top-Left Discount Ribbon */}
                    <div className="absolute top-3.5 left-3.5 px-3.5 py-1 rounded-full bg-emerald-600 text-white text-[10.5px] font-extrabold uppercase tracking-wider shadow-lg">
                      {combo.discountRibbon}
                    </div>

                    {/* Top-Right Rating Pill */}
                    <div className="absolute top-3.5 right-3.5 px-2.5 py-1 rounded-full bg-white/95 backdrop-blur-xs text-[#2D0B0C] text-[11px] font-bold shadow-md flex items-center gap-1">
                      <span>⭐ {combo.rating}</span>
                      <span className="text-stone-400 font-normal">({combo.reviews})</span>
                    </div>

                    {/* Bottom Overlay Title */}
                    <div className="absolute bottom-3.5 left-4 right-4 flex items-end justify-between gap-2 text-white">
                      <div>
                        <span className="text-[10px] uppercase tracking-widest text-[#E6B747] font-bold block">
                          {combo.tagline}
                        </span>
                        <h3 className="font-serif text-xl sm:text-2xl font-extrabold leading-tight">
                          {combo.title}
                        </h3>
                      </div>
                      <span className="shrink-0 bg-white/20 backdrop-blur-md border border-white/30 text-white text-[10px] font-bold px-2.5 py-1 rounded-full">
                        {combo.items.length} Items
                      </span>
                    </div>
                  </div>

                  {/* Card Body */}
                  <div className="p-5 sm:p-6 space-y-4">
                    <p className="text-xs sm:text-[13px] text-[#5C534E] leading-relaxed">
                      {combo.subtitle}
                    </p>

                    {/* Item Pills Grid */}
                    <div>
                      <span className="text-[10px] uppercase font-extrabold tracking-wider text-[#8D1B1C] block mb-2">
                        What&apos;s Inside This Pack:
                      </span>
                      <div className="flex flex-wrap gap-1.5 sm:gap-2">
                        {combo.items.map((it, idx) => (
                          <span
                            key={idx}
                            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#FAF6F0] border border-[#E8DDD0] text-[11px] sm:text-xs font-medium text-[#2D0B0C]"
                          >
                            <Check className="w-3 h-3 text-emerald-600 shrink-0" strokeWidth={2.5} />
                            {it}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Sticky-Feel Footer CTA */}
                <div className="px-5 sm:px-6 py-4 bg-[#FAF6F0]/80 border-t border-[#E8DDD0] flex items-center justify-between gap-4">
                  <div>
                    <div className="flex items-baseline gap-2">
                      <span className="text-2xl sm:text-3xl font-extrabold text-[#8D1B1C]">
                        ₹{combo.price}
                      </span>
                      <span className="text-xs sm:text-sm text-stone-400 line-through">
                        ₹{combo.originalPrice}
                      </span>
                    </div>
                    <span className="inline-block text-[10.5px] font-bold text-emerald-700">
                      You save ₹{combo.saveAmount}/- instantly
                    </span>
                  </div>

                  <button
                    onClick={() => handleAddCombo(combo)}
                    className="px-5 sm:px-6 py-3 rounded-xl bg-[#8D1B1C] hover:bg-[#6c1415] text-white text-xs sm:text-[13px] font-bold uppercase tracking-wider shadow-lg hover:shadow-xl flex items-center gap-2 transition-all active:scale-95 cursor-pointer"
                  >
                    <ShoppingBag className="w-4 h-4" />
                    <span>Add Combo</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── SECTION 2: PREMIUM HATHRAS COMBOS (Luxury Royal Maroon & Gold) ── */}
      <section
        id="premium-combos"
        className="w-full py-12 sm:py-16 bg-gradient-to-b from-[#2D0B0C] via-[#3E0F12] to-[#240809] text-[#FAF6F0] relative overflow-hidden"
      >
        <div className="absolute -top-24 left-1/2 -translate-x-1/2 w-[540px] h-[220px] bg-[#E6B747]/10 blur-3xl pointer-events-none rounded-full" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          {/* Header */}
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8 sm:mb-10">
            <div className="text-left">
              <div className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-[#E6B747]/15 border border-[#E6B747]/40 text-[#E6B747] text-[10.5px] font-extrabold uppercase tracking-widest mb-2.5">
                <Crown className="w-3.5 h-3.5 text-[#E6B747]" />
                <span>Signature Collection • Full-Size Jars</span>
              </div>
              <h2 className="font-serif text-2xl sm:text-4xl font-extrabold text-white tracking-tight">
                Premium Hathras Combos
              </h2>
              <p className="text-xs sm:text-sm text-[#E8DDD0]/85 mt-1.5 font-sans max-w-xl">
                Generous 50gm &amp; 100gm packs crafted for connoisseurs of authentic Hathras Hing.
              </p>
            </div>
          </div>

          {/* 2-Column Luxury Cards */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 sm:gap-8">
            {PREMIUM_COMBOS.map((combo) => (
              <div
                key={combo.id}
                className={`group rounded-2xl overflow-hidden shadow-2xl transition-all duration-300 flex flex-col justify-between border backdrop-blur-sm ${
                  combo.isPopular
                    ? 'bg-white/[0.08] border-[#E6B747] ring-2 ring-[#E6B747]/30'
                    : 'bg-white/[0.05] border-[#E6B747]/35'
                }`}
              >
                <div>
                  {/* Full-Bleed Top Visual Banner */}
                  <div className="relative h-48 sm:h-56 w-full overflow-hidden bg-[#1D0708]">
                    <img
                      src={combo.image}
                      alt={combo.title}
                      className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-500 opacity-90"
                      loading="lazy"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#240809] via-black/25 to-transparent" />

                    {/* Top-Left Gold Ribbon */}
                    <div className="absolute top-3.5 left-3.5 px-3.5 py-1 rounded-full bg-gradient-to-r from-[#E6B747] to-[#C8922A] text-[#2D0B0C] text-[10.5px] font-extrabold uppercase tracking-wider shadow-lg">
                      {combo.discountRibbon}
                    </div>

                    {/* Top-Right Rating Pill */}
                    <div className="absolute top-3.5 right-3.5 px-2.5 py-1 rounded-full bg-black/60 backdrop-blur-xs border border-[#E6B747]/40 text-[#E6B747] text-[11px] font-bold shadow-md flex items-center gap-1">
                      <span>⭐ {combo.rating}</span>
                      <span className="text-white/60 font-normal">({combo.reviews})</span>
                    </div>

                    {/* Bottom Overlay Title */}
                    <div className="absolute bottom-3.5 left-4 right-4 flex items-end justify-between gap-2 text-white">
                      <div>
                        <span className="text-[10px] uppercase tracking-widest text-[#E6B747] font-bold block">
                          {combo.tagline}
                        </span>
                        <h3 className="font-serif text-xl sm:text-2xl font-extrabold leading-tight">
                          {combo.title}
                        </h3>
                      </div>
                      <span className="shrink-0 bg-[#E6B747] text-[#2D0B0C] text-[10px] font-extrabold px-2.5 py-1 rounded-full">
                        {combo.items.length} Packs
                      </span>
                    </div>
                  </div>

                  {/* Card Body */}
                  <div className="p-5 sm:p-6 space-y-4">
                    <p className="text-xs sm:text-[13px] text-[#E8DDD0]/85 leading-relaxed">
                      {combo.subtitle}
                    </p>

                    <div>
                      <span className="text-[10px] uppercase font-extrabold tracking-wider text-[#E6B747] block mb-2">
                        Included in this Royal Box:
                      </span>
                      <div className="flex flex-wrap gap-1.5 sm:gap-2">
                        {combo.items.map((it, idx) => (
                          <span
                            key={idx}
                            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-black/30 border border-[#E6B747]/25 text-[11px] sm:text-xs font-medium text-[#FAF6F0]"
                          >
                            <Sparkles className="w-3 h-3 text-[#E6B747] shrink-0" />
                            {it}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Footer CTA */}
                <div className="px-5 sm:px-6 py-4 bg-black/25 border-t border-white/10 flex items-center justify-between gap-4">
                  <div>
                    <div className="flex items-baseline gap-2">
                      <span className="text-2xl sm:text-3xl font-extrabold text-[#E6B747]">
                        ₹{combo.price}
                      </span>
                      <span className="text-xs sm:text-sm text-white/50 line-through">
                        ₹{combo.originalPrice}
                      </span>
                    </div>
                    <span className="inline-block text-[10.5px] font-semibold text-emerald-300">
                      Save ₹{combo.saveAmount}/- on bundle
                    </span>
                  </div>

                  <button
                    onClick={() => handleAddCombo(combo)}
                    className="px-5 sm:px-6 py-3 rounded-xl bg-gradient-to-r from-[#E6B747] to-[#C8922A] hover:from-[#f0c558] hover:to-[#d69e32] text-[#2D0B0C] text-xs sm:text-[13px] font-extrabold uppercase tracking-wider shadow-lg flex items-center gap-2 transition-all active:scale-95 cursor-pointer"
                  >
                    <ShoppingBag className="w-4 h-4" />
                    <span>Add Combo</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
