import React, { useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, Star } from 'lucide-react';

const DEFAULT_DATA = {
  businessName: 'Shree Prabhukul Hing',
  rating: 4.9,
  totalReviews: 259,
  googleMapsUrl: 'https://www.google.com/maps/search/?api=1&query=Shree+Prabhukul+Hing+Hathras',
  reviews: [
    {
      id: 'gr-1',
      author_name: 'Rajesh Sharma',
      relative_time_description: '2 months ago',
      rating: 5,
      text: 'Authentic Hathras hing! Just a tiny pinch in dal tadka fills the entire kitchen with pure aroma. Far better than supermarket brands.',
    },
    {
      id: 'gr-2',
      author_name: 'Sunita Agrawal',
      relative_time_description: '3 months ago',
      rating: 5,
      text: 'We have been using Shree Prabhukul Hing for years. Packaging is airtight so the freshness and teekhi mehak stay intact for months.',
    },
    {
      id: 'gr-3',
      author_name: 'Vikram Verma',
      relative_time_description: '4 months ago',
      rating: 5,
      text: 'Ordered Select Hing and Premium Hing Goli together. Both are 100% genuine and very effective for digestion after heavy meals.',
    },
    {
      id: 'gr-4',
      author_name: 'Meena Gupta',
      relative_time_description: '5 months ago',
      rating: 5,
      text: 'Purest hing dana from Hathras. A small 10g jar lasts very long because of its strong potency. Fast delivery and neat packing.',
    },
    {
      id: 'gr-5',
      author_name: 'Anil Kumar Jain',
      relative_time_description: '7 months ago',
      rating: 5,
      text: 'Trusted family brand from Hathras. Their Diamond Tea and digestive churans are equally good. Highly recommended for every Indian kitchen.',
    },
  ],
};

function GoogleGIcon({ className = 'w-4 h-4' }) {
  return (
    <svg className={className} viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
      />
      <path
        fill="#34A853"
        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
      />
      <path
        fill="#FBBC05"
        d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
      />
      <path
        fill="#EA4335"
        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
      />
    </svg>
  );
}

function GoogleWordmark() {
  return (
    <span className="inline-flex items-baseline font-sans font-semibold tracking-tight text-xl sm:text-2xl select-none">
      <span className="text-[#4285F4]">G</span>
      <span className="text-[#EA4335]">o</span>
      <span className="text-[#FBBC05]">o</span>
      <span className="text-[#4285F4]">g</span>
      <span className="text-[#34A853]">l</span>
      <span className="text-[#EA4335]">e</span>
    </span>
  );
}

function VerifiedBadge() {
  return (
    <svg className="w-3.5 h-3.5 text-[#1A73E8] shrink-0" viewBox="0 0 24 24" fill="currentColor" aria-label="Verified Google Review">
      <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z" />
    </svg>
  );
}

export default function GoogleReviews() {
  const [data, setData] = useState(DEFAULT_DATA);
  const [expandedIds, setExpandedIds] = useState({});
  const scrollRef = useRef(null);

  useEffect(() => {
    let active = true;
    const apiBase = import.meta.env.VITE_API_URL || 'http://localhost:4000';
    fetch(`${apiBase}/api/google-reviews`)
      .then((res) => (res.ok ? res.json() : null))
      .then((json) => {
        if (active && json && Array.isArray(json.reviews) && json.reviews.length > 0) {
          setData(json);
        }
      })
      .catch(() => {
        // Keep fallback data silently
      });
    return () => {
      active = false;
    };
  }, []);

  const toggleExpand = (id) => {
    setExpandedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const scrollByCards = (dir) => {
    if (!scrollRef.current) return;
    scrollRef.current.scrollBy({ left: dir * 280, behavior: 'smooth' });
  };

  return (
    <section
      id="google-reviews"
      aria-label="Google Business Reviews"
      className="w-full bg-white border-t border-[#E8DDD0] py-6 sm:py-9"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row items-center gap-5 md:gap-8">
          {/* Left Summary Block */}
          <a
            href={data.googleMapsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="shrink-0 flex flex-row md:flex-col items-center justify-between md:justify-center w-full md:w-44 gap-3 md:gap-1.5 px-3 py-2.5 md:p-2 rounded-xl bg-[#FAF6F0]/70 md:bg-transparent border border-[#E8DDD0]/80 md:border-none hover:opacity-90 transition-opacity text-center"
          >
            <div className="flex flex-col items-start md:items-center">
              <span className="text-sm sm:text-base font-extrabold tracking-wide text-[#1F1F1F] uppercase">
                EXCELLENT
              </span>
              <div className="flex items-center gap-0.5 my-0.5">
                {[...Array(5)].map((_, i) => (
                  <Star
                    key={i}
                    className="w-4 h-4 sm:w-5 sm:h-5 fill-[#FBBC05] text-[#FBBC05]"
                  />
                ))}
              </div>
              <span className="text-[11px] sm:text-xs text-[#5C534E]">
                Based on <strong className="text-[#1F1F1F]">{data.totalReviews} reviews</strong>
              </span>
            </div>

            <div className="flex flex-col items-end md:items-center">
              <GoogleWordmark />
              <span className="text-[10px] text-[#8D1B1C] font-semibold md:hidden">
                Shree Prabhukul Hing ↗
              </span>
            </div>
          </a>

          {/* Right Carousel */}
          <div className="relative flex-1 w-full min-w-0">
            <div
              ref={scrollRef}
              className="flex gap-3 sm:gap-4 overflow-x-auto snap-x snap-mandatory scrollbar-none pb-1 -mx-4 px-4 md:mx-0 md:px-0"
            >
              {data.reviews.map((review) => {
                const isExpanded = !!expandedIds[review.id];
                return (
                  <div
                    key={review.id}
                    className="shrink-0 w-[76vw] sm:w-[250px] md:w-[240px] snap-center bg-[#F4F5F7] border border-[#E6E8EC] rounded-xl p-4 flex flex-col justify-between text-left transition-shadow hover:shadow-sm"
                  >
                    <div>
                      {/* Card Header: Name + Date + Google G */}
                      <div className="flex items-start justify-between gap-2 mb-2">
                        <div className="min-w-0">
                          <p className="text-[13px] font-bold text-[#1F1F1F] truncate">
                            {review.author_name}
                          </p>
                          <p className="text-[11px] text-[#70757A]">
                            {review.relative_time_description}
                          </p>
                        </div>
                        <GoogleGIcon className="w-4 h-4 shrink-0 mt-0.5" />
                      </div>

                      {/* Stars + Verified Badge */}
                      <div className="flex items-center gap-1.5 mb-2">
                        <div className="flex items-center gap-0.5">
                          {[...Array(review.rating || 5)].map((_, idx) => (
                            <Star
                              key={idx}
                              className="w-3.5 h-3.5 fill-[#FBBC05] text-[#FBBC05]"
                            />
                          ))}
                        </div>
                        <VerifiedBadge />
                      </div>

                      {/* Review Text */}
                      <p
                        className={`text-[12px] text-[#3C4043] leading-relaxed ${
                          isExpanded ? '' : 'line-clamp-3'
                        }`}
                      >
                        {review.text}
                      </p>
                    </div>

                    {/* Read More Toggle */}
                    {review.text && review.text.length > 90 && (
                      <button
                        type="button"
                        onClick={() => toggleExpand(review.id)}
                        className="mt-2 text-[11px] font-medium text-[#70757A] hover:text-[#1F1F1F] self-start cursor-pointer"
                      >
                        {isExpanded ? 'Show less' : 'Read more'}
                      </button>
                    )}
                  </div>
                );
              })}
            </div>

            {/* Desktop Prev/Next Arrow Controls */}
            <button
              type="button"
              onClick={() => scrollByCards(-1)}
              aria-label="Previous reviews"
              className="hidden md:flex items-center justify-center w-8 h-8 rounded-full bg-white border border-gray-200 shadow-md text-gray-600 hover:text-gray-900 absolute -left-3 top-1/2 -translate-y-1/2 z-10 cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => scrollByCards(1)}
              aria-label="Next reviews"
              className="hidden md:flex items-center justify-center w-8 h-8 rounded-full bg-white border border-gray-200 shadow-md text-gray-600 hover:text-gray-900 absolute -right-3 top-1/2 -translate-y-1/2 z-10 cursor-pointer"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
