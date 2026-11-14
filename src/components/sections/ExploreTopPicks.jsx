import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ChevronLeft, ChevronRight, ArrowRight, Star, ShoppingBag, Sparkles } from 'lucide-react';
import { getProducts, getCategories } from '../../services/db';
import { addToCart } from '../../services/cart';
import { bestSellerIds } from '../../data/homeData';

export default function ExploreTopPicks() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [activeCategory, setActiveCategory] = useState('All');
  const [currentSlide, setCurrentSlide] = useState(0);

  useEffect(() => {
    const loadData = () => {
      const dbProducts = getProducts().filter(p => p.visible !== false);
      setProducts(dbProducts);

      const dbCats = getCategories().map(c => c.name);
      setCategories(['All', ...dbCats.filter(c => c !== 'All Products')]);
    };

    loadData();
    window.addEventListener('pk_data_updated', loadData);
    return () => window.removeEventListener('pk_data_updated', loadData);
  }, []);

  // Filter products by active category
  const filteredProducts = activeCategory === 'All'
    ? products
    : products.filter(p => p.category === activeCategory);

  // Items per view based on typical 4-column display
  const itemsPerPage = 4;
  const totalSlides = Math.ceil(filteredProducts.length / itemsPerPage);

  const handlePrev = () => {
    setCurrentSlide(prev => (prev > 0 ? prev - 1 : Math.max(0, totalSlides - 1)));
  };

  const handleNext = () => {
    setCurrentSlide(prev => (prev < totalSlides - 1 ? prev + 1 : 0));
  };

  // Reset slide when category changes
  const handleCategorySelect = (cat) => {
    setActiveCategory(cat);
    setCurrentSlide(0);
  };

  const visibleProducts = filteredProducts.slice(
    currentSlide * itemsPerPage,
    (currentSlide + 1) * itemsPerPage
  );

  return (
    <section className="w-full bg-[#FAF6F0]/60 py-12 sm:py-16 border-b border-black/[0.05]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Top Header Row with Title, Navigation Arrows and VIEW ALL Button */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
          <div className="text-center sm:text-left">
            <h2 className="font-serif text-2xl sm:text-3xl lg:text-4xl font-extrabold text-[#751718] tracking-tight">
              Explore India's Top Picks
            </h2>
          </div>

          <div className="flex items-center justify-center sm:justify-end gap-3">
            {/* Carousel Arrows */}
            <div className="flex items-center gap-1.5">
              <button
                onClick={handlePrev}
                aria-label="Previous products"
                disabled={totalSlides <= 1}
                className="w-8 h-8 rounded-full border border-stone-300 bg-white hover:border-[#751718] hover:text-[#751718] text-stone-600 flex items-center justify-center transition-all disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer shadow-2xs active:scale-95"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                onClick={handleNext}
                aria-label="Next products"
                disabled={totalSlides <= 1}
                className="w-8 h-8 rounded-full border border-stone-300 bg-white hover:border-[#751718] hover:text-[#751718] text-stone-600 flex items-center justify-center transition-all disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer shadow-2xs active:scale-95"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>

            {/* View All Pill Link */}
            <Link
              to="/shop"
              className="px-4 py-1.5 rounded-full border border-stone-300 bg-white hover:border-[#751718] hover:text-[#751718] text-stone-700 text-xs font-bold tracking-wider uppercase transition-all shadow-2xs"
            >
              VIEW ALL
            </Link>
          </div>
        </div>

        {/* Category Pills Bar (Center aligned, matching Prabhuji Pure Food) */}
        <div className="flex items-center justify-center flex-wrap gap-2 sm:gap-2.5 mb-10">
          {categories.map((cat) => {
            const isActive = activeCategory === cat;
            return (
              <button
                key={cat}
                onClick={() => handleCategorySelect(cat)}
                className={`px-5 py-2 rounded-lg text-xs sm:text-sm font-semibold transition-all duration-200 cursor-pointer ${
                  isActive
                    ? 'bg-[#751718] text-white shadow-sm'
                    : 'bg-[#FAF6F0] text-stone-600 hover:bg-stone-200/80 hover:text-stone-900 border border-stone-200/70'
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>

        {/* Product Grid / Cards (Prabhuji Pure Food Boxed Style) */}
        {visibleProducts.length === 0 ? (
          <div className="bg-white rounded-2xl p-12 text-center text-sm text-stone-500 border border-stone-200">
            No products found in this category.
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {visibleProducts.map((product) => {
              const baseTitle = product.title.replace(/\s*\d+\s*[gG]m?.*/i, '').trim();
              const isBestSeller = Boolean(
                product.isBestseller ||
                product.badge === 'bestseller' ||
                (Array.isArray(bestSellerIds) && bestSellerIds.includes(Number(product.id)))
              );

              return (
                <div
                  key={product.id}
                  className="bg-white rounded-2xl border border-stone-200/90 hover:border-[#751718]/40 shadow-sm hover:shadow-md transition-all duration-300 flex flex-col justify-between overflow-hidden group"
                >
                  {/* Top Image Box with BEST SELLER ribbon & Link */}
                  <div className="relative p-6 pt-8 bg-gradient-to-b from-[#FAF6F0] to-white flex items-center justify-center min-h-[220px]">
                    {isBestSeller && (
                      <span className="absolute top-3 left-1/2 -translate-x-1/2 bg-[#751718] text-white text-[9px] font-bold tracking-widest uppercase px-3 py-1 rounded-sm shadow-xs whitespace-nowrap">
                        BEST SELLER
                      </span>
                    )}

                    <Link to={`/product/${product.id}`} className="w-full flex items-center justify-center">
                      <img
                        src={product.image}
                        alt={product.title}
                        className="max-h-[160px] w-auto object-contain transition-transform duration-300 group-hover:scale-105"
                        loading="lazy"
                      />
                    </Link>
                  </div>

                  {/* Product Details */}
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

                    {/* Action Button: View Product & Add to Cart (allows picking more items) */}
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
        )}

      </div>
    </section>
  );
}
