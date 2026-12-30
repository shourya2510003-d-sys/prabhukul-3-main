import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ChefHat } from 'lucide-react';

const RECIPES = [
  {
    id: 'dal-tadka',
    title: 'Dal Tadka & Moong Dal',
    image: '/assets/images/cat-hing.jpg',
    hingUsed: 'Select Hing (Granular / Powder)',
    tip: 'Add a pinch of Select Hing to warm ghee with cumin seeds and dried red chillies, then pour over hot dal.',
    link: '/shop?category=Hing',
    badge: 'Everyday Favourite',
  },
  {
    id: 'sambar-rasam',
    title: 'South Indian Sambar & Rasam',
    image: '/assets/images/cat-hing-dana.jpg',
    hingUsed: 'Pure Hing Dana',
    tip: 'Dissolve a tiny crystal of Pure Hing Dana in warm water or temper with mustard seeds and curry leaves.',
    link: '/shop?category=Hing',
    badge: 'Authentic Aroma',
  },
  {
    id: 'sabzi-kadhi',
    title: 'Aloo Sabzi, Kadhi & Kachori',
    image: '/assets/images/about-hing-1.jpg',
    hingUsed: 'Special Compound Hing Powder',
    tip: 'A quick pinch in hot oil elevates potato curries, besan kadhi, and festive kachori fillings.',
    link: '/shop?category=Hing',
    badge: 'Kitchen Essential',
  },
  {
    id: 'achar-chutney',
    title: 'Homemade Achar & Chutneys',
    image: '/assets/images/cat-digestive.jpg',
    hingUsed: 'Premium Hing Goli / Anardana',
    tip: 'Blend crushed Hing with mustard oil, mango, or Anardana for long-lasting traditional Indian pickles.',
    link: '/shop?category=Hing',
    badge: 'Heritage Recipe',
  },
];

export default function ShopWithRecipeSection() {
  return (
    <section
      id="shop-with-recipe"
      className="py-12 sm:py-16 px-4 sm:px-6 lg:px-8 bg-gradient-to-b from-[#FAF6F0] to-white border-t border-[#D4A64A]/20"
    >
      <div className="max-w-7xl mx-auto space-y-8">
        <div className="text-center space-y-2">
          <span className="inline-flex items-center gap-1.5 text-[10px] sm:text-xs font-bold uppercase tracking-[0.2em] text-[#8D1B1C]">
            <ChefHat className="w-4 h-4 text-[#C8922A]" />
            Shop With Recipe
          </span>
          <h2 className="font-serif text-2xl sm:text-4xl font-bold text-[#2D0B0C]">
            Cook Authentic Indian Dishes
          </h2>
          <p className="font-sans text-xs sm:text-sm text-[#5C534E] max-w-2xl mx-auto">
            Pick your favourite dish and shop the exact Prabhukul Hing &amp; spice crafted for its authentic flavour.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {RECIPES.map((r) => (
            <div
              key={r.id}
              className="group bg-white rounded-2xl border border-[#D4A64A]/30 shadow-sm hover:shadow-xl hover:border-[#D4A64A] hover:-translate-y-1 transition-all duration-300 overflow-hidden flex flex-col justify-between"
            >
              <div>
                <div className="relative aspect-[16/10] w-full bg-[#FAF6F0] overflow-hidden">
                  <img
                    loading="lazy"
                    decoding="async"
                    src={r.image}
                    alt={r.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <span className="absolute top-3 left-3 px-2.5 py-0.5 rounded-full bg-[#8D1B1C]/90 text-white text-[10px] font-bold uppercase tracking-wider backdrop-blur-xs">
                    {r.badge}
                  </span>
                </div>

                <div className="p-4 sm:p-5 space-y-2">
                  <h3 className="font-serif text-lg font-bold text-[#2D0B0C] leading-snug group-hover:text-[#8D1B1C] transition-colors">
                    {r.title}
                  </h3>
                  <p className="text-xs text-[#5C534E] leading-relaxed">
                    {r.tip}
                  </p>
                </div>
              </div>

              <div className="px-4 sm:px-5 pb-5 pt-3 border-t border-[#F0E6D8] space-y-2.5">
                <p className="text-[11px] text-[#2D0B0C]">
                  <span className="font-semibold text-[#5C534E]">Use: </span>
                  <span className="font-bold text-[#8D1B1C]">{r.hingUsed}</span>
                </p>
                <Link
                  to={r.link}
                  className="w-full py-2.5 px-3 rounded-xl bg-[#8D1B1C] hover:bg-[#6c1415] text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 transition-colors shadow-xs"
                >
                  <span>Shop Ingredient</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
