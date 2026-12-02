import React, { useEffect, useRef, useState } from 'react';
import { Star } from 'lucide-react';

const ELFSIGHT_SCRIPT_SRC = 'https://elfsightcdn.com/platform.js';

export default function GoogleReviews() {
  const widgetRef = useRef(null);
  const [showFallback, setShowFallback] = useState(false);

  useEffect(() => {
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
  }, []);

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
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 bg-[#FAF6F0]/70 border border-[#E8DDD0] rounded-xl p-4 sm:p-5">
            <div className="flex items-center gap-3">
              <div className="flex flex-col">
                <span className="text-sm font-extrabold text-[#1F1F1F] uppercase tracking-wide">
                  EXCELLENT — Shree Prabhukul Hing
                </span>
                <div className="flex items-center gap-1 mt-0.5">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} className="w-4 h-4 fill-[#FBBC05] text-[#FBBC05]" />
                  ))}
                  <span className="text-xs text-[#5C534E] ml-1.5">
                    Verified on <strong>Google Business</strong>
                  </span>
                </div>
              </div>
            </div>
            <a
              href="https://www.google.com/maps/search/?api=1&query=Shree+Prabhukul+Hing+Hathras"
              target="_blank"
              rel="noopener noreferrer"
              className="px-4 py-2 bg-[#8D1B1C] hover:bg-[#6c1415] text-white text-xs font-bold rounded-lg transition-colors shrink-0"
            >
              View Google Reviews ↗
            </a>
          </div>
        )}
      </div>
    </section>
  );
}
