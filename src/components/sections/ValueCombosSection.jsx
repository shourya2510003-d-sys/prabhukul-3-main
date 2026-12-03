import React from 'react';
import { Sparkles, ShoppingBag, Check, Crown, Flame, Tag } from 'lucide-react';
import { addToCart } from '../../services/cart';

// 1. Value For Money Combos (Combos 3 & 4)
const VALUE_FOR_MONEY_COMBOS = [
  {
    id: 'combo-trial-pack',
    title: 'Trial Pack',
    subtitle: '25gm Select Hing + 50gm Hing Peda + 50gm Hing Goli',
    badge: 'FLAT ₹50 OFF • TRIAL PACK',
    price: 255,
    originalPrice: 305,
    saveText: 'Flat ₹50/- OFF',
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
    subtitle: 'Complete 7-in-1 daily kitchen & digestive pack for the whole family',
    badge: 'FLAT ₹100 OFF • FAMILY COMBO',
    price: 499,
    originalPrice: 599,
    saveText: 'Flat ₹100/- OFF',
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
    subtitle: '50gm Select Hing + 100gm Hing Goli + 100gm Hing Peda + 100gm Anardana',
    badge: 'PREMIUM • 4-PACK',
    price: 499,
    originalPrice: 599,
    rating: 4.9,
    reviews: 165,
    image: '/assets/images/super-compound-hing.png',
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
    subtitle: 'All 499/- Pack items + 100gm Pathar Hajam Churan & 2gm Pure Hing Dana',
    badge: 'ROYAL EDITION • 6-PACK',
    price: 699,
    originalPrice: 849,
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
      {/* ── SECTION 1: VALUE FOR MONEY COMBOS (Trial Pack & Family Combo) ── */}
      <section className="w-full py-10 sm:py-14 bg-[#FAF6F0] border-y border-[#E8DDD0] relative overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          {/* Header */}
          <div className="text-center max-w-2xl mx-auto mb-7 sm:mb-10">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-800 text-[10.5px] font-bold uppercase tracking-wider mb-2.5">
              <Tag className="w-3.5 h-3.5 text-emerald-600" />
              <span>Value For Money • Flat Discounts</span>
            </div>
            <h2 className="font-serif text-2xl sm:text-3xl lg:text-4xl font-extrabold text-[#2D0B0C] tracking-tight">
              Value For Money Combos
            </h2>
            <p className="text-xs sm:text-sm text-[#5C534E] mt-1.5 font-sans">
              Start with our ₹255 Trial Pack or save Flat ₹100/- on the 7-item Family Combo.
            </p>
          </div>

          {/* 2-Column Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5 sm:gap-6 max-w-5xl mx-auto">
            {VALUE_FOR_MONEY_COMBOS.map((combo) => (
              <div
                key={combo.id}
                className={`rounded-2xl border bg-white p-4 sm:p-6 shadow-sm hover:shadow-xl transition-all duration-300 relative flex flex-col justify-between ${
                  combo.isPopular
                    ? 'border-[#C8922A] ring-1 ring-[#C8922A]/30'
                    : 'border-[#E8DDD0]'
                }`}
              >
                <div>
                  {/* Top Badge + Rating */}
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <span className="px-3 py-1 rounded-full bg-emerald-700 text-white text-[9.5px] font-extrabold uppercase tracking-wider shadow-xs">
                      {combo.badge}
                    </span>
                    <span className="text-xs text-[#C8922A] font-bold flex items-center gap-1">
                      ⭐ {combo.rating}{' '}
                      <span className="text-stone-400 font-normal">({combo.reviews})</span>
                    </span>
                  </div>

                  {/* Image Preview */}
                  <div className="relative w-full h-32 sm:h-40 rounded-xl overflow-hidden bg-gradient-to-b from-[#FAF6F0] to-white border border-[#E8DDD0] flex items-center justify-center p-2.5 mb-3">
                    <img
                      src={combo.image}
                      alt={combo.title}
                      className="w-full h-full object-contain filter drop-shadow-md hover:scale-105 transition-transform duration-300"
                      loading="lazy"
                    />
                    <span className="absolute bottom-2 right-2 bg-black/65 backdrop-blur-xs text-white text-[9.5px] px-2.5 py-0.5 rounded-full font-semibold">
                      {combo.items.length} Products
                    </span>
                  </div>

                  <h3 className="font-serif text-lg sm:text-xl font-bold text-[#2D0B0C] leading-snug">
                    {combo.title}
                  </h3>
                  <p className="text-xs text-[#5C534E] leading-relaxed mt-1 mb-3">
                    {combo.subtitle}
                  </p>

                  {/* Items Chips */}
                  <div className="bg-[#FAF6F0] rounded-xl p-3 border border-[#E8DDD0]/70 mb-4">
                    <span className="text-[10px] uppercase font-bold tracking-wider text-[#8D1B1C] block mb-2">
                      What&apos;s inside ({combo.items.length} items):
                    </span>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                      {combo.items.map((it, idx) => (
                        <div key={idx} className="flex items-center gap-1.5 text-[11.5px] text-[#3E0F12]">
                          <Check className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                          <span>{it}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Price + CTA */}
                <div className="pt-3 border-t border-[#F0E6D8] flex items-center justify-between gap-3">
                  <div>
                    <div className="flex items-baseline gap-2">
                      <span className="text-xl sm:text-2xl font-extrabold text-[#8D1B1C]">
                        ₹{combo.price}
                      </span>
                      <span className="text-xs text-stone-400 line-through">
                        ₹{combo.originalPrice}
                      </span>
                    </div>
                    <p className="text-[10.5px] text-emerald-700 font-bold">
                      {combo.saveText}
                    </p>
                  </div>

                  <button
                    onClick={() => handleAddCombo(combo)}
                    className="px-4 sm:px-5 py-2.5 rounded-xl bg-[#8D1B1C] hover:bg-[#6c1415] text-white text-xs font-bold uppercase tracking-wider shadow-md flex items-center gap-2 transition-all active:scale-95 cursor-pointer"
                  >
                    <ShoppingBag className="w-4 h-4" />
                    <span>Add Combo</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── SECTION 2: PREMIUM COMBOS (Royal 499 & Grand 699) ── */}
      <section
        id="premium-combos"
        className="w-full py-10 sm:py-16 bg-gradient-to-b from-[#2D0B0C] via-[#3E0F12] to-[#240809] text-[#FAF6F0] relative overflow-hidden"
      >
        {/* Subtle Gold Glow */}
        <div className="absolute -top-24 left-1/2 -translate-x-1/2 w-[500px] h-[200px] bg-[#E6B747]/10 blur-3xl pointer-events-none rounded-full" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          {/* Header */}
          <div className="text-center max-w-2xl mx-auto mb-7 sm:mb-10">
            <div className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-[#E6B747]/15 border border-[#E6B747]/40 text-[#E6B747] text-[10.5px] font-bold uppercase tracking-wider mb-2.5">
              <Crown className="w-3.5 h-3.5 text-[#E6B747]" />
              <span>Signature Collection • Full-Size Jars</span>
            </div>
            <h2 className="font-serif text-2xl sm:text-3xl lg:text-4xl font-extrabold text-white tracking-tight">
              Premium Hathras Combos
            </h2>
            <p className="text-xs sm:text-sm text-[#E8DDD0]/85 mt-1.5 font-sans">
              Generous 50gm &amp; 100gm packs crafted for connoisseurs of authentic Hathras Hing.
            </p>
          </div>

          {/* 2-Column Luxury Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5 sm:gap-6 max-w-5xl mx-auto">
            {PREMIUM_COMBOS.map((combo) => (
              <div
                key={combo.id}
                className={`rounded-2xl border p-4 sm:p-6 shadow-xl transition-all duration-300 relative flex flex-col justify-between backdrop-blur-sm ${
                  combo.isPopular
                    ? 'bg-white/[0.08] border-[#E6B747] ring-1 ring-[#E6B747]/40'
                    : 'bg-white/[0.05] border-[#E6B747]/30'
                }`}
              >
                <div>
                  {/* Top Badge + Rating */}
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <span className="px-3 py-1 rounded-full bg-gradient-to-r from-[#E6B747] to-[#C8922A] text-[#2D0B0C] text-[9.5px] font-extrabold uppercase tracking-wider shadow-xs">
                      {combo.badge}
                    </span>
                    <span className="text-xs text-[#E6B747] font-bold flex items-center gap-1">
                      ⭐ {combo.rating}{' '}
                      <span className="text-white/60 font-normal">({combo.reviews})</span>
                    </span>
                  </div>

                  {/* Image Preview */}
                  <div className="relative w-full h-32 sm:h-40 rounded-xl overflow-hidden bg-gradient-to-b from-white/10 to-black/20 border border-[#E6B747]/25 flex items-center justify-center p-2.5 mb-3">
                    <img
                      src={combo.image}
                      alt={combo.title}
                      className="w-full h-full object-contain filter drop-shadow-lg hover:scale-105 transition-transform duration-300"
                      loading="lazy"
                    />
                    <span className="absolute bottom-2 right-2 bg-[#E6B747] text-[#2D0B0C] text-[9.5px] px-2.5 py-0.5 rounded-full font-extrabold">
                      {combo.items.length} Premium Packs
                    </span>
                  </div>

                  <h3 className="font-serif text-lg sm:text-xl font-bold text-white leading-snug">
                    {combo.title}
                  </h3>
                  <p className="text-xs text-[#E8DDD0]/80 leading-relaxed mt-1 mb-3">
                    {combo.subtitle}
                  </p>

                  {/* Items List */}
                  <div className="bg-black/25 rounded-xl p-3 border border-[#E6B747]/20 mb-4">
                    <span className="text-[10px] uppercase font-bold tracking-wider text-[#E6B747] block mb-2">
                      Included in this Royal Box:
                    </span>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                      {combo.items.map((it, idx) => (
                        <div key={idx} className="flex items-center gap-1.5 text-[11.5px] text-[#FAF6F0]">
                          <Sparkles className="w-3 h-3 text-[#E6B747] shrink-0" />
                          <span>{it}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Price + CTA */}
                <div className="pt-3 border-t border-white/10 flex items-center justify-between gap-3">
                  <div>
                    <div className="flex items-baseline gap-2">
                      <span className="text-xl sm:text-2xl font-extrabold text-[#E6B747]">
                        ₹{combo.price}
                      </span>
                      <span className="text-xs text-white/50 line-through">
                        ₹{combo.originalPrice}
                      </span>
                    </div>
                    <p className="text-[10.5px] text-emerald-300 font-semibold">
                      Save ₹{combo.originalPrice - combo.price} on bundle
                    </p>
                  </div>

                  <button
                    onClick={() => handleAddCombo(combo)}
                    className="px-4 sm:px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#E6B747] to-[#C8922A] hover:from-[#f0c558] hover:to-[#d69e32] text-[#2D0B0C] text-xs font-extrabold uppercase tracking-wider shadow-lg flex items-center gap-2 transition-all active:scale-95 cursor-pointer"
                  >
                    <ShoppingBag className="w-4 h-4" />
                    <span>Add Combo</span>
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
