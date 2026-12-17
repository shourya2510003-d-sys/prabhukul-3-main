import React from 'react';
import { motion } from 'framer-motion';
import { ShoppingBag, Check, Crown, Tag, Sparkles } from 'lucide-react';
import { addToCart } from '../../services/cart';

// 1. Value For Money Combos (Simple, easy-to-understand)
const VALUE_COMBOS = [
  {
    id: 'combo-trial-pack',
    title: 'Trial Pack',
    subtitle: 'Best starter pack for first-time buyers',
    badge: 'FLAT ₹50 OFF',
    price: 205,
    originalPrice: 255,
    saveText: 'Save ₹50/- instantly',
    image: '/assets/images/products/combo-trial.png',
    items: [
      '25gm Select Hing',
      '50gm Hing Peda',
      '50gm Hing Goli',
    ],
    highlights: [
      '100% Pure Hathras Hing',
      'Great for post-meal digestion',
    ],
  },
  {
    id: 'combo-family-pack',
    title: 'Family Combo',
    subtitle: 'Complete 7-in-1 pack for the whole family',
    badge: 'FLAT ₹101 OFF • BESTSELLER',
    price: 394,
    originalPrice: 495,
    saveText: 'Save ₹101/- instantly',
    image: '/assets/images/products/combo-family.png',
    items: [
      '25gm Select Hing',
      '50gm Hing Peda',
      '50gm Hing Goli',
      '1gm Hing Dana',
      '50gm Pathar Hajam Churan',
      '50gm Mouth Freshner',
      '50gm Anardana',
    ],
    highlights: [],
  },
];

// 2. Premium Combos (Big packs)
const PREMIUM_COMBOS = [
  {
    id: 'combo-premium-499',
    title: 'Premium 4-Pack Combo',
    subtitle: 'Large 50gm & 100gm packs for daily kitchen use',
    badge: 'PREMIUM PACK',
    price: 499,
    originalPrice: 599,
    saveText: 'Save ₹100/-',
    image: '/assets/images/products/combo-premium-4.png',
    items: [
      '50gm Select Hing',
      '100gm Hing Goli',
      '100gm Hing Peda',
      '100gm Anardana',
    ],
  },
  {
    id: 'combo-premium-699',
    title: 'Grand 6-Pack Combo',
    subtitle: 'All ₹499 pack items + Pathar Hajam Churan & Pure Hing Dana',
    badge: 'MOST POPULAR • 6 ITEMS',
    price: 730,
    originalPrice: 880,
    saveText: 'Save ₹150/-',
    image: '/assets/images/products/combo-grand-6.png',
    items: [
      '50gm Select Hing',
      '100gm Hing Goli',
      '100gm Hing Peda',
      '100gm Anardana',
      '100gm Pathar Hajam Churan',
      '2gm Hing Dana',
    ],
  },
];

export function BudgetCombosSection() {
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
      <section className="w-full py-10 sm:py-14 bg-white border-y border-[#E8DDD0] relative overflow-hidden" id="value-combos">
        {/* Desktop / Laptop Background Video (Always On, Slow & 60% Opacity) */}
        <video
          src="/assets/videos/combos-desktop-bg.mp4"
          autoPlay
          loop
          muted
          playsInline
          preload="metadata"
          onLoadedMetadata={(e) => { e.currentTarget.playbackRate = 0.4; }}
          onCanPlay={(e) => {
            e.currentTarget.playbackRate = 0.4;
            e.currentTarget.play().catch(() => {});
          }}
          style={{ transform: 'translateZ(0)', willChange: 'transform' }}
          className="hidden md:block absolute inset-0 w-full h-full object-cover pointer-events-none z-0 opacity-60"
        />
        {/* Mobile Background Video (Always On, Slow & 60% Opacity) */}
        <video
          src="/assets/videos/combos-mobile-bg.mp4"
          autoPlay
          loop
          muted
          playsInline
          preload="metadata"
          onLoadedMetadata={(e) => { e.currentTarget.playbackRate = 0.4; }}
          onCanPlay={(e) => {
            e.currentTarget.playbackRate = 0.4;
            e.currentTarget.play().catch(() => {});
          }}
          style={{ transform: 'translateZ(0)', willChange: 'transform' }}
          className="md:hidden absolute inset-0 w-full h-full object-cover pointer-events-none z-0 opacity-60"
        />
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="text-center mb-7 sm:mb-9">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-100 text-emerald-800 text-[10.5px] font-bold uppercase tracking-wider mb-2">
              <Tag className="w-3.5 h-3.5" />
              Value For Money
            </span>
            <h2 className="font-serif text-2xl sm:text-4xl md:text-[40px] font-black tracking-tight text-[#2D0B0C]">
              Budget &amp; <span className="italic text-[#8D1B1C] underline decoration-[#E6B747]/70 decoration-2 underline-offset-4">Family Combos</span>
            </h2>
            <p className="text-xs sm:text-sm text-[#5C534E] mt-1">
              Start with our ₹255 Trial Pack or save ₹100/- on the Family Combo
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5 sm:gap-6">
            {VALUE_COMBOS.map((combo, idx) => (
              <motion.div
                key={combo.id}
                initial={{ opacity: 0, y: 48, scale: 0.96 }}
                whileInView={{ opacity: 1, y: 0, scale: 1 }}
                viewport={{ once: false, amount: 0.1 }}
                transition={{ duration: 0.55, delay: idx * 0.12, ease: [0.22, 1, 0.36, 1] }}
                className="bg-white rounded-2xl border-2 border-[#E6B747]/45 hover:border-[#D4A64A] shadow-sm hover:shadow-[0_14px_34px_rgba(212,166,74,0.28)] hover:-translate-y-1.5 transition-all duration-300 ease-out p-4 sm:p-5 flex flex-col justify-between"
              >
                <div>
                  {/* Top: Large 1:1 Image + Badge & Title */}
                  <div className="flex flex-col items-center text-center pb-4 border-b border-[#F2EAE0] gap-3">
                    <div className="w-full max-w-[240px] sm:max-w-[260px] aspect-square rounded-2xl overflow-hidden bg-[#FAF6F0] border border-[#E8DDD0] mx-auto shadow-xs">
                      <img
                        src={combo.image}
                        alt={combo.title}
                        className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
                        loading="lazy"
                      />
                    </div>
                    <div className="space-y-1">
                      <span className="inline-block px-2.5 py-0.5 rounded-full bg-emerald-700 text-white text-[9.5px] font-extrabold uppercase tracking-wider">
                        {combo.badge}
                      </span>
                      <h3 className="font-serif text-lg sm:text-xl font-bold text-[#2D0B0C] leading-tight">
                        {combo.title}
                      </h3>
                      <p className="text-xs text-[#5C534E]">{combo.subtitle}</p>
                    </div>
                  </div>

                  {/* Items List */}
                  <div className="py-3.5 text-left">
                    <p className="text-[10.5px] font-bold uppercase tracking-wider text-[#8D1B1C] mb-2">
                      What&apos;s inside ({combo.items.length} items):
                    </p>
                    <div className="grid grid-cols-2 gap-x-3 gap-y-1.5">
                      {combo.items.map((it, idx) => (
                        <div key={idx} className="flex items-center gap-1.5 text-xs text-[#2D0B0C]">
                          <Check className="w-3.5 h-3.5 text-emerald-600 shrink-0" strokeWidth={2.5} />
                          <span className="truncate">{it}</span>
                        </div>
                      ))}
                    </div>

                    {combo.highlights && combo.highlights.length > 0 && (
                      <div className="mt-3 pt-2.5 border-t border-dashed border-[#E8DDD0] flex flex-wrap gap-2">
                        {combo.highlights.map((h, i) => (
                          <span
                            key={i}
                            className="text-[10.5px] font-semibold text-emerald-800 bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 rounded-full"
                          >
                            ✓ {h}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                </div>

                {/* Bottom Price & Add Button */}
                <div className="pt-3 border-t border-[#F2EAE0] flex items-center justify-between gap-3">
                  <div className="text-left">
                    <div className="flex items-baseline gap-2">
                      <span className="text-2xl font-extrabold text-[#8D1B1C]">₹{combo.price}</span>
                      <span className="text-xs text-stone-400 line-through">₹{combo.originalPrice}</span>
                    </div>
                    <p className="text-[11px] font-bold text-emerald-700">{combo.saveText}</p>
                  </div>

                  <button
                    onClick={() => handleAddCombo(combo)}
                    className="px-5 py-2.5 rounded-xl bg-[#8D1B1C] hover:bg-[#6c1415] text-white text-xs font-bold uppercase tracking-wider shadow-md flex items-center gap-2 transition-all active:scale-95 cursor-pointer"
                  >
                    <ShoppingBag className="w-4 h-4" />
                    <span>Add Combo</span>
                  </button>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>
  );
}

export function PremiumCombosSection() {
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
      <section
        id="premium-combos"
        className="w-full py-10 sm:py-14 bg-[#FAF6F0] text-[#2D0B0C] relative overflow-hidden border-t border-[#E8DDD0]"
      >
        {/* Smooth Pentagon Texture Overlay */}
        <div
          aria-hidden="true"
          className="absolute inset-0 pointer-events-none z-[1] opacity-[0.06]"
          style={{
            backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='56' height='56' viewBox='0 0 56 56'%3E%3Cpolygon points='28,4 50,20 42,46 14,46 6,20' fill='none' stroke='%23C8922A' stroke-width='1.2'/%3E%3C/svg%3E")`,
            backgroundSize: '56px 56px'
          }}
        />
        {/* Desktop / Laptop Background Video (Always On, Slow & 60% Opacity) */}
        <video
          src="/assets/videos/combos-desktop-bg.mp4"
          autoPlay
          loop
          muted
          playsInline
          preload="metadata"
          onLoadedMetadata={(e) => { e.currentTarget.playbackRate = 0.4; }}
          onCanPlay={(e) => {
            e.currentTarget.playbackRate = 0.4;
            e.currentTarget.play().catch(() => {});
          }}
          style={{ transform: 'translateZ(0)', willChange: 'transform' }}
          className="hidden md:block absolute inset-0 w-full h-full object-cover pointer-events-none z-0 opacity-60"
        />
        {/* Mobile Background Video (Always On, Slow & 60% Opacity) */}
        <video
          src="/assets/videos/combos-mobile-bg.mp4"
          autoPlay
          loop
          muted
          playsInline
          preload="metadata"
          onLoadedMetadata={(e) => { e.currentTarget.playbackRate = 0.4; }}
          onCanPlay={(e) => {
            e.currentTarget.playbackRate = 0.4;
            e.currentTarget.play().catch(() => {});
          }}
          style={{ transform: 'translateZ(0)', willChange: 'transform' }}
          className="md:hidden absolute inset-0 w-full h-full object-cover pointer-events-none z-0 opacity-60"
        />
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="text-center mb-7 sm:mb-9">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#E6B747]/15 border border-[#E6B747]/40 text-[#E6B747] text-[10.5px] font-bold uppercase tracking-wider mb-2">
              <Crown className="w-3.5 h-3.5" />
              Premium Packs
            </span>
            <h2 className="font-serif text-2xl sm:text-4xl md:text-[40px] font-black tracking-tight text-[#2D0B0C]">
              Premium <span className="italic text-[#8D1B1C] underline decoration-[#E6B747]/70 decoration-2 underline-offset-4">Hathras Combos</span>
            </h2>
            <p className="text-xs sm:text-sm text-[#5C534E] mt-1">
              Full-size 50gm &amp; 100gm jars for your monthly kitchen stock
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5 sm:gap-6">
            {PREMIUM_COMBOS.map((combo, idx) => (
              <motion.div
                key={combo.id}
                initial={{ opacity: 0, y: 48, scale: 0.96 }}
                whileInView={{ opacity: 1, y: 0, scale: 1 }}
                viewport={{ once: false, amount: 0.1 }}
                transition={{ duration: 0.55, delay: idx * 0.12, ease: [0.22, 1, 0.36, 1] }}
                className="bg-white/95 rounded-2xl border-2 border-[#E6B747]/60 hover:border-[#D4A64A] shadow-md hover:shadow-[0_14px_36px_rgba(212,166,74,0.28)] hover:-translate-y-1.5 transition-all duration-300 ease-out p-4 sm:p-5 flex flex-col justify-between"
              >
                <div>
                  {/* Top: Large 1:1 Image + Badge & Title */}
                  <div className="flex flex-col items-center text-center pb-4 border-b border-white/10 gap-3">
                    <div className="w-full max-w-[240px] sm:max-w-[260px] aspect-square rounded-2xl overflow-hidden bg-black/25 border border-[#E6B747]/30 mx-auto shadow-md">
                      <img
                        src={combo.image}
                        alt={combo.title}
                        className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
                        loading="lazy"
                      />
                    </div>
                    <div className="space-y-1">
                      <span className="inline-block px-2.5 py-0.5 rounded-full bg-[#E6B747] text-[#2D0B0C] text-[9.5px] font-extrabold uppercase tracking-wider">
                        {combo.badge}
                      </span>
                      <h3 className="font-serif text-lg sm:text-xl font-bold text-[#2D0B0C] leading-tight">
                        {combo.title}
                      </h3>
                      <p className="text-xs text-[#5C534E]">{combo.subtitle}</p>
                    </div>
                  </div>

                  {/* Items List */}
                  <div className="py-3.5 text-left">
                    <p className="text-[10.5px] font-bold uppercase tracking-wider text-[#8D1B1C] mb-2">
                      What&apos;s inside ({combo.items.length} items):
                    </p>
                    <div className="grid grid-cols-2 gap-x-3 gap-y-1.5">
                      {combo.items.map((it, idx) => (
                        <div key={idx} className="flex items-center gap-1.5 text-xs text-[#2D0B0C]">
                          <Sparkles className="w-3 h-3 text-[#C8922A] shrink-0" />
                          <span className="truncate">{it}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Bottom Price & Add Button */}
                <div className="pt-3 border-t border-[#F2EAE0] flex items-center justify-between gap-3">
                  <div className="text-left">
                    <div className="flex items-baseline gap-2">
                      <span className="text-2xl font-extrabold text-[#2D0B0C]">₹{combo.price}</span>
                      <span className="text-xs text-gray-400 line-through">₹{combo.originalPrice}</span>
                    </div>
                    <p className="text-[11px] font-bold text-emerald-700">{combo.saveText}</p>
                  </div>

                  <button
                    onClick={() => handleAddCombo(combo)}
                    className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#E6B747] to-[#C8922A] hover:from-[#f0c558] hover:to-[#d69e32] text-[#2D0B0C] text-xs font-extrabold uppercase tracking-wider shadow-lg flex items-center gap-2 transition-all active:scale-95 cursor-pointer"
                  >
                    <ShoppingBag className="w-4 h-4" />
                    <span>Add Combo</span>
                  </button>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>
  );
}

export default function ValueCombosSection() {
  return (
    <>
      <BudgetCombosSection />
      <PremiumCombosSection />
    </>
  );
}
