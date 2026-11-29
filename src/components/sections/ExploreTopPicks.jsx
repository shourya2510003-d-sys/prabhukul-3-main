import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ChevronLeft, ChevronRight, ShoppingBag, Eye, Sparkles } from 'lucide-react';
import { getProducts, getCategories } from '../../services/db';
import { addToCart } from '../../services/cart';
import { bestSellerIds } from '../../data/homeData';
import { getProductUrl } from '../../utils/slugify';
import { getBaseName, getHighestVariantProducts } from '../../utils/productUtils';

export default function ExploreTopPicks() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [activeCategory, setActiveCategory] = useState('All');
  const [currentSlide, setCurrentSlide] = useState(0);

  useEffect(() => {
    const loadData = () => {
      const dbProducts = getProducts().filter(p => p.visible !== false);
      // Prioritize Hing & Digestive before Tea
      const catOrder = { 'Hing': 1, 'Digestive': 2, 'Hing Dana': 3, 'Tea': 4 };
      dbProducts.sort((a, b) => (catOrder[a.category] || 99) - (catOrder[b.category] || 99));
      setProducts(dbProducts);

      const dbCats = getCategories().map(c => c.name);
      const prioritizedCats = ['All', 'Hing', 'Digestive', 'Hing Dana', 'Tea'];
      dbCats.forEach(c => {
        if (c !== 'All Products' && !prioritizedCats.includes(c)) {
          prioritizedCats.push(c);
        }
      });
      setCategories(prioritizedCats);
    };

    loadData();
    window.addEventListener('pk_data_updated', loadData);
    return () => window.removeEventListener('pk_data_updated', loadData);
  }, []);

  // Filter products by active category & group by unique base names with highest weight variant
  const filteredByCategory = activeCategory === 'All'
    ? products
    : products.filter(p => p.category === activeCategory);

  const uniqueProducts = getHighestVariantProducts(filteredByCategory);

  const itemsPerPage = 4;
  const totalSlides = Math.ceil(uniqueProducts.length / itemsPerPage);

  const handlePrev = () => {
    setCurrentSlide(prev => (prev > 0 ? prev - 1 : Math.max(0, totalSlides - 1)));
  };

  const handleNext = () => {
    setCurrentSlide(prev => (prev < totalSlides - 1 ? prev + 1 : 0));
  };

  const handleCategorySelect = (cat) => {
    setActiveCategory(cat);
    setCurrentSlide(0);
  };

  const visibleProducts = uniqueProducts.slice(
    currentSlide * itemsPerPage,
    (currentSlide + 1) * itemsPerPage
  );

  return (
    <section className="w-full bg-[#FCFAF7] py-14 sm:py-20 border-b border-[#EADCCB]/60 relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Top Header Row with Title, Navigation Arrows and VIEW ALL Button */}
        <div className="flex items-end justify-between gap-4 mb-6">
          <div>
            <div className="flex items-center gap-1.5 mb-1">
              <span className="w-4 h-[2px] bg-[#C8922A]" />
              <span className="text-[10px] sm:text-[11px] font-bold tracking-widest text-[#8D1B1C] uppercase">Handcrafted In Hathras</span>
            </div>
            <h2 className="font-serif text-xl sm:text-3xl lg:text-4xl font-extrabold text-[#3E0F12] tracking-tight">
              Explore India's Top Picks
            </h2>
          </div>

          <div className="flex items-center gap-2">
            {/* Carousel Arrows (Desktop & Tablet) */}
            <div className="hidden sm:flex items-center gap-1.5">
              <button
                onClick={handlePrev}
                aria-label="Previous products"
                disabled={totalSlides <= 1}
                className="w-8 h-8 rounded-full border border-[#D5C2AF] bg-white hover:border-[#8D1B1C] hover:text-[#8D1B1C] text-[#3E0F12] flex items-center justify-center transition-all disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer shadow-xs active:scale-95"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                onClick={handleNext}
                aria-label="Next products"
                disabled={totalSlides <= 1}
                className="w-8 h-8 rounded-full border border-[#D5C2AF] bg-white hover:border-[#8D1B1C] hover:text-[#8D1B1C] text-[#3E0F12] flex items-center justify-center transition-all disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer shadow-xs active:scale-95"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>

            {/* View All Pill Link */}
            <Link
              to="/shop"
              className="px-3.5 sm:px-5 py-1.5 sm:py-2 rounded-full border border-[#D5C2AF] bg-white hover:border-[#8D1B1C] hover:text-[#8D1B1C] text-[#3E0F12] text-[10px] sm:text-xs font-bold tracking-wider sm:tracking-widest uppercase transition-all shadow-xs"
            >
              VIEW ALL
            </Link>
          </div>
        </div>

        {/* Category Pills Bar (Horizontal scroll on mobile without wrapping clutter) */}
        <div className="flex items-center sm:justify-center gap-2 mb-6 sm:mb-10 overflow-x-auto pb-2 scrollbar-none -mx-4 px-4 sm:mx-0 sm:px-0">
          {categories.map((cat) => {
            const isActive = activeCategory === cat;
            return (
              <button
                key={cat}
                onClick={() => handleCategorySelect(cat)}
                className={`px-3.5 sm:px-5 py-1.5 sm:py-2.5 rounded-full text-xs sm:text-sm font-bold tracking-wide transition-all duration-200 cursor-pointer whitespace-nowrap shadow-2xs shrink-0 ${
                  isActive
                    ? 'bg-[#8D1B1C] text-white shadow-md shadow-[#8D1B1C]/25 ring-2 ring-[#8D1B1C]/20'
                    : 'bg-white text-[#5C534E] hover:bg-[#F6EFE7] hover:text-[#3E0F12] border border-[#E8DDD0]'
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>

        {/* Product Cards Layout:
            - Mobile (<sm): High-converting 2-Card Horizontal Swipe Grid (snap-x, 2 rows or swipeable)
            - Tablet & Desktop: Standard responsive grid */}
        {visibleProducts.length === 0 ? (
          <div className="bg-white rounded-2xl p-12 text-center text-sm text-[#5C534E] border border-[#E8DDD0]">
            No products found in this category.
          </div>
        ) : (
          <>
            {/* Mobile View: High-Speed 2-Column Swipe Carousel */}
            <div className="sm:hidden -mx-4 px-4">
              <div className="flex gap-3 overflow-x-auto snap-x snap-mandatory scroll-smooth no-scrollbar pb-3">
                {uniqueProducts.slice(0, 10).map((product) => {
                  const baseTitle = getBaseName(product.title);
                  const isBestSeller = Boolean(
                    product.isBestseller ||
                    product.badge === 'bestseller' ||
                    (Array.isArray(bestSellerIds) && bestSellerIds.includes(Number(product.id)))
                  );

                  return (
                    <div
                      key={product.id}
                      className="w-[52vw] shrink-0 snap-start bg-white rounded-2xl border border-[#E8DDD0] shadow-sm flex flex-col justify-between overflow-hidden relative"
                    >
                      {/* Image Stage: Full width without awkward padding/margin */}
                      <div className="relative w-full h-44 bg-gradient-to-b from-[#FAF6F0] to-white flex items-center justify-center p-2 overflow-hidden">
                        {isBestSeller && (
                          <span className="absolute top-2 left-2 z-10 bg-[#8D1B1C] text-[#E6B747] text-[8.5px] font-extrabold tracking-wider uppercase px-2.5 py-0.5 rounded-full shadow-md border border-[#E6B747]/40 leading-normal">
                            BEST SELLER
                          </span>
                        )}
                        <Link to={getProductUrl(product)} className="w-full h-full flex items-center justify-center">
                          <img
                            src={product.image || '/assets/images/logo.png'}
                            alt={product.title}
                            className="w-full h-full object-cover object-center filter drop-shadow-sm"
                            loading="lazy"
                          />
                        </Link>
                      </div>

                      {/* Content & Quick Add */}
                      <div className="p-3 flex flex-col flex-1 justify-between text-left">
                        <div>
                          <Link to={getProductUrl(product)}>
                            <h3 className="font-serif text-[13px] font-bold text-[#2D0B0C] line-clamp-1 leading-tight">
                              {baseTitle}
                            </h3>
                          </Link>
                          <div className="mt-1.5 flex items-baseline gap-1.5">
                            <span className="font-sans text-sm font-black text-[#8D1B1C]">
                              ₹{product.price}
                            </span>
                            {Boolean(product.originalPrice && Number(product.originalPrice) > Number(product.price)) && (
                              <span className="text-[10px] text-[#9E9087] line-through">
                                ₹{product.originalPrice}
                              </span>
                            )}
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={(e) => {
                            e.preventDefault();
                            e.stopPropagation();
                            addToCart(product, 1);
                            window.dispatchEvent(new CustomEvent('pk_open_cart_drawer'));
                          }}
                          className="mt-2.5 w-full py-2 rounded-xl bg-[#8D1B1C] active:bg-[#6E1415] text-white text-[10.5px] font-bold tracking-wider uppercase flex items-center justify-center gap-1 shadow-xs"
                        >
                          <ShoppingBag className="w-3.5 h-3.5" />
                          <span>Add to Bag</span>
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
              <div className="text-center pt-1">
                <span className="text-[10px] text-[#C8922A] font-semibold tracking-wider uppercase">
                  👉 Swipe to see all products in {activeCategory}
                </span>
              </div>
            </div>

            {/* Desktop & Tablet: Standard Grid (Unchanged) */}
            <div className="hidden sm:grid sm:grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-7">
              {visibleProducts.map((product) => {
                const baseTitle = getBaseName(product.title);
                const isBestSeller = Boolean(
                  product.isBestseller ||
                  product.badge === 'bestseller' ||
                  (Array.isArray(bestSellerIds) && bestSellerIds.includes(Number(product.id)))
                );

                return (
                  <div
                    key={product.id}
                    className="bg-white rounded-2xl border border-[#E8DDD0] hover:border-[#C8922A] shadow-[0_4px_20px_rgba(45,11,12,0.04)] hover:shadow-[0_12px_32px_rgba(45,11,12,0.12)] transition-all duration-300 flex flex-col justify-between overflow-hidden group hover:-translate-y-1.5"
                  >
                    {/* Top Image Stage: Spacious & Large image display */}
                    <div className="relative p-6 pt-9 bg-gradient-to-b from-[#FAF6F0] via-[#FAF6F0]/60 to-white flex items-center justify-center min-h-[260px] sm:min-h-[280px]">
                      {isBestSeller && (
                        <span className="absolute top-3 left-1/2 -translate-x-1/2 bg-[#8D1B1C] text-[#E6B747] text-[9px] font-bold tracking-widest uppercase px-3 py-1 rounded-full shadow-sm border border-[#E6B747]/40 whitespace-nowrap">
                          BEST SELLER
                        </span>
                      )}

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

                    {/* Product Details */}
                    <div className="p-5 pt-3 flex flex-col flex-1 justify-between text-left">
                      <div>
                        <Link to={getProductUrl(product)}>
                          <h3 className="font-serif text-base sm:text-[17px] font-bold text-[#2D0B0C] group-hover:text-[#8D1B1C] transition-colors line-clamp-1">
                            {baseTitle}
                          </h3>
                        </Link>

                        <p className="text-[11px] text-[#5C534E] line-clamp-1 mt-1 font-sans">
                          {product.description || "100% authentic Hathras hing for authentic aroma."}
                        </p>

                        <div className="mt-3 flex items-baseline gap-2">
                          <span className="font-sans text-base sm:text-xl font-extrabold text-[#8D1B1C]">
                            ₹{product.price}.00
                          </span>
                          {Boolean(product.originalPrice && Number(product.originalPrice) > Number(product.price)) && (
                            <span className="text-xs text-[#9E9087] line-through">
                              ₹{product.originalPrice}.00
                            </span>
                          )}
                        </div>
                      </div>

                      {/* Actions: View Product & Add to Cart Drawer */}
                      <div className="mt-4 pt-3 border-t border-[#E8DDD0]/70 flex items-center gap-2">
                        <Link
                          to={getProductUrl(product)}
                          className="flex-1 py-2 sm:py-2.5 px-3 rounded-xl bg-[#8D1B1C] hover:bg-[#6E1415] text-white text-[11px] sm:text-xs font-bold text-center tracking-wider uppercase transition-all shadow-xs active:scale-98"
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
                          className="p-2 sm:p-2.5 rounded-xl border border-[#D5C2AF] bg-[#FAF6F0] hover:bg-[#8D1B1C] hover:text-white text-[#3E0F12] transition-all cursor-pointer shadow-xs active:scale-95 shrink-0"
                          title="Add to Cart"
                          aria-label="Add to cart"
                        >
                          <ShoppingBag className="w-4 h-4 sm:w-4.5 sm:h-4.5" />
                        </button>
                      </div>

                    </div>
                  </div>
                );
              })}
            </div>
          </>
        )}

      </div>
    </section>
  );
}
