import React, { useEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { Star, ExternalLink, ShieldCheck } from 'lucide-react';

const ELFSIGHT_SCRIPT_SRC = 'https://elfsightcdn.com/platform.js';

const GOOGLE_REVIEWS_LIST = [
  {
    name: 'Rajesh Sharma',
    time: '2 months ago',
    rating: 5,
    text: 'Authentic Hathras hing! Just a tiny pinch in dal tadka fills the entire kitchen with pure aroma. Far better than supermarket brands.',
  },
  {
    name: 'Priya Gupta',
    time: '1 month ago',
    rating: 5,
    text: 'Ordered the Family Combo and Hing Goli. Freshness and packaging are top-notch. Everyone at home loved the Hing Peda too!',
  },
  {
    name: 'Amit Agarwal',
    time: '3 weeks ago',
    rating: 5,
    text: 'Purest hing dana and compound hing powder. Very strong natural fragrance and great for digestion.',
  },
  {
    name: 'Neha Verma',
    time: '2 weeks ago',
    rating: 5,
    text: 'Fast delivery and genuine quality from Hathras. Pathar Hajam Churan is super effective after heavy meals.',
  },
  {
    name: 'Suresh Bansal',
    time: '1 week ago',
    rating: 5,
    text: 'Trusted brand for years. The Select Hing jar lasts really long because you only need a tiny pinch.',
  },
];

export default function GoogleReviews() {
  const { pathname } = useLocation();
  const isHomePage = pathname === '/' || pathname === '/home';
  const widgetRef = useRef(null);
  const [showFallback, setShowFallback] = useState(false);

  useEffect(() => {
    if (!isHomePage) return;

    if (!document.querySelector(`script[src="${ELFSIGHT_SCRIPT_SRC}"]`)) {
      const script = document.createElement('script');
      script.src = ELFSIGHT_SCRIPT_SRC;
      script.async = true;
      document.body.appendChild(script);
    }

    const timer = setTimeout(() => {
      if (widgetRef.current && widgetRef.current.children.length === 0) {
        setShowFallback(true);
      }
    }, 3000);

    return () => clearTimeout(timer);
  }, [isHomePage]);

  if (!isHomePage) return null;

  return (
    <section
      id="google-reviews"
      aria-label="Google Business Reviews"
      className="w-full bg-white border-t border-[#E8DDD0] py-6 sm:py-8 overflow-hidden"
    >
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8">
        <div
          ref={widgetRef}
          className="elfsight-app-a0b29ea2-0c16-4461-8602-383049d7c5ef"
        />

        {showFallback && (
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 bg-gradient-to-r from-[#FAF6F0] via-white to-[#FAF6F0] border border-[#E8DDD0] rounded-2xl p-5 sm:p-6 shadow-xs">
            <div className="flex items-center gap-4 text-center sm:text-left">
              <div className="hidden sm:flex w-12 h-12 rounded-xl bg-white border border-[#E8DDD0] shadow-xs items-center justify-center shrink-0">
                <span className="text-xl font-black bg-gradient-to-r from-[#4285F4] via-[#EA4335] to-[#34A853] bg-clip-text text-transparent">
                  G
                </span>
              </div>
              <div className="flex flex-col items-center sm:items-start">
                <div className="flex items-center gap-2 flex-wrap justify-center sm:justify-start">
                  <span className="text-sm sm:text-base font-extrabold text-[#2D0B0C] tracking-tight">
                    Shree Prabhukul Hing
                  </span>
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 text-[10px] font-bold">
                    <ShieldCheck className="w-3 h-3" /> Verified Business
                  </span>
                </div>
                <div className="flex items-center gap-1.5 mt-1">
                  <span className="text-xs font-extrabold text-[#2D0B0C]">EXCELLENT</span>
                  <div className="flex items-center gap-0.5">
                    {[...Array(5)].map((_, i) => (
                      <Star key={i} className="w-4 h-4 fill-[#FBBC05] text-[#FBBC05]" />
                    ))}
                  </div>
                  <span className="text-xs text-[#5C534E]">
                    on <strong>Google</strong>
                  </span>
                </div>
              </div>
            </div>
            <a
              href="https://www.google.com/maps/search/?api=1&query=Shree+Prabhukul+Hing+Hathras"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-5 py-2.5 bg-[#8D1B1C] hover:bg-[#6c1415] text-white text-xs font-bold rounded-xl shadow-xs transition-colors shrink-0"
            >
              <span>View Google Reviews</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>
        )}

        {showFallback && (
          <div className="mt-4 overflow-x-auto pb-2 flex gap-3 sm:gap-4 snap-x snap-mandatory scrollbar-hide">
            {GOOGLE_REVIEWS_LIST.map((rev, idx) => (
              <div
                key={idx}
                className="shrink-0 w-[82vw] sm:w-[300px] snap-start bg-white border border-[#E8DDD0] rounded-xl p-4 shadow-xs flex flex-col justify-between gap-2.5 text-left"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-1.5">
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 rounded-full bg-[#8D1B1C]/10 text-[#8D1B1C] font-bold text-xs flex items-center justify-center shrink-0">
                        {rev.name.charAt(0)}
                      </div>
                      <div>
                        <p className="text-xs font-bold text-[#2D0B0C] leading-tight">{rev.name}</p>
                        <p className="text-[10px] text-gray-400">{rev.time}</p>
                      </div>
                    </div>
                    <span className="text-[10px] font-black text-[#4285F4] bg-blue-50 px-1.5 py-0.5 rounded">G</span>
                  </div>
                  <div className="flex items-center gap-0.5 mb-1.5">
                    {[...Array(rev.rating)].map((_, i) => (
                      <Star key={i} className="w-3.5 h-3.5 fill-[#FBBC05] text-[#FBBC05]" />
                    ))}
                  </div>
                  <p className="text-xs text-[#5C534E] leading-relaxed line-clamp-3">
                    &ldquo;{rev.text}&rdquo;
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
