import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ChevronLeft, ChevronRight, ArrowRightCircle } from 'lucide-react';
import { getProducts } from '../../services/db';
import { bestSellerIds } from '../../data/homeData';

export default function PremiumProducts() {
  const [products, setProducts] = useState([]);
  const scrollRef = useRef(null);

  useEffect(() => {
    const all = getProducts();
    const curated = bestSellerIds
      .map((id) => all.find((p) => p.id === id))
      .filter(Boolean);
    setProducts(curated.length > 0 ? curated : all.slice(0, 6));
  }, []);

  const scroll = (dir) => {
    if (!scrollRef.current) return;
    scrollRef.current.scrollBy({ left: dir * 280, behavior: 'smooth' });
  };

  if (products.length === 0) return null;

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
            aria-label="Previous premium products"
            className="hidden md:flex items-center justify-center w-8 h-8 rounded-full bg-[#8D1B1C] text-white shadow-md hover:bg-[#6c1415] absolute -left-3 top-[40%] -translate-y-1/2 z-10 cursor-pointer"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>

          {/* Horizontal Cards */}
          <div
            ref={scrollRef}
            className="flex gap-4 sm:gap-5 overflow-x-auto snap-x snap-mandatory scrollbar-none pb-2 -mx-4 px-4 md:mx-0 md:px-0"
          >
            {products.map((product) => (
              <Link
                key={product.id}
                to={`/product/${product.slug || product.id}`}
                className="group shrink-0 w-[44vw] sm:w-[200px] md:w-[calc(20%-16px)] snap-center flex flex-col items-center text-center"
              >
                <div className="w-full aspect-square rounded-2xl overflow-hidden bg-white border border-[#E8DDD0] shadow-xs group-hover:shadow-lg group-hover:border-[#D4A64A] transition-all duration-300 p-2">
                  <img
                    src={product.image}
                    alt={product.title}
                    loading="lazy"
                    decoding="async"
                    className="w-full h-full object-contain group-hover:scale-105 transition-transform duration-300"
                  />
                </div>
                <h3 className="mt-3 text-xs sm:text-[14px] font-bold text-[#2D0B0C] group-hover:text-[#8D1B1C] flex items-center justify-center gap-1 transition-colors line-clamp-1">
                  <span>{product.title}</span>
                  <ArrowRightCircle className="w-3.5 h-3.5 shrink-0 opacity-0 group-hover:opacity-100 transition-opacity text-[#8D1B1C]" />
                </h3>
                <p className="text-[11px] font-semibold text-[#8D1B1C] mt-0.5">
                  ₹{Number(product.price || 0).toFixed(0)}
                  {product.variants?.length > 1 ? ` • ${product.variants.length} Packs` : ''}
                </p>
              </Link>
            ))}
          </div>

          {/* Right Arrow */}
          <button
            type="button"
            onClick={() => scroll(1)}
            aria-label="Next premium products"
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
