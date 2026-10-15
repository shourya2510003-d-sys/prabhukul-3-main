import React, { useState, useEffect, useCallback } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import banner1Std from '../../assets/images/hero-banner-new-1.jpg';
import banner1Hd from '../../assets/images/hero-banner-new-1-hd.jpg';
import banner2Std from '../../assets/images/hero-banner-new-2.jpg';
import banner2Hd from '../../assets/images/hero-banner-new-2-hd.jpg';

const SLIDES = [
  {
    id: 1,
    image: banner1Hd,
    srcSet: `${banner1Std} 1024w, ${banner1Hd} 2048w`,
    alt: 'Prabhukul Authentic Hathras Hing - Taste the Difference, Trust the Tradition',
    link: '/shop'
  },
  {
    id: 2,
    image: banner2Hd,
    srcSet: `${banner2Std} 1024w, ${banner2Hd} 2048w`,
    alt: 'Prabhukul 40+ Years Expertise - Dharmendra Kumar & Sons',
    link: '/shop'
  }
];

const AUTO_SLIDE_INTERVAL = 6000; // 6 seconds auto-sliding limit

export default function Hero() {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  const nextSlide = useCallback(() => {
    setCurrentIndex((prev) => (prev + 1) % SLIDES.length);
  }, []);

  const prevSlide = useCallback(() => {
    setCurrentIndex((prev) => (prev - 1 + SLIDES.length) % SLIDES.length);
  }, []);

  // 6 seconds auto-slide effect
  useEffect(() => {
    if (isPaused) return;

    const timer = setInterval(() => {
      nextSlide();
    }, AUTO_SLIDE_INTERVAL);

    return () => clearInterval(timer);
  }, [isPaused, nextSlide]);

  return (
    <section
      id="hero-section"
      className="w-full bg-[#F8F3EA] overflow-hidden relative select-none"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      onTouchStart={() => setIsPaused(true)}
      onTouchEnd={() => setIsPaused(false)}
    >
      <div className="relative w-full overflow-hidden">
        {/* Slides Track */}
        <div
          className="flex transition-transform duration-700 ease-in-out w-full"
          style={{ transform: `translateX(-${currentIndex * 100}%)` }}
        >
          {SLIDES.map((slide, index) => (
            <div key={slide.id} className="min-w-full w-full flex-shrink-0">
              <a
                href={slide.link}
                className="block w-full cursor-pointer focus:outline-none"
                tabIndex={currentIndex === index ? 0 : -1}
              >
                <img
                  src={slide.image}
                  srcSet={slide.srcSet}
                  sizes="(max-width: 768px) 100vw, (max-width: 1200px) 100vw, 2048px"
                  alt={slide.alt}
                  width="2048"
                  height="768"
                  className="w-full h-auto block object-cover md:object-contain select-none"
                  loading={index === 0 ? 'eager' : 'lazy'}
                  decoding={index === 0 ? 'sync' : 'async'}
                  fetchPriority={index === 0 ? 'high' : 'auto'}
                  draggable={false}
                />
              </a>
            </div>
          ))}
        </div>

        {/* Navigation Arrows */}
        <button
          type="button"
          onClick={(e) => {
            e.preventDefault();
            prevSlide();
          }}
          aria-label="Previous Slide"
          className="absolute left-2 sm:left-4 top-1/2 -translate-y-1/2 w-8 h-8 sm:w-11 sm:h-11 rounded-full bg-black/35 hover:bg-black/60 backdrop-blur-md text-white flex items-center justify-center transition-all duration-200 shadow-lg hover:scale-105 active:scale-95 focus:outline-none z-20"
        >
          <ChevronLeft className="w-5 h-5 sm:w-6 sm:h-6" />
        </button>

        <button
          type="button"
          onClick={(e) => {
            e.preventDefault();
            nextSlide();
          }}
          aria-label="Next Slide"
          className="absolute right-2 sm:right-4 top-1/2 -translate-y-1/2 w-8 h-8 sm:w-11 sm:h-11 rounded-full bg-black/35 hover:bg-black/60 backdrop-blur-md text-white flex items-center justify-center transition-all duration-200 shadow-lg hover:scale-105 active:scale-95 focus:outline-none z-20"
        >
          <ChevronRight className="w-5 h-5 sm:w-6 sm:h-6" />
        </button>

        {/* Indicators / Dots */}
        <div className="absolute bottom-2 sm:bottom-4 left-1/2 -translate-x-1/2 flex items-center gap-2 sm:gap-2.5 z-20 bg-black/25 backdrop-blur-sm px-3 py-1.5 rounded-full">
          {SLIDES.map((_, index) => (
            <button
              key={index}
              type="button"
              onClick={() => setCurrentIndex(index)}
              aria-label={`Go to slide ${index + 1}`}
              className={`transition-all duration-300 rounded-full ${
                currentIndex === index
                  ? 'w-6 sm:w-8 h-2 sm:h-2.5 bg-[#E6B747] shadow-sm'
                  : 'w-2 sm:w-2.5 h-2 sm:h-2.5 bg-white/70 hover:bg-white'
              }`}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
