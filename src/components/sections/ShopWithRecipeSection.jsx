import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ChefHat } from 'lucide-react';

const RECIPES = [
  {
    id: 'dal-tadka',
    title: 'Dal Tadka & Moong Dal',
    image: '/assets/images/recipes/dal-tadka.jpg',
    imgClass: 'object-cover object-center scale-105',
    hingUsed: 'Select Hing',
    link: '/product/select-hing-granular-powder-100-gm',
  },
  {
    id: 'sambar-rasam',
    title: 'Sambar & Rasam',
    image: '/assets/images/recipes/sambar.jpg',
    imgClass: 'object-cover object-[50%_75%]',
    hingUsed: 'Pure Hing Dana',
    link: '/product/pure-hing-dana-10-gm',
  },
  {
    id: 'sabzi-kadhi',
    title: 'Aloo Sabzi & Kadhi',
    image: '/assets/images/recipes/aloo-sabzi.jpg',
    imgClass: 'object-cover object-center',
    hingUsed: 'Special Compound Hing',
    link: '/product/special-compound-hing-powder-25-gm',
  },
  {
    id: 'achar-chutney',
    title: 'Achar & Chutneys',
    image: '/assets/images/recipes/achar.jpg',
    imgClass: 'object-cover object-center',
    hingUsed: 'Premium Hing Goli',
    link: '/product/premium-hing-goli-pellets-100-gm',
  },
];

export default function ShopWithRecipeSection() {
  return (
    <section
      id="shop-with-recipe"
      className="py-14 sm:py-20 px-4 sm:px-6 lg:px-8 bg-[#FAF6F0] border-t border-[#D4A64A]/20"
    >
      <div className="max-w-6xl mx-auto space-y-12">
        <div className="text-center space-y-2">
          <span className="inline-flex items-center gap-1.5 text-[10px] sm:text-xs font-bold uppercase tracking-[0.2em] text-[#8D1B1C]">
            <ChefHat className="w-4 h-4 text-[#C8922A]" />
            Shop With Recipe
          </span>
          <h2 className="font-serif text-2xl sm:text-4xl font-bold text-[#2D0B0C]">
            Cook Authentic Indian Dishes
          </h2>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-8 sm:gap-10">
          {RECIPES.map((r) => (
            <Link
              key={r.id}
              to={r.link}
              className="group flex flex-col items-center text-center space-y-4"
            >
              <div className="w-36 h-36 sm:w-44 sm:h-44 rounded-full ring-4 ring-[#D4A64A]/45 group-hover:ring-[#8D1B1C] shadow-lg group-hover:shadow-2xl overflow-hidden bg-white transition-all duration-300 group-hover:-translate-y-1.5">
                <img
                  loading="lazy"
                  decoding="async"
                  src={r.image}
                  alt={r.title}
                  className={`w-full h-full transition-transform duration-500 group-hover:scale-110 ${r.imgClass}`}
                />
              </div>

              <div className="space-y-1.5">
                <h3 className="font-serif text-base sm:text-lg font-bold text-[#2D0B0C] group-hover:text-[#8D1B1C] transition-colors">
                  {r.title}
                </h3>
                <span className="inline-flex items-center gap-1 px-3 sm:px-4 py-1.5 rounded-full bg-white border border-[#D4A64A]/40 group-hover:bg-[#8D1B1C] group-hover:text-white group-hover:border-[#8D1B1C] text-[#8D1B1C] text-[10px] sm:text-xs font-bold whitespace-nowrap transition-colors shadow-xs">
                  <span>Shop {r.hingUsed}</span>
                  <ArrowRight className="w-3 h-3 shrink-0" />
                </span>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
