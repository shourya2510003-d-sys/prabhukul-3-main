import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ChevronLeft, ChevronRight, ShoppingBag, Sparkles } from 'lucide-react';
import { getProducts } from '../../services/db';
import { addToCart } from '../../services/cart';
import { bestSellerIds } from '../../data/homeData';
import { getProductUrl } from '../../utils/slugify';
import { getBaseName, getHighestVariantProducts } from '../../utils/productUtils';

export default function ShopBestsellersCarousel() {
  const [bestsellers, setBestsellers] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);

  useEffect(() => {
    const loadData = () => {
      const all = getProducts().filter(p => p.visible !== false);
      
      // Match best sellers by ID or flag, and group by unique base name (selecting highest gram variant)
      const filtered = all.filter(p => 
        (Array.isArray(bestSellerIds) && bestSellerIds.includes(Number(p.id))) ||
        p.isBestseller === true ||
        p.badge === 'bestseller'
      );
      
      const list = filtered.length > 0 ? filtered : all;
      const uniqueList = getHighestVariantProducts(list);
      // Prioritize Hing & Digestive before Tea
      const catOrder = { 'Hing': 1, 'Digestive': 2, 'Hing Dana': 3, 'Tea': 4 };
      uniqueList.sort((a, b) => (catOrder[a.category] || 99) - (catOrder[b.category] || 99));

      setBestsellers(uniqueList);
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
    <section className="w-full bg-white py-14 sm:py-20 border-b border-[#EADCCB]/60 relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="w-6 h-[2px] bg-[#C8922A]" />
              <span className="text-[11px] font-bold tracking-widest text-[#8D1B1C] uppercase">Most Loved by Households</span>
            </div>
            <h2 className="font-serif text-2xl sm:text-3xl lg:text-4xl font-extrabold text-[#3E0F12] tracking-tight">
              Shop Prabhukul's Bestselling Products
            </h2>
          </div>

          <div className="flex items-center justify-start sm:justify-end gap-3">
            <div className="flex items-center gap-2">
              <button
                onClick={handlePrev}
                aria-label="Previous best sellers"
                disabled={totalSlides <= 1}
                className="w-9 h-9 rounded-full border border-[#D5C2AF] bg-white hover:border-[#8D1B1C] hover:text-[#8D1B1C] text-[#3E0F12] flex items-center justify-center transition-all disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer shadow-xs active:scale-95"
              >
                <ChevronLeft className="w-4.5 h-4.5" />
              </button>
              <button
                onClick={handleNext}
                aria-label="Next best sellers"
                disabled={totalSlides <= 1}
                className="w-9 h-9 rounded-full border border-[#D5C2AF] bg-white hover:border-[#8D1B1C] hover:text-[#8D1B1C] text-[#3E0F12] flex items-center justify-center transition-all disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer shadow-xs active:scale-95"
              >
                <ChevronRight className="w-4.5 h-4.5" />
              </button>
            </div>

            <Link
              to="/best-sellers"
              className="px-5 py-2 rounded-full border border-[#D5C2AF] bg-white hover:border-[#8D1B1C] hover:text-[#8D1B1C] text-[#3E0F12] text-xs font-bold tracking-widest uppercase transition-all shadow-xs"
            >
              VIEW ALL
            </Link>
          </div>
        </div>

        {/* 4-Item Product Cards Row */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-7">
          {visibleProducts.map((product) => {
            const baseTitle = getBaseName(product.title);

            return (
              <div
                key={product.id}
                className="bg-white rounded-2xl border border-[#E8DDD0] hover:border-[#C8922A] shadow-[0_4px_20px_rgba(45,11,12,0.04)] hover:shadow-[0_12px_32px_rgba(45,11,12,0.12)] transition-all duration-300 flex flex-col justify-between overflow-hidden group hover:-translate-y-1.5"
              >
                {/* Image Stage: Large & Clear Showcase */}
                <div className="relative p-6 pt-9 bg-gradient-to-b from-[#FAF6F0] via-[#FAF6F0]/60 to-white flex items-center justify-center min-h-[260px] sm:min-h-[280px]">
                  <span className="absolute top-3 left-1/2 -translate-x-1/2 bg-[#8D1B1C] text-[#E6B747] text-[9px] font-bold tracking-widest uppercase px-3 py-1 rounded-full shadow-sm border border-[#E6B747]/40 whitespace-nowrap">
                    BEST SELLER
                  </span>

                  <Link to={getProductUrl(product)} className="w-full h-full flex items-center justify-center">
                    <img
                      src={product.image || '/assets/images/logo.png'}
                      alt={product.title}
                      className="max-h-[210px] sm:max-h-[220px] w-auto max-w-[90%] object-contain filter drop-shadow-[0_6px_14px_rgba(45,11,12,0.12)] transition-transform duration-300 group-hover:scale-108"
                      loading="lazy"
                      decoding="async"
                      onError={(e) => {
                        if (e.target.src !== window.location.origin + '/assets/images/logo.png') {
                          e.target.src = '/assets/images/logo.png';
                        }
                      }}
                    />
                  </Link>
                </div>

                {/* Details */}
                <div className="p-5 pt-3 flex flex-col flex-1 justify-between text-left">
                  <div>
                    <Link to={getProductUrl(product)}>
                      <h3 className="font-serif text-base sm:text-[17px] font-bold text-[#2D0B0C] group-hover:text-[#8D1B1C] transition-colors line-clamp-1">
                        {baseTitle}
                      </h3>
                    </Link>

                    <p className="text-[11px] text-[#5C534E] line-clamp-1 mt-1 font-sans">
                      {product.description || "Premium quality aroma and authentic taste."}
                    </p>

                    <div className="mt-3 flex items-baseline gap-2">
                      <span className="font-sans text-lg sm:text-xl font-extrabold text-[#C85A17]">
                        Rs. {product.price}.00
                      </span>
                      {Boolean(product.originalPrice && Number(product.originalPrice) > Number(product.price)) && (
                        <span className="text-xs text-[#9E9087] line-through">
                          Rs. {product.originalPrice}.00
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Actions: View Product & Add to Cart */}
                  <div className="mt-5 pt-3.5 border-t border-[#E8DDD0]/70 flex items-center gap-2.5">
                    <Link
                      to={getProductUrl(product)}
                      className="flex-1 py-2.5 px-3 rounded-full bg-[#8D1B1C] hover:bg-[#6E1415] text-white text-xs font-bold text-center tracking-wider uppercase transition-all shadow-sm active:scale-98"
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
                      className="p-2.5 rounded-full border border-[#D5C2AF] bg-[#FAF6F0] hover:bg-[#8D1B1C] hover:text-white text-[#3E0F12] transition-all cursor-pointer shadow-xs active:scale-95 shrink-0"
                      title="Add to Cart"
                      aria-label="Add to cart"
                    >
                      <ShoppingBag className="w-4.5 h-4.5" />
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
