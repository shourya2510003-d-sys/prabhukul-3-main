import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ChevronLeft, ChevronRight, ShoppingBag } from 'lucide-react';
import { getProducts } from '../../services/db';
import { addToCart } from '../../services/cart';
import { bestSellerIds } from '../../data/homeData';

export default function ShopBestsellersCarousel() {
  const [bestsellers, setBestsellers] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);

  useEffect(() => {
    const loadData = () => {
      const all = getProducts().filter(p => p.visible !== false);
      // Filter explicitly matching bestSellerIds or flagged as isBestseller
      const filtered = all.filter(p => 
        (Array.isArray(bestSellerIds) && bestSellerIds.includes(Number(p.id))) ||
        p.isBestseller === true ||
        p.badge === 'bestseller'
      );
      // If none explicitly matched, take top 6 products as fallback
      setBestsellers(filtered.length > 0 ? filtered : all.slice(0, 6));
    };

    loadData();
    window.addEventListener('pk_data_updated', loadData);
    return () => window.removeEventListener('pk_data_updated', loadData);
  }, []);

  const itemsPerPage = 4;
  const totalSlides = Math.ceil(bestsellers.length / itemsPerPage);

  const handlePrev = () => {
    setCurrentIndex(prev => (prev > 0 ? prev - 1 : Math.max(0, totalSlides - 1)));
  };

  const handleNext = () => {
    setCurrentIndex(prev => (prev < totalSlides - 1 ? prev + 1 : 0));
  };

  const visibleProducts = bestsellers.slice(
    currentIndex * itemsPerPage,
    (currentIndex + 1) * itemsPerPage
  );

  if (bestsellers.length === 0) return null;

  return (
    <section className="w-full bg-white py-12 sm:py-16 border-b border-black/[0.05]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Header matching Prabhuji Bestselling Products design */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
          <div>
            <h2 className="font-serif text-2xl sm:text-3xl lg:text-4xl font-extrabold text-[#751718] tracking-tight">
              Shop Prabhukul's Bestselling Products
            </h2>
          </div>

          <div className="flex items-center justify-center sm:justify-end gap-3">
            <div className="flex items-center gap-1.5">
              <button
                onClick={handlePrev}
                aria-label="Previous best sellers"
                disabled={totalSlides <= 1}
                className="w-8 h-8 rounded-full border border-stone-300 bg-white hover:border-[#751718] hover:text-[#751718] text-stone-600 flex items-center justify-center transition-all disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer shadow-2xs active:scale-95"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                onClick={handleNext}
                aria-label="Next best sellers"
                disabled={totalSlides <= 1}
                className="w-8 h-8 rounded-full border border-stone-300 bg-white hover:border-[#751718] hover:text-[#751718] text-stone-600 flex items-center justify-center transition-all disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer shadow-2xs active:scale-95"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>

            <Link
              to="/best-sellers"
              className="px-4 py-1.5 rounded-full border border-stone-300 bg-white hover:border-[#751718] hover:text-[#751718] text-stone-700 text-xs font-bold tracking-wider uppercase transition-all shadow-2xs"
            >
              VIEW ALL
            </Link>
          </div>
        </div>

        {/* 4-Item Product Cards Row */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {visibleProducts.map((product) => {
            const baseTitle = product.title.replace(/\s*\d+\s*[gG]m?.*/i, '').trim();

            return (
              <div
                key={product.id}
                className="bg-white rounded-2xl border border-stone-200/90 hover:border-[#751718]/40 shadow-sm hover:shadow-md transition-all duration-300 flex flex-col justify-between overflow-hidden group"
              >
                {/* Image Stage with BEST SELLER Tag */}
                <div className="relative p-6 pt-8 bg-gradient-to-b from-[#FAF6F0] to-white flex items-center justify-center min-h-[220px]">
                  <span className="absolute top-3 left-1/2 -translate-x-1/2 bg-[#751718] text-white text-[9px] font-bold tracking-widest uppercase px-3 py-1 rounded-sm shadow-xs whitespace-nowrap">
                    BEST SELLER
                  </span>

                  <Link to={`/product/${product.id}`} className="w-full flex items-center justify-center">
                    <img
                      src={product.image}
                      alt={product.title}
                      className="max-h-[160px] w-auto object-contain transition-transform duration-300 group-hover:scale-105"
                      loading="lazy"
                    />
                  </Link>
                </div>

                {/* Details */}
                <div className="p-5 pt-3 flex flex-col flex-1 justify-between text-left">
                  <div>
                    <Link to={`/product/${product.id}`}>
                      <h3 className="font-serif text-base font-bold text-stone-900 hover:text-[#751718] transition-colors line-clamp-1">
                        {baseTitle}
                      </h3>
                    </Link>

                    <div className="mt-2 flex items-baseline gap-2">
                      <span className="font-sans text-base font-extrabold text-[#D96B27]">
                        Rs. {product.price}.00
                      </span>
                      {Boolean(product.originalPrice && Number(product.originalPrice) > Number(product.price)) && (
                        <span className="text-xs text-stone-400 line-through">
                          Rs. {product.originalPrice}.00
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Actions: View Product & Add to Cart */}
                  <div className="mt-4 pt-3 border-t border-stone-100 flex items-center gap-2">
                    <Link
                      to={`/product/${product.id}`}
                      className="flex-1 py-2 px-3 rounded-full bg-[#9B5376] hover:bg-[#833D60] text-white text-xs font-bold text-center tracking-wide transition-all shadow-xs"
                    >
                      View Product
                    </Link>

                    <button
                      type="button"
                      onClick={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        addToCart(product, 1);
                        window.dispatchEvent(new CustomEvent('pk_open_cart_drawer'));
                      }}
                      className="p-2 rounded-full border border-stone-300 bg-white hover:border-[#751718] hover:text-[#751718] text-stone-700 transition-all cursor-pointer shadow-xs active:scale-90"
                      title="Add to Cart & Continue Shopping"
                      aria-label="Add to cart"
                    >
                      <ShoppingBag className="w-4 h-4" />
                    </button>
                  </div>
                </div>

              </div>
            );
          })}
        </div>

      </div>
    </section>
  );
}
