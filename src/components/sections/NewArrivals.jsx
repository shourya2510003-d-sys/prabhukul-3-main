import React, { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ChevronLeft, ChevronRight, Heart, Minus, Plus, ShoppingBag, Zap } from 'lucide-react';
import { getProducts } from '../../services/db';
import { addToCart } from '../../services/cart';

export default function NewArrivals() {
  const [products, setProducts] = useState([]);
  const [selectedVariants, setSelectedVariants] = useState({});
  const [quantities, setQuantities] = useState({});
  const [isPaused, setIsPaused] = useState(false);
  const [activeDot, setActiveDot] = useState(0);
  const [isMobile, setIsMobile] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth < 768 : false
  );
  const scrollRef = useRef(null);
  const sectionRef = useRef(null);
  const mobileVideoRef = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    const mq = window.matchMedia('(max-width: 767px)');
    const onChange = (e) => setIsMobile(e.matches);
    setIsMobile(mq.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  // Pause background video when off-screen to prevent scroll lag
  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        const vid = mobileVideoRef.current;
        if (!vid || window.innerWidth >= 768) return;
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
    const sequenceSpecs = [
      {
        match: (t) => t.includes('ideal hing'),
        fallback: {
          id: 'na-ideal-hing',
          title: 'Ideal Hing',
          price: 120,
          originalPrice: 140,
          image: '/assets/images/super-compound-hing.png',
          slug: 'ideal-hing',
        },
      },
      {
        match: (t) => t.includes('choice hing'),
        fallback: {
          id: 'na-choice-hing',
          title: 'Choice Hing',
          price: 150,
          originalPrice: 175,
          image: '/assets/images/hero-pink-box.png',
          slug: 'choice-hing',
        },
      },
      {
        match: (t) => t.includes('prime hing'),
        fallback: {
          id: 'na-prime-hing',
          title: 'Prime Hing',
          price: 180,
          originalPrice: 210,
          image: '/assets/images/super-compound-hing.png',
          slug: 'prime-hing',
        },
      },
      { match: (t) => t.includes('special candy') || t.includes('candy') },
      { match: (t) => t.includes('pudhina') || t.includes('pudina') },
      { match: (t) => t.includes('soodhi') || t.includes('soodh') || t.includes('haar') },
      { match: (t) => t.includes('aam papad') && (t.includes('meetha') || t.includes('sweet')) },
      { match: (t) => t.includes('aam papad') && t.includes('masala') },
    ];

    const ordered = [];
    const usedIds = new Set();
    for (const spec of sequenceSpecs) {
      const found = all.find((p) => !usedIds.has(p.id) && spec.match((p.title || '').toLowerCase()));
      if (found) {
        usedIds.add(found.id);
        ordered.push(found);
      } else if (spec.fallback) {
        ordered.push(spec.fallback);
      }
    }
    setProducts(ordered);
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
    }, 3200);
    return () => clearInterval(interval);
  }, [isPaused, products]);

  const scroll = (dir) => {
    if (!scrollRef.current) return;
    scrollRef.current.scrollBy({ left: dir * 300, behavior: 'smooth' });
  };

  const handleAdd = (e, product) => {
    e.preventDefault();
    const qty = quantities[product.id] || 1;
    addToCart(product, qty);
    window.dispatchEvent(new CustomEvent('pk_open_cart_drawer'));
  };

  const handleBuyNow = (e, product) => {
    e.preventDefault();
    const qty = quantities[product.id] || 1;
    addToCart(product, qty);
    navigate('/checkout');
  };

  const updateQty = (e, productId, delta) => {
    e.preventDefault();
    e.stopPropagation();
    setQuantities((prev) => {
      const current = prev[productId] || 1;
      return { ...prev, [productId]: Math.max(1, current + delta) };
    });
  };

  if (products.length === 0) return null;

  return (
    <section
      ref={sectionRef}
      className="w-full py-10 sm:py-14 bg-[#F7F3EC] border-t border-[#E8DDD0] relative overflow-hidden"
      id="new-arrivals"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      onTouchStart={() => setIsPaused(true)}
      onTouchEnd={() => setIsPaused(false)}
    >
      {/* Background Video (Phone View Only, reactive to resize/DevTools) */}
      {isMobile && (
        <video
          ref={mobileVideoRef}
          autoPlay
          loop
          muted
          playsInline
          preload="metadata"
          style={{ transform: 'translateZ(0)', willChange: 'transform' }}
          className="absolute inset-0 w-full h-full object-cover object-center pointer-events-none"
        >
          <source src="/assets/videos/new-arrivals-mobile-bg.mp4" type="video/mp4" />
        </video>
      )}

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <h2 className="font-serif text-2xl sm:text-3xl font-extrabold text-[#2D0B0C] text-center mb-7 sm:mb-9">
          New Arrivals
        </h2>

        <div className="relative group/slider">
          <button
            type="button"
            onClick={() => scroll(-1)}
            aria-label="Previous new arrivals"
            className="hidden md:flex items-center justify-center w-8 h-8 rounded-full bg-[#8D1B1C] text-white shadow-md hover:bg-[#6c1415] absolute -left-3 top-[42%] -translate-y-1/2 z-10 cursor-pointer opacity-0 group-hover/slider:opacity-100 transition-opacity duration-200"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>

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
              const all = getProducts();
              const baseName = (baseProd.title || '').split('(')[0].replace(/\d+\s*(GM|G|KG)/i, '').trim().toLowerCase();
              const variants = all
                .filter((p) => (p.title || '').split('(')[0].replace(/\d+\s*(GM|G|KG)/i, '').trim().toLowerCase() === baseName)
                .sort((a, b) => Number(b.price || 0) - Number(a.price || 0));
              const product = selectedVariants[baseProd.id] || baseProd;
              const price = Number(product.price || 0);
              const mrp = Number(product.originalPrice || 0);
              const discountPct = mrp > price ? Math.round(((mrp - price) / mrp) * 100) : 0;
              return (
              <div
                key={baseProd.id}
                className="shrink-0 w-[64vw] sm:w-[240px] md:w-[calc(25%-15px)] snap-center bg-white rounded-xl border border-[#E8DDD0] shadow-xs hover:shadow-lg transition-all overflow-hidden flex flex-col justify-between"
              >
                <div className="relative">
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
                        className="w-full h-full object-contain hover:scale-105 transition-transform duration-300"
                      />
                    </div>
                  </Link>
                  <Link
                    to={`/product/${product.slug || product.id}`}
                    aria-label="Add to wishlist"
                    className="absolute top-2.5 right-2.5 z-10 p-1.5 rounded-full bg-white/90 border border-[#E8DDD0] text-[#8D1B1C] hover:bg-[#8D1B1C] hover:text-white shadow-xs transition-colors"
                  >
                    <Heart className="w-3.5 h-3.5" />
                  </Link>
                </div>

                <div className="p-3.5 sm:p-4 text-center flex flex-col gap-2.5 border-t border-[#F4ECE1]">
                  <Link to={`/product/${product.slug || product.id}`}>
                    <h3 className="text-xs sm:text-[13.5px] font-bold text-[#2D0B0C] line-clamp-2 min-h-[36px] hover:text-[#8D1B1C] transition-colors">
                      {product.title}
                    </h3>
                  </Link>

                  <div className="flex items-center justify-between gap-2 px-0.5">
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

                    {variants.length > 1 && (
                      <select
                        value={product.id}
                        onChange={(e) => {
                          const found = variants.find((v) => String(v.id) === e.target.value);
                          if (found) setSelectedVariants((prev) => ({ ...prev, [baseProd.id]: found }));
                        }}
                        aria-label="Select pack size"
                        className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-[#FAF6F0] text-[#2D0B0C] border border-[#E8DDD0] focus:outline-none cursor-pointer"
                      >
                        {variants.map((v) => {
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

                  {/* Quantity Selector */}
                  <div className="flex items-center justify-between bg-[#FAF6F0] border border-[#E8DDD0] rounded-lg px-2 py-1">
                    <span className="text-[10px] font-semibold text-gray-600">Qty</span>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={(e) => updateQty(e, product.id, -1)}
                        aria-label="Decrease quantity"
                        className="w-5 h-5 rounded bg-white border border-[#E8DDD0] flex items-center justify-center text-[#2D0B0C] hover:bg-[#8D1B1C] hover:text-white transition-colors cursor-pointer"
                      >
                        <Minus className="w-3 h-3" />
                      </button>
                      <span className="text-xs font-bold text-[#2D0B0C] min-w-[16px] text-center">
                        {quantities[product.id] || 1}
                      </span>
                      <button
                        type="button"
                        onClick={(e) => updateQty(e, product.id, 1)}
                        aria-label="Increase quantity"
                        className="w-5 h-5 rounded bg-white border border-[#E8DDD0] flex items-center justify-center text-[#2D0B0C] hover:bg-[#8D1B1C] hover:text-white transition-colors cursor-pointer"
                      >
                        <Plus className="w-3 h-3" />
                      </button>
                    </div>
                  </div>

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
                      onClick={(e) => handleAdd(e, product)}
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

          <button
            type="button"
            onClick={() => scroll(1)}
            aria-label="Next new arrivals"
            className="hidden md:flex items-center justify-center w-8 h-8 rounded-full bg-[#8D1B1C] text-white shadow-md hover:bg-[#6c1415] absolute -right-3 top-[42%] -translate-y-1/2 z-10 cursor-pointer opacity-0 group-hover/slider:opacity-100 transition-opacity duration-200"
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

        <div className="mt-5 text-center">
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
