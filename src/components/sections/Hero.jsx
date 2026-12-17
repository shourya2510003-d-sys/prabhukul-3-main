import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { ChevronLeft, ChevronRight, ShoppingBag } from 'lucide-react';
import { getBlocks } from '../../services/db';

// Modern WebP & High-Definition Image Assets (Desktop)
import banner1Webp from '../../assets/images/hero-banner-new-1.webp';
import banner1HdWebp from '../../assets/images/hero-banner-new-1-hd.webp';
import banner1Jpg from '../../assets/images/hero-banner-new-1.jpg';
import banner1HdJpg from '../../assets/images/hero-banner-new-1-hd.jpg';

import banner2Webp from '../../assets/images/hero-banner-new-2.webp';
import banner2HdWebp from '../../assets/images/hero-banner-new-2-hd.webp';
import banner2Jpg from '../../assets/images/hero-banner-new-2.jpg';
import banner2HdJpg from '../../assets/images/hero-banner-new-2-hd.jpg';

import banner3Webp from '../../assets/images/hero-banner-new-3.webp';
import banner3HdWebp from '../../assets/images/hero-banner-new-3-hd.webp';
import banner3Jpg from '../../assets/images/hero-banner-new-3.jpg';
import banner3HdJpg from '../../assets/images/hero-banner-new-3-hd.jpg';

import banner4Webp from '../../assets/images/hero-banner-new-4.webp';
import banner4HdWebp from '../../assets/images/hero-banner-new-4-hd.webp';
import banner4Jpg from '../../assets/images/hero-banner-new-4.jpg';
import banner4HdJpg from '../../assets/images/hero-banner-new-4-hd.jpg';

import banner5Webp from '../../assets/images/hero-banner-new-5.webp';
import banner5HdWebp from '../../assets/images/hero-banner-new-5-hd.webp';
import banner5Jpg from '../../assets/images/hero-banner-new-5.jpg';
import banner5HdJpg from '../../assets/images/hero-banner-new-5-hd.jpg';

// Dedicated Mobile Banners (from 'hero banner prabhukul mobile view' 1.jpeg - 4.jpeg)
import mobileBanner1 from '../../assets/images/mobile-hero/1.jpeg';
import mobileBanner2 from '../../assets/images/mobile-hero/2.jpeg';
import mobileBanner3 from '../../assets/images/mobile-hero/3-new.png';
import mobileBanner4 from '../../assets/images/mobile-hero/4-new.png';
import heroDesktop1New from '../../assets/images/hero-desktop-1-new.png';

const MOBILE_SLIDES = [mobileBanner1, mobileBanner4, mobileBanner3, mobileBanner2];

const SLIDES = [
  {
    id: 1,
    webpSrcSet: heroDesktop1New,
    fallbackSrc: heroDesktop1New,
    fallbackSrcSet: heroDesktop1New,
    alt: 'Prabhukul Authentic Hathras Hing - Pure Taste, Trust & Tradition',
    link: '/shop'
  },
  {
    id: 2,
    webpSrcSet: `${banner2Webp} 1920w, ${banner2HdWebp} 2560w`,
    fallbackSrc: banner2HdJpg,
    fallbackSrcSet: `${banner2Jpg} 1920w, ${banner2HdJpg} 2560w`,
    alt: 'Prabhukul 40+ Years of Purity & Heritage Hathras Hing',
    link: '/shop'
  },
  {
    id: 3,
    webpSrcSet: `${banner3Webp} 1920w, ${banner3HdWebp} 2560w`,
    fallbackSrc: banner3HdJpg,
    fallbackSrcSet: `${banner3Jpg} 1920w, ${banner3HdJpg} 2560w`,
    alt: 'Prabhukul Premium Hing & Traditional Digestives Selection',
    link: '/shop'
  },
  {
    id: 4,
    webpSrcSet: `${banner4Webp} 1920w, ${banner4HdWebp} 2560w`,
    fallbackSrc: banner4HdJpg,
    fallbackSrcSet: `${banner4Jpg} 1920w, ${banner4HdJpg} 2560w`,
    alt: 'Prabhukul Special Offers & Premium Wellness Collection',
    link: '/shop'
  }
];

const AUTO_SLIDE_INTERVAL = 2000; // 2 seconds auto-sliding limit

export default function Hero() {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [heroConfig, setHeroConfig] = useState(null);
  const mobileScrollRef = React.useRef(null);

  useEffect(() => {
    const loadHeroConfig = () => {
      const blocks = getBlocks();
      setHeroConfig(blocks.hero || null);
    };

    loadHeroConfig();

    const handleUpdate = () => loadHeroConfig();
    window.addEventListener('pk_draft_updated', handleUpdate);
    window.addEventListener('pk_data_updated', handleUpdate);
    return () => {
      window.removeEventListener('pk_draft_updated', handleUpdate);
      window.removeEventListener('pk_data_updated', handleUpdate);
    };
  }, []);

  const activeSlides = useMemo(() => {
    if (heroConfig?.image && typeof heroConfig.image === 'string' && heroConfig.image.trim() !== '') {
      const customSlide = {
        id: 'custom-hero-banner',
        isCustom: true,
        src: heroConfig.image,
        alt: heroConfig.heading || 'Prabhukul Special Offers & Premium Asafoetida',
        link: heroConfig.ctaLink || '/shop'
      };
      return [customSlide, ...SLIDES];
    }
    return SLIDES;
  }, [heroConfig]);

  const nextSlide = useCallback(() => {
    setCurrentIndex((prev) => (prev + 1) % activeSlides.length);
  }, [activeSlides.length]);

  const prevSlide = useCallback(() => {
    setCurrentIndex((prev) => (prev - 1 + activeSlides.length) % activeSlides.length);
  }, [activeSlides.length]);

  // 2 seconds auto-slide effect (desktop + mobile)
  useEffect(() => {
    if (isPaused) return;

    const timer = setInterval(() => {
      nextSlide();
    }, AUTO_SLIDE_INTERVAL);

    return () => clearInterval(timer);
  }, [isPaused, nextSlide]);

  useEffect(() => {
    const el = mobileScrollRef.current;
    if (!el) return;
    const targetLeft = (currentIndex % MOBILE_SLIDES.length) * el.clientWidth;
    el.scrollTo({ left: targetLeft, behavior: 'smooth' });
  }, [currentIndex]);

  return (
    <section
      id="hero-section"
      className="w-full bg-[#F8F3EA] overflow-hidden relative select-none"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      onTouchStart={() => setIsPaused(true)}
      onTouchEnd={() => setIsPaused(false)}
    >
      <h1 className="sr-only">Prabhukul Pure Hathras Hing &amp; Artisanal Digestives</h1>

      {/* ── MOBILE VIEW: Touch-Swipeable 4-Banner Carousel (Hidden Scrollbar) ── */}
      <div
        ref={mobileScrollRef}
        className="flex sm:hidden w-full overflow-x-auto snap-x snap-mandatory [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]"
      >
        {MOBILE_SLIDES.map((src, idx) => (
          <Link
            key={idx}
            to="/shop"
            className="relative block w-full min-w-full shrink-0 snap-center aspect-[1000/1500] overflow-hidden cursor-pointer focus:outline-none"
            aria-label="Shop Prabhukul Pure Hathras Hing"
          >
            <img
              src={src}
              alt={`Prabhukul Hing - Heritage Banner ${idx + 1}`}
              width="1000"
              height="1500"
              className="w-full h-full object-cover block select-none"
              loading={idx === 0 ? 'eager' : 'lazy'}
              decoding={idx === 0 ? 'sync' : 'async'}
              fetchPriority={idx === 0 ? 'high' : 'auto'}
              draggable={false}
            />
          </Link>
        ))}
      </div>

      {/* ── DESKTOP & TABLET VIEW: Wide Multi-Slide Carousel ── */}
      <div className="hidden sm:block relative w-full overflow-hidden">
        {/* Slides Track */}
        <div
          className="flex transition-transform duration-700 ease-in-out w-full"
          style={{ transform: `translateX(-${currentIndex * 100}%)` }}
        >
          {activeSlides.map((slide, index) => (
            <div key={slide.id} className="min-w-full w-full flex-shrink-0">
              <Link
                to={slide.link}
                className="block w-full cursor-pointer focus:outline-none"
                tabIndex={currentIndex === index ? 0 : -1}
              >
                {slide.isCustom ? (
                  <img
                    src={slide.src}
                    alt={slide.alt}
                    width="1920"
                    height="900"
                    className="w-full h-full block object-cover select-none"
                    style={{ aspectRatio: '1920 / 900' }}
                    loading={index === 0 ? 'eager' : 'lazy'}
                    decoding={index === 0 ? 'sync' : 'async'}
                    fetchPriority={index === 0 ? 'high' : 'auto'}
                    draggable={false}
                  />
                ) : (
                  <picture className="block w-full">
                    <source
                      type="image/webp"
                      srcSet={slide.webpSrcSet}
                      sizes="(max-width: 768px) 100vw, (max-width: 1440px) 100vw, 2560px"
                    />
                    <img
                      src={slide.fallbackSrc}
                      srcSet={slide.fallbackSrcSet}
                      sizes="(max-width: 768px) 100vw, (max-width: 1440px) 100vw, 2560px"
                      alt={slide.alt}
                      width="1920"
                      height="900"
                      className="w-full h-full block object-cover select-none"
                      style={{ aspectRatio: '1920 / 900' }}
                      loading={index === 0 ? 'eager' : 'lazy'}
                      decoding={index === 0 ? 'sync' : 'async'}
                      fetchPriority={index === 0 ? 'high' : 'auto'}
                      draggable={false}
                    />
                  </picture>
                )}
              </Link>
            </div>
          ))}
        </div>

        {/* Navigation Arrows (Visible on desktop & tablet) */}
        <button
          type="button"
          onClick={(e) => {
            e.preventDefault();
            prevSlide();
          }}
          aria-label="Previous Slide"
          className="hidden sm:flex absolute left-2 sm:left-4 top-1/2 -translate-y-1/2 w-11 h-11 rounded-full bg-black/40 hover:bg-black/70 backdrop-blur-md text-white items-center justify-center transition-all duration-200 shadow-lg hover:scale-105 active:scale-95 focus:outline-none z-20 cursor-pointer"
        >
          <ChevronLeft className="w-6 h-6" />
        </button>

        <button
          type="button"
          onClick={(e) => {
            e.preventDefault();
            nextSlide();
          }}
          aria-label="Next Slide"
          className="hidden sm:flex absolute right-2 sm:right-4 top-1/2 -translate-y-1/2 w-11 h-11 rounded-full bg-black/40 hover:bg-black/70 backdrop-blur-md text-white items-center justify-center transition-all duration-200 shadow-lg hover:scale-105 active:scale-95 focus:outline-none z-20 cursor-pointer"
        >
          <ChevronRight className="w-6 h-6" />
        </button>

        {/* Indicators / Dots */}
        <div className="absolute bottom-1.5 sm:bottom-4 left-1/2 -translate-x-1/2 flex items-center gap-1 sm:gap-2 z-20 bg-black/25 backdrop-blur-xs px-2.5 py-1 rounded-full">
          {activeSlides.map((_, index) => (
            <button
              key={index}
              type="button"
              onClick={() => setCurrentIndex(index)}
              aria-label={`Go to slide ${index + 1}`}
              className="p-1 flex items-center justify-center focus:outline-none cursor-pointer"
            >
              <span
                className={`block transition-all duration-300 rounded-full ${
                  currentIndex === index
                    ? 'w-4 sm:w-8 h-1.5 sm:h-2.5 bg-[#E6B747] shadow-sm'
                    : 'w-1.5 sm:w-2.5 h-1.5 sm:h-2.5 bg-white/70 hover:bg-white'
                }`}
              />
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
