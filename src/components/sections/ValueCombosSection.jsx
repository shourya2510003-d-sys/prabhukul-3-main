import React from 'react';
import { Link } from 'react-router-dom';
import { Sparkles, ShoppingBag, Check, ShieldCheck, Flame } from 'lucide-react';
import { addToCart } from '../../services/cart';

// Curated High-Converting Value Combos
const VALUE_COMBOS = [
  {
    id: 'combo-kitchen-trio',
    title: 'Grand Kitchen Trio Pack',
    subtitle: 'Pure Hathras Hing (100g) + Hing Peda (200g) + Royal Diamond Tea (250g)',
    badge: '15% SAVE • BEST VALUE',
    price: 699,
    originalPrice: 825,
    rating: 4.9,
    reviews: 142,
    image: '/assets/images/super-compound-hing.png',
    items: ['100g Pure Hathras Hing', '200g Digestive Hing Peda', '250g Royal Diamond Tea'],
    isPopular: true
  },
  {
    id: 'combo-digestive-care',
    title: 'Daily Digestive Wellness Box',
    subtitle: 'Hing Goli (200g) + Pathar Hajam Churan (150g) + Khatta Meetha Anardana (200g)',
    badge: '18% OFF • FAMILY HEALTH',
    price: 499,
    originalPrice: 610,
    rating: 4.8,
    reviews: 98,
    image: '/assets/images/about-digestives.jpg',
    items: ['200g Hing Goli (Digestive)', '150g Pathar Hajam Churan', '200g Anardana Goli'],
    isPopular: false
  }
];

export default function ValueCombosSection() {
  const handleAddCombo = (combo) => {
    // Add representative combo item to cart
    addToCart({
      id: combo.id,
      title: combo.title,
      price: combo.price,
      originalPrice: combo.originalPrice,
      image: combo.image,
      category: 'Combo Pack',
      stock: 50
    }, 1);
    window.dispatchEvent(new CustomEvent('pk_open_cart_drawer'));
  };

  return (
    <section className="w-full py-12 lg:py-18 bg-[#FAF6F0] border-y border-[#E8DDD0] relative overflow-hidden" id="value-combos">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        
        {/* Section Header */}
        <div className="text-center max-w-2xl mx-auto mb-8 sm:mb-12">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#8D1B1C]/8 border border-[#D4A64A]/30 text-[#8D1B1C] text-[10.5px] font-bold uppercase tracking-wider mb-2.5">
            <Flame className="w-3.5 h-3.5 text-[#E6B747]" />
            <span>High-Value Family Bundles</span>
          </div>
          <h2 className="font-serif text-2xl sm:text-3xl lg:text-4xl font-extrabold text-[#2D0B0C] tracking-tight">
            Curated Value Combos
          </h2>
          <p className="text-xs sm:text-sm text-[#5C534E] mt-2 font-sans">
            Save up to 18% with our handpicked family kitchen &amp; digestive bundles.
          </p>
        </div>

        {/* Mobile: 1-Column Responsive Cards / Desktop: 2-Columns */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-5xl mx-auto">
          {VALUE_COMBOS.map((combo) => (
            <div 
              key={combo.id}
              className={`rounded-2xl border bg-white p-5 sm:p-6 shadow-md hover:shadow-xl transition-all duration-300 relative flex flex-col justify-between ${
                combo.isPopular ? 'border-[#C8922A] ring-1 ring-[#C8922A]/30' : 'border-[#E8DDD0]'
              }`}
            >
              {/* Badge */}
              <div className="flex items-center justify-between gap-2 mb-3">
                <span className="px-3 py-1 rounded-full bg-[#8D1B1C] text-[#FAF6F0] text-[9.5px] font-extrabold uppercase tracking-wider shadow-xs">
                  {combo.badge}
                </span>
                <span className="text-xs text-[#C8922A] font-bold flex items-center gap-1">
                  ⭐ {combo.rating} <span className="text-stone-400 font-normal">({combo.reviews})</span>
                </span>
              </div>

              {/* Combo Info */}
              <div className="space-y-3">
                {/* Combo Image Preview Banner */}
                <div className="relative w-full h-36 sm:h-44 rounded-xl overflow-hidden bg-gradient-to-b from-[#FAF6F0] to-white border border-[#E8DDD0] flex items-center justify-center p-3">
                  <img
                    src={combo.image}
                    alt={combo.title}
                    className="w-full h-full object-contain filter drop-shadow-md hover:scale-105 transition-transform duration-300"
                    loading="lazy"
                  />
                  <span className="absolute bottom-2 right-2 bg-black/60 backdrop-blur-xs text-white text-[9px] px-2 py-0.5 rounded-full font-medium">
                    {combo.items.length} Products Pack
                  </span>
                </div>

                <h3 className="font-serif text-lg sm:text-xl font-bold text-[#2D0B0C] leading-snug">
                  {combo.title}
                </h3>
                <p className="text-xs text-[#5C534E] leading-relaxed">
                  {combo.subtitle}
                </p>

                {/* Items Included List */}
                <div className="bg-[#FAF6F0] rounded-xl p-3 border border-[#E8DDD0]/60 space-y-1.5">
                  <span className="text-[10px] uppercase font-bold tracking-wider text-[#8D1B1C] block">
                    What&apos;s inside:
                  </span>
                  {combo.items.map((it, idx) => (
                    <div key={idx} className="flex items-center gap-2 text-xs text-[#3E0F12]">
                      <Check className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                      <span>{it}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Pricing & Add to Cart */}
              <div className="mt-5 pt-4 border-t border-[#E8DDD0] flex items-center justify-between gap-4">
                <div>
                  <div className="flex items-baseline gap-2">
                    <span className="font-sans text-xl sm:text-2xl font-black text-[#8D1B1C]">
                      ₹{combo.price}
                    </span>
                    <span className="text-xs text-stone-400 line-through">
                      ₹{combo.originalPrice}
                    </span>
                  </div>
                  <span className="text-[10px] text-emerald-700 font-bold block">
                    Save ₹{combo.originalPrice - combo.price} instantly
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() => handleAddCombo(combo)}
                  className="px-5 py-2.5 rounded-xl bg-[#8D1B1C] hover:bg-[#6E1415] active:scale-95 text-white text-xs font-bold uppercase tracking-wider transition-all shadow-md flex items-center gap-1.5 shrink-0"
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
  );
}
