import React, { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ChevronLeft, ChevronRight, ShoppingBag, Heart, Zap } from 'lucide-react';
import { getProducts } from '../../services/db';
import { bestSellerIds } from '../../data/homeData';
import { addToCart } from '../../services/cart';

export default function PremiumProducts() {
  const [products, setProducts] = useState([]);
  const [selectedVariants, setSelectedVariants] = useState({});
  const [isPaused, setIsPaused] = useState(false);
  const [wishlist, setWishlist] = useState({});
  const [activeDot, setActiveDot] = useState(0);
  const [isMobile, setIsMobile] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth < 768 : false
  );
  const scrollRef = useRef(null);
  const sectionRef = useRef(null);
  const desktopVideoRef = useRef(null);
  const mobileVideoRef = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    const mq = window.matchMedia('(max-width: 767px)');
    const onChange = (e) => setIsMobile(e.matches);
    setIsMobile(mq.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  // Pause background videos when off-screen to prevent scroll lag
  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        const isDesktop = window.innerWidth >= 768;
        const vid = isDesktop ? desktopVideoRef.current : mobileVideoRef.current;
        if (!vid) return;
        if (entry.isIntersecting) {
          vid.play().catch(() => {});
        } else {
          vid.pause();
        }
      },
      { threshold: 0.1 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const all = getProducts();
    const curated = bestSellerIds
      .map((id) => all.find((p) => p.id === id))
      .filter(Boolean);
    const list = (curated.length > 0 ? curated : all.slice(0, 8)).map((prod) => {
      const baseName = (prod.title || '').split('(')[0].replace(/\d+\s*(GM|G|KG)/i, '').trim().toLowerCase();
      const variants = all
        .filter((p) => (p.title || '').split('(')[0].replace(/\d+\s*(GM|G|KG)/i, '').trim().toLowerCase() === baseName)
        .sort((a, b) => Number(b.price || 0) - Number(a.price || 0));
      const highest = variants[0] || prod;
      return { ...highest, _variants: variants.length > 1 ? variants : [highest] };
    });
    setProducts(list);
  }, []);

  // Auto-sliding animation
  useEffect(() => {
    if (isPaused || products.length === 0) return;
    const interval = setInterval(() => {
      const el = scrollRef.current;
      if (!el) return;
      if (el.scrollLeft + el.clientWidth >= el.scrollWidth - 10) {
        el.scrollTo({ left: 0, behavior: 'smooth' });
      } else {
        el.scrollBy({ left: 260, behavior: 'smooth' });
      }
    }, 3000);
    return () => clearInterval(interval);
  }, [isPaused, products]);

  const scroll = (dir) => {
    if (!scrollRef.current) return;
    scrollRef.current.scrollBy({ left: dir * 280, behavior: 'smooth' });
  };

  const handleAddToCart = (e, product) => {
    e.preventDefault();
    addToCart(product, 1);
    window.dispatchEvent(new CustomEvent('pk_open_cart_drawer'));
  };

  const handleBuyNow = (e, product) => {
    e.preventDefault();
    addToCart(product, 1);
    navigate('/checkout');
  };

  const toggleWishlist = (e, id) => {
    e.preventDefault();
    setWishlist((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  if (products.length === 0) return null;

  return (
    <section
      ref={sectionRef}
      className="w-full py-10 sm:py-14 bg-[#FAF6F0] relative overflow-hidden"
      id="premium-products"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      onTouchStart={() => setIsPaused(true)}
      onTouchEnd={() => setIsPaused(false)}
    >
      {/* Background Video (Reactive to viewport resize/DevTools) */}
      <video
        key={isMobile ? 'mobile-vid' : 'desktop-vid'}
        ref={isMobile ? mobileVideoRef : desktopVideoRef}
        src={isMobile ? '/assets/videos/premium-products-mobile-bg.mp4' : '/assets/videos/premium-products-bg.mp4'}
        autoPlay
        loop
        muted
        playsInline
        preload="auto"
        onCanPlay={(e) => e.currentTarget.play().catch(() => {})}
        style={{ transform: 'translateZ(0)', willChange: 'transform' }}
        className="absolute inset-0 w-full h-full object-cover pointer-events-none z-0"
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="text-center mb-7 sm:mb-9">
          <h2 className="font-serif text-2xl sm:text-4xl md:text-[40px] font-black tracking-tight text-[#2D0B0C]">
            Premium <span className="italic text-[#8D1B1C] underline decoration-[#E6B747]/70 decoration-2 underline-offset-4">Products</span>
          </h2>
          <div className="flex items-center justify-center gap-2 mt-2">
            <div className="w-8 h-[1px] bg-[#D4A64A]" />
            <span className="text-[#D4A64A] text-xs">❖</span>
            <div className="w-8 h-[1px] bg-[#D4A64A]" />
          </div>
        </div>

        <div className="relative group/slider">
          {/* Left Arrow (Auto-hide, visible on hover) */}
          <button
            type="button"
            onClick={() => scroll(-1)}
            aria-label="Previous premium products"
            className="hidden md:flex items-center justify-center w-8 h-8 rounded-full bg-[#8D1B1C] text-white shadow-md hover:bg-[#6c1415] absolute -left-3 top-[40%] -translate-y-1/2 z-10 cursor-pointer opacity-0 group-hover/slider:opacity-100 transition-opacity duration-200"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>

          {/* Horizontal Auto-Sliding Cards */}
          <div
            ref={scrollRef}
            onScroll={() => {
              const el = scrollRef.current;
              if (!el) return;
              const max = el.scrollWidth - el.clientWidth;
              if (max > 0) setActiveDot(Math.round((el.scrollLeft / max) * 3));
            }}
            className="flex gap-4 sm:gap-5 overflow-x-auto snap-x snap-mandatory pb-2 -mx-4 px-4 md:mx-0 md:px-0 [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]"
          >
            {products.map((baseProd) => {
              const product = selectedVariants[baseProd.id] || baseProd;
              const price = Number(product.price || 0);
              const mrp = Number(product.originalPrice || 0);
              const discountPct = mrp > price ? Math.round(((mrp - price) / mrp) * 100) : 0;
              return (
              <div
                key={baseProd.id}
                className="group shrink-0 w-[56vw] sm:w-[220px] md:w-[calc(25%-15px)] snap-center bg-white rounded-2xl border border-[#E8DDD0] shadow-xs hover:shadow-lg hover:border-[#D4A64A] transition-all duration-300 overflow-hidden flex flex-col justify-between"
              >
                <Link to={`/product/${product.slug || product.id}`} className="block relative">
                  {discountPct > 0 && (
                    <span className="absolute top-2.5 left-2.5 z-10 px-2 py-0.5 rounded-full bg-emerald-600 text-white text-[9.5px] font-extrabold tracking-wide shadow-xs">
                      {discountPct}% OFF
                    </span>
                  )}
                  <div className="w-full aspect-square bg-white overflow-hidden p-3">
                    <img
                      src={product.image}
                      alt={product.title}
                      loading="lazy"
                      decoding="async"
                      className="w-full h-full object-contain group-hover:scale-105 transition-transform duration-300"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={(e) => toggleWishlist(e, product.id)}
                    aria-label="Add to wishlist"
                    className={`absolute top-2.5 right-2.5 p-1.5 rounded-full border shadow-xs transition-colors cursor-pointer ${
                      wishlist[product.id]
                        ? 'bg-[#8D1B1C] text-white border-[#8D1B1C]'
                        : 'bg-white/90 text-[#8D1B1C] border-[#E8DDD0] hover:bg-[#8D1B1C] hover:text-white'
                    }`}
                  >
                    <Heart className={`w-3.5 h-3.5 ${wishlist[product.id] ? 'fill-current' : ''}`} />
                  </button>
                </Link>

                <div className="p-3.5 flex flex-col gap-2.5 border-t border-[#F4ECE1] text-center">
                  <Link to={`/product/${product.slug || product.id}`}>
                    <h3 className="text-xs sm:text-[13.5px] font-bold text-[#2D0B0C] group-hover:text-[#8D1B1C] transition-colors line-clamp-2 min-h-[36px]">
                      {product.title}
                    </h3>
                  </Link>

                  <div className="flex items-center justify-between gap-2 px-1">
                    <div className="flex items-baseline gap-1.5">
                      <span className="text-sm font-extrabold text-[#8D1B1C]">
                        ₹{price.toFixed(0)}
                      </span>
                      {mrp > price && (
                        <span className="text-[11px] text-stone-400 line-through">
                          ₹{mrp.toFixed(0)}
                        </span>
                      )}
                    </div>

                    {baseProd._variants && baseProd._variants.length > 1 && (
                      <select
                        value={product.id}
                        onChange={(e) => {
                          const found = baseProd._variants.find((v) => String(v.id) === e.target.value);
                          if (found) setSelectedVariants((prev) => ({ ...prev, [baseProd.id]: found }));
                        }}
                        aria-label="Select pack weight"
                        className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-[#FAF6F0] text-[#2D0B0C] border border-[#E8DDD0] focus:outline-none cursor-pointer"
                      >
                        {baseProd._variants.map((v) => {
                          const weightMatch = (v.title || '').match(/\d+\s*(GM|G|KG)/i);
                          const label = weightMatch ? weightMatch[0].toUpperCase() : 'Pack';
                          return (
                            <option key={v.id} value={v.id}>
                              {label}
                            </option>
                          );
                        })}
                      </select>
                    )}
                  </div>

                  {/* Buy Now + Add to Cart */}
                  <div className="flex items-center gap-1.5 pt-0.5">
                    <button
                      type="button"
                      onClick={(e) => handleBuyNow(e, product)}
                      className="flex-1 py-1.5 px-2 rounded-lg bg-[#2D0B0C] hover:bg-[#3E0F12] text-white text-[11px] font-bold flex items-center justify-center gap-1 transition-colors cursor-pointer"
                    >
                      <Zap className="w-3 h-3 text-[#E6B747]" />
                      <span>Buy Now</span>
                    </button>
                    <button
                      type="button"
                      onClick={(e) => handleAddToCart(e, product)}
                      className="flex-1 py-1.5 px-2 rounded-lg bg-[#8D1B1C] hover:bg-[#6c1415] text-white text-[11px] font-bold flex items-center justify-center gap-1 transition-colors cursor-pointer"
                    >
                      <ShoppingBag className="w-3 h-3" />
                      <span>Add</span>
                    </button>
                  </div>
                </div>
              </div>
              );
            })}
          </div>

          {/* Right Arrow (Auto-hide, visible on hover) */}
          <button
            type="button"
            onClick={() => scroll(1)}
            aria-label="Next premium products"
            className="hidden md:flex items-center justify-center w-8 h-8 rounded-full bg-[#8D1B1C] text-white shadow-md hover:bg-[#6c1415] absolute -right-3 top-[40%] -translate-y-1/2 z-10 cursor-pointer opacity-0 group-hover/slider:opacity-100 transition-opacity duration-200"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>

        {/* Minimal Dots */}
        <div className="flex items-center justify-center gap-1.5 mt-4">
          {[0, 1, 2, 3].map((dot) => (
            <button
              key={dot}
              type="button"
              aria-label={`Slide ${dot + 1}`}
              onClick={() => {
                const el = scrollRef.current;
                if (!el) return;
                const max = el.scrollWidth - el.clientWidth;
                el.scrollTo({ left: (max / 3) * dot, behavior: 'smooth' });
              }}
              className={`h-1.5 rounded-full transition-all duration-300 cursor-pointer ${
                activeDot === dot ? 'w-5 bg-[#8D1B1C]' : 'w-1.5 bg-[#8D1B1C]/25'
              }`}
            />
          ))}
        </div>

        {/* View All Button */}
        <div className="mt-5 text-center">
          <Link
            to="/shop"
            className="inline-block px-6 py-2 rounded-md border border-[#2D0B0C]/40 bg-white/80 text-xs font-bold text-[#2D0B0C] hover:bg-[#8D1B1C] hover:text-white hover:border-[#8D1B1C] transition-colors"
          >
            View All
          </Link>
        </div>
      </div>
    </section>
  );
}
