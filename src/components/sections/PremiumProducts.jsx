import React, { useRef } from 'react';
import { Link } from 'react-router-dom';
import { ChevronLeft, ChevronRight, ArrowRightCircle } from 'lucide-react';
import { categories } from '../../data/homeData';

export default function PremiumProducts() {
  const scrollRef = useRef(null);

  const scroll = (dir) => {
    if (!scrollRef.current) return;
    scrollRef.current.scrollBy({ left: dir * 280, behavior: 'smooth' });
  };

  const items = categories.map((cat) => ({
    ...cat,
    countLabel:
      cat.name === 'Hing'
        ? '12 Products'
        : cat.name === 'Digestive'
        ? '8 Products'
        : cat.name === 'Hing Dana'
        ? '5 Products'
        : cat.name === 'Tea'
        ? '4 Products'
        : '30+ Products',
  }));

  return (
    <section className="w-full py-10 sm:py-14 bg-[#FAF6F0] relative overflow-hidden" id="premium-products">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <h2 className="font-serif text-2xl sm:text-3xl font-extrabold text-[#2D0B0C] text-center mb-7 sm:mb-9">
          Premium Products
        </h2>

        <div className="relative">
          {/* Left Arrow */}
          <button
            type="button"
            onClick={() => scroll(-1)}
            aria-label="Previous categories"
            className="hidden md:flex items-center justify-center w-8 h-8 rounded-full bg-[#8D1B1C] text-white shadow-md hover:bg-[#6c1415] absolute -left-3 top-[40%] -translate-y-1/2 z-10 cursor-pointer"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>

          {/* Horizontal Cards */}
          <div
            ref={scrollRef}
            className="flex md:grid md:grid-cols-5 gap-4 sm:gap-5 overflow-x-auto md:overflow-visible snap-x snap-mandatory scrollbar-none pb-2 -mx-4 px-4 md:mx-0 md:px-0"
          >
            {items.map((cat) => (
              <Link
                key={cat.id}
                to={cat.slug}
                className="group shrink-0 w-[44vw] sm:w-[200px] md:w-auto snap-center flex flex-col items-center text-center"
              >
                <div className="w-full aspect-square rounded-2xl overflow-hidden bg-white border border-[#E8DDD0] shadow-xs group-hover:shadow-lg group-hover:border-[#D4A64A] transition-all duration-300">
                  <img
                    src={cat.image}
                    alt={cat.name}
                    loading="lazy"
                    decoding="async"
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                </div>
                <h3 className="mt-3 text-sm sm:text-[15px] font-bold text-[#2D0B0C] group-hover:text-[#8D1B1C] flex items-center justify-center gap-1 transition-colors">
                  <span>{cat.name}</span>
                  <ArrowRightCircle className="w-3.5 h-3.5 opacity-0 group-hover:opacity-100 transition-opacity text-[#8D1B1C]" />
                </h3>
                <p className="text-[11px] text-[#5C534E] mt-0.5">{cat.countLabel}</p>
              </Link>
            ))}
          </div>

          {/* Right Arrow */}
          <button
            type="button"
            onClick={() => scroll(1)}
            aria-label="Next categories"
            className="hidden md:flex items-center justify-center w-8 h-8 rounded-full bg-[#8D1B1C] text-white shadow-md hover:bg-[#6c1415] absolute -right-3 top-[40%] -translate-y-1/2 z-10 cursor-pointer"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>

        {/* View All Button */}
        <div className="mt-7 text-center">
          <Link
            to="/shop"
            className="inline-block px-6 py-2 rounded-md border border-[#2D0B0C]/40 text-xs font-bold text-[#2D0B0C] hover:bg-[#8D1B1C] hover:text-white hover:border-[#8D1B1C] transition-colors"
          >
            View All
          </Link>
        </div>
      </div>
    </section>
  );
}
