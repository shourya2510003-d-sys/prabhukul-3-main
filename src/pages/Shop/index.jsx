import React, { useState, useEffect } from 'react';
import SEO from '../../components/common/SEO';
import { getProducts, getCategories, syncProductsFromBackend } from '../../services/db';
import { Star, Heart, ShoppingCart, Search, SlidersHorizontal, X } from 'lucide-react';
import { Link, useSearchParams } from 'react-router-dom';
import shopBannerImg from '../../assets/images/shop-banner-new.png';
import PremiumProductCard from '../../components/common/PremiumProductCard';
import { slugify, getCategoryUrl } from '../../utils/slugify';
import { bestSellerIds } from '../../data/homeData';

export default function Shop() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState(['All']);
  const [selectedCategory, setSelectedCategory] = useState(() => {
    const cat = searchParams.get('category');
    return cat ? cat : 'All';
  });
  const [searchQuery, setSearchQuery] = useState(searchParams.get('q') || '');
  const [sortBy, setSortBy] = useState('default');
  const [showMobileFilters, setShowMobileFilters] = useState(false);

  useEffect(() => {
    const catParam = searchParams.get('category');
    if (catParam) {
      // Find matching category case-insensitively or by slug
      const found = categories.find(c => c.toLowerCase() === catParam.toLowerCase() || slugify(c) === slugify(catParam));
      if (found) {
        setSelectedCategory(found);
      } else {
        setSelectedCategory(catParam);
      }
    }
    const queryParam = searchParams.get('q');
    if (queryParam !== null) {
      setSearchQuery(queryParam);
    }
  }, [searchParams, categories]);

  useEffect(() => {
    // Only attempt backend sync if a custom backend URL is configured
    if (import.meta.env.VITE_BACKEND_URL) {
      syncProductsFromBackend(true);
    }

    const loadShopData = () => {
      const all = getProducts().filter(p => p.visible !== false);
      // Prioritize Hing & Digestive at the top, Tea at the bottom
      const catOrder = { 'Hing': 1, 'Digestive': 2, 'Hing Dana': 3, 'Tea': 4 };
      const sorted = [...all].sort((a, b) => (catOrder[a.category] || 99) - (catOrder[b.category] || 99));
      setProducts(sorted);
      
      const dbCats = getCategories().map(c => c.name);
      const prioritizedCats = ['All', 'Hing', 'Digestive', 'Hing Dana', 'Tea'];
      // Keep any extra category that might exist
      dbCats.forEach(c => {
        if (c !== 'All Products' && !prioritizedCats.includes(c)) {
          prioritizedCats.push(c);
        }
      });
      setCategories(prioritizedCats);
    };

    loadShopData();
    window.addEventListener('pk_data_updated', loadShopData);
    return () => window.removeEventListener('pk_data_updated', loadShopData);
  }, []);

  // Prevent background scroll when mobile filter drawer is open
  useEffect(() => {
    if (showMobileFilters) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [showMobileFilters]);

  // Filter products by category AND search query
  let filteredProducts = products.filter((p) => {
    const matchesCategory = selectedCategory === 'All' || p.category === selectedCategory;
    const matchesSearch = 
      p.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
      p.description.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  // Sort products
  if (sortBy === 'price-asc') {
    filteredProducts = [...filteredProducts].sort((a, b) => a.price - b.price);
  } else if (sortBy === 'price-desc') {
    filteredProducts = [...filteredProducts].sort((a, b) => b.price - a.price);
  } else if (sortBy === 'rating-desc') {
    filteredProducts = [...filteredProducts].sort((a, b) => b.rating - a.rating);
  }

  // Group products by base name
  function getBaseName(title) {
    return title.replace(/\s*\d+\s*[gG][mM].*/, '').trim();
  }

  const groupedProducts = [];
  const seenBaseNames = new Set();

  const isBest = (p) => Boolean(
    p.isBestseller ||
    p.isBestSeller ||
    p.badge === 'bestseller' ||
    (Array.isArray(bestSellerIds) && bestSellerIds.includes(Number(p.id)))
  );

  filteredProducts.forEach(p => {
    const base = getBaseName(p.title);
    const existingIdx = groupedProducts.findIndex(gp => getBaseName(gp.title) === base);
    if (existingIdx === -1) {
      seenBaseNames.add(base);
      groupedProducts.push(p);
    } else if (isBest(p) && !isBest(groupedProducts[existingIdx])) {
      groupedProducts[existingIdx] = p;
    }
  });

  if (sortBy === 'default') {
    const rank = (p) => {
      if (isBest(p) && (p.category === 'Hing' || p.category === 'Hing Dana')) return 2;
      if (isBest(p)) return 1;
      return 0;
    };
    groupedProducts.sort((a, b) => rank(b) - rank(a));
  }

  filteredProducts = groupedProducts;

  return (
    <>
      <SEO 
        title="Shop Collections – Handcrafted Hathras Hing & Digestives" 
        description="Browse through the premium collections of authentic Hathras asafoetida (hing), digestives, and Hing Goli at Prabhukul."
        url="https://www.prabhukul.com/shop"
      />
      
      {/* Shop Page Banner */}
      <div className="w-full h-[250px] sm:h-[350px] md:h-[400px] lg:h-[450px] relative overflow-hidden bg-[#2D0B0C]">
        <img loading="lazy" decoding="async" 
          src={shopBannerImg} 
          alt="Prabhukul Shop Banner" 
          className="w-full h-full object-cover object-center opacity-90"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent flex flex-col justify-end p-8 md:p-12">
          <h1 className="text-white text-4xl md:text-5xl lg:text-6xl font-serif font-bold tracking-wider uppercase mb-2">Our Collection</h1>
          <p className="text-[#E6B747] text-sm md:text-base tracking-widest uppercase font-medium">Authentic Hathras Hing & Digestives</p>
        </div>
      </div>

      {/* Compact Title & Breadcrumb */}
      <div className="w-full bg-[#FAF6F0] pt-8 pb-4 md:pt-10 md:pb-5 lg:pt-12 lg:pb-6">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h1 className="font-serif text-3xl sm:text-4xl font-bold text-[#2D0B0C] tracking-wide uppercase">
            Shop
          </h1>
          <nav className="flex items-center justify-center gap-1.5 mt-1.5 sm:mt-2 text-[10px] sm:text-[11px] font-semibold tracking-wider uppercase text-[#C8922A]">
            <Link to="/" className="hover:text-[#163728] transition-colors">Home</Link>
            <span className="text-[#E5DFD5] font-normal">/</span>
            <span className="text-[#5C534E]">Shop</span>
          </nav>
        </div>
      </div>

      {/* Main Container */}
      <div className="w-full bg-[#FAF6F0] pb-16 md:pb-20 pt-8 md:pt-10 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          
          {/* Product Toolbar */}
          <div className="flex flex-col md:flex-row items-center justify-between bg-white border border-black/[0.06] rounded-[14px] px-5 py-3 gap-4 shadow-sm mb-6 md:mb-8">
            <div className="text-[13px] text-[#5C534E] font-semibold shrink-0 text-left w-full md:w-auto">
              Showing <span className="font-bold text-[#163728]">{filteredProducts.length}</span> of <span className="font-bold text-[#2D0B0C]">{products.length}</span> products
            </div>
            
            {/* Center Search Input */}
            <div className="relative w-full max-w-md mx-auto md:mx-4">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#9E9087]" />
              <input
                type="text"
                placeholder="Search products..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full border border-black/[0.06] bg-[#FAF6F0]/20 pl-10 pr-4 py-2.5 text-xs text-[#2D0B0C] placeholder-[#9E9087] focus:outline-none focus:border-[#163728] rounded-[8px] transition-colors"
              />
            </div>

            {/* Right Sort Dropdown */}
            <div className="w-full md:w-48 shrink-0 flex items-center gap-2.5">
              {/* Mobile Filter Button */}
              <button
                onClick={() => setShowMobileFilters(true)}
                className="lg:hidden inline-flex items-center justify-center gap-1.5 border border-black/[0.06] bg-white hover:border-[#163728] text-[#5C534E] hover:text-[#163728] px-3.5 py-2 text-[11px] font-bold uppercase tracking-wider rounded-[8px] transition-colors shrink-0"
              >
                <SlidersHorizontal className="w-3.5 h-3.5" />
                Filters
              </button>
              
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="w-full border border-black/[0.06] bg-white px-3 py-2 text-[12px] font-semibold text-[#2D0B0C] uppercase tracking-wider focus:outline-none focus:border-[#163728] rounded-[8px] transition-colors cursor-pointer"
              >
                <option value="default">Default Sort</option>
                <option value="price-asc">Price: Low to High</option>
                <option value="price-desc">Price: High to Low</option>
                <option value="rating-desc">Popularity / Rating</option>
              </select>
            </div>
          </div>

          {/* Mobile Filter Drawer (Modal Overlay) */}
          {showMobileFilters && (
            <div className="lg:hidden fixed inset-0 z-50 flex">
              {/* Overlay Backdrop */}
              <div 
                className="fixed inset-0 bg-black/45 transition-opacity"
                onClick={() => setShowMobileFilters(false)}
              />
              
              {/* Drawer Content */}
              <div className="relative flex flex-col w-full max-w-xs bg-white h-full shadow-xl z-10 p-6 overflow-y-auto">
                <div className="flex items-center justify-between border-b border-black/[0.06] pb-4 mb-6">
                  <h3 className="font-serif text-sm font-bold text-[#2D0B0C] uppercase tracking-wider">Filters</h3>
                  <button 
                    onClick={() => setShowMobileFilters(false)}
                    className="p-1 rounded-full hover:bg-gray-100 text-[#5C534E]"
                    aria-label="Close filters"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>
                
                <div className="space-y-6">
                  {/* Category List Filter block */}
                  <div className="space-y-3">
                    <h4 className="font-serif text-xs font-bold text-[#2D0B0C] uppercase tracking-wider">Categories</h4>
                    <div className="flex flex-col gap-1.5">
                      {categories.map((cat) => {
                        const isSelected = selectedCategory === cat;
                        return (
                          <button
                            key={cat}
                            onClick={() => {
                              setSelectedCategory(cat);
                              setShowMobileFilters(false);
                              if (cat === 'All') {
                                searchParams.delete('category');
                              } else {
                                searchParams.set('category', cat);
                              }
                              setSearchParams(searchParams);
                            }}
                            className={`w-full text-left px-3 py-2.5 text-xs uppercase font-semibold tracking-wider rounded-[8px] transition-all border ${
                              isSelected
                                ? 'bg-[#163728] text-white border-[#163728]'
                                : 'bg-white text-[#5C534E] border-black/[0.06] hover:border-[#163728] hover:text-[#163728]'
                            }`}
                          >
                            {cat}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <button
                    onClick={() => {
                      setSelectedCategory('All');
                      setSearchQuery('');
                      setSortBy('default');
                      setShowMobileFilters(false);
                    }}
                    className="w-full bg-white hover:bg-[#FAF6F0] border border-[#3E0F12] text-[#3E0F12] hover:text-[#2D0B0C] text-[10px] font-bold tracking-widest uppercase py-3 rounded-[8px] transition-all"
                  >
                    Clear All Filters
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Main Category & Product Area */}
          <div className="flex flex-col lg:flex-row gap-8 relative">
            
            {/* Left Category Column */}
            <div className="hidden lg:block w-[24%] border-r border-black/[0.06]/50 pr-6 space-y-3 relative self-start">
              {categories.map((cat) => {
                const isSelected = selectedCategory === cat;
                return (
                  <button
                    key={cat}
                    onClick={() => {
                      setSelectedCategory(cat);
                      if (cat === 'All') {
                        searchParams.delete('category');
                      } else {
                        searchParams.set('category', cat);
                      }
                      setSearchParams(searchParams);
                    }}
                    className={`w-full text-left px-5 py-3.5 text-xs uppercase font-bold tracking-wider rounded-[8px] transition-all duration-[200ms] relative ${
                      isSelected
                        ? 'bg-[#163728] text-white shadow-sm'
                        : 'bg-white text-[#2D0B0C] border border-black/[0.06] hover:border-[#163728]/60 hover:text-[#163728]'
                    }`}
                  >
                    {isSelected && (
                      <div className="absolute right-[-26px] top-1/2 -translate-y-1/2 w-[3px] h-8 bg-[#D4A64A] rounded-full z-10" />
                    )}
                    {cat}
                  </button>
                );
              })}
            </div>

            {/* Mobile/Tablet horizontally scrollable category list */}
            <div className="lg:hidden w-full overflow-x-auto scrollbar-none flex gap-2.5 pb-2 mb-6">
              {categories.map((cat) => {
                const isSelected = selectedCategory === cat;
                return (
                  <button
                    key={cat}
                    onClick={() => setSelectedCategory(cat)}
                    className={`shrink-0 px-5 py-2.5 text-[10px] uppercase font-bold tracking-wider rounded-[8px] transition-all duration-[200ms] border ${
                      isSelected
                        ? 'bg-[#163728] text-white border-[#163728]'
                        : 'bg-white text-[#2D0B0C] border-black/[0.06] hover:border-[#163728] hover:text-[#163728]'
                    }`}
                  >
                    {cat}
                  </button>
                );
              })}
            </div>

            {/* Right Product Feed area */}
            <div className="flex-1">
              {filteredProducts.length === 0 ? (
                <div className="bg-white border border-black/[0.06] rounded-[14px] p-16 text-center space-y-4 shadow-sm">
                  <p className="font-serif text-lg text-[#3E0F12] font-semibold uppercase tracking-wide">No products found</p>
                  <p className="font-sans text-xs sm:text-sm text-[#5C534E] max-w-sm mx-auto">
                    Try adjusting your search keywords, switching the category filter, or resetting all search filters.
                  </p>
                  <button 
                    onClick={() => { setSelectedCategory('All'); setSearchQuery(''); setSortBy('default'); }}
                    className="bg-[#163728] hover:bg-[#0C1C12] text-white text-[11px] font-bold tracking-widest uppercase px-6 py-3 rounded-[8px] transition-colors mt-2"
                  >
                    Reset Filters
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-6">
                  {filteredProducts.map((product) => (
                    <PremiumProductCard 
                      key={product.id} 
                      product={product} 
                      onQuickAdd={() => {
                        window.dispatchEvent(new CustomEvent('pk_open_cart_drawer'));
                      }}
                    />
                  ))}
                </div>
              )}
            </div>

          </div>

        </div>
      </div>
    </>
  );
}

import { addToCart } from '../../services/cart';

/* Redesigned Product Card to match the reference */
function ProductCard({ product }) {
  const stars = Math.round(product.rating || 5);
  const baseTitle = product.title.replace(/\s*\d+\s*[gG]m?.*/i, '').trim();
  const weight = product.title.match(/\d+\s*[gG]m?/)?.[0] ?? 'Standard';

    return (
    <div 
      className="group flex flex-col justify-between bg-white border border-black/[0.06] hover:border-[#163728] rounded-[14px] overflow-hidden transition-all duration-[220ms] ease-in-out hover:-translate-y-1 hover:shadow-lg h-full relative"
    >
      {/* Badges container */}
      <div className="absolute top-5 left-5 z-10 flex flex-col gap-1.5">
        {product.isFeatured && (
          <span className="bg-[#163728] text-white text-[8px] font-bold tracking-widest uppercase px-2.5 py-1 rounded-[4px] border border-[#163728]/10 shadow-sm">
            Featured
          </span>
        )}
        {Boolean(product.originalPrice && Number(product.originalPrice) > Number(product.price)) && (
          <span className="bg-[#3E0F12] text-[#E6B747] text-[8px] font-bold tracking-widest uppercase px-2.5 py-1 rounded-[4px] border border-[#E6B747]/25 shadow-sm">
            Sale
          </span>
        )}
      </div>

      {/* Wishlist Button */}
      <button
        aria-label="Add to wishlist"
        className="absolute top-5 right-5 w-8 h-8 rounded-full bg-white/95 hover:bg-white border border-black/[0.06] hover:border-[#163728]/60 flex items-center justify-center transition-all z-10 shadow-sm hover:scale-105 active:scale-95"
      >
        <Heart className="w-3.5 h-3.5 text-[#5C534E] hover:text-[#3E0F12]" />
      </button>

      {/* Image container/panel with soft cream background */}
      <div className="w-[calc(100%-16px)] aspect-square bg-[#FAF6F0] rounded-[10px] overflow-hidden relative flex items-center justify-center mt-2 mx-2 shrink-0">
        <Link to={`/product/${product.id}`} className="w-full h-full flex items-center justify-center p-1.5 sm:p-2">
          <img
            src={product.image || '/assets/images/logo.png'}
            alt={product.title}
            className="w-full h-full object-contain transition-transform duration-[220ms] ease-in-out group-hover:scale-105"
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

      {/* Info section with clean layout */}
      <div className="p-5 flex flex-col flex-grow justify-between text-left gap-3">
        <div className="space-y-2">
          <Link to={`/product/${product.id}`}>
            <h3 className="font-serif text-[15px] font-bold text-[#2D0B0C] leading-snug group-hover:text-[#163728] transition-colors duration-[220ms] ease-in-out line-clamp-2 min-h-[44px]">
            {baseTitle}
          </h3>
          </Link>

          <p className="font-sans text-[11px] text-[#5C534E] leading-relaxed line-clamp-2 min-h-[32px]">
            {product.description}
          </p>

          <div className="flex items-center justify-between text-[11px] text-[#9E9087] pt-1">
            <span>{weight}</span>
            {/* Stars */}
            <div className="flex items-center gap-0.5">
              {Array.from({ length: 5 }).map((_, i) => (
                <Star
                  key={i}
                  className={`w-3 h-3 ${i < stars ? 'text-[#E6B747] fill-[#E6B747]' : 'text-gray-300 fill-gray-200'}`}
                />
              ))}
              <span className="text-[10px] text-[#5C534E] ml-1">({product.rating || '5.0'})</span>
            </div>
          </div>
        </div>

        {/* Price and Add to Cart wrapper */}
        <div className="flex items-center justify-between gap-2 pt-3 border-t border-black/[0.06]/35 mt-auto">
          <div className="flex items-baseline gap-1.5">
            <span className="font-sans text-[15px] font-bold text-[#163728]">
              From ₹{product.price}
            </span>
            {Boolean(product.originalPrice && Number(product.originalPrice) > Number(product.price)) && (
              <span className="font-sans text-[11px] text-[#9E9087] line-through">
                ₹{product.originalPrice}.00
              </span>
            )}
          </div>

          <Link 
            to={`/product/${product.id}`}
            className="w-8.5 h-8.5 bg-[#163728] hover:bg-[#0C1C12] text-white rounded-full flex items-center justify-center transition-all duration-[220ms] ease-in-out hover:scale-105 active:scale-95 shadow-sm shrink-0" 
            title="Select Options"
            aria-label="Select Options"
          >
            <ShoppingCart className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>
    </div>
  );
}
