import React, { useEffect } from 'react';

const ELFSIGHT_SCRIPT_SRC = 'https://elfsightcdn.com/platform.js';

export default function GoogleReviews() {
  useEffect(() => {
    if (!document.querySelector(`script[src="${ELFSIGHT_SCRIPT_SRC}"]`)) {
      const script = document.createElement('script');
      script.src = ELFSIGHT_SCRIPT_SRC;
      script.async = true;
      document.body.appendChild(script);
    }
  }, []);

  return (
    <section
      id="google-reviews"
      aria-label="Google Business Reviews"
      className="w-full bg-white border-t border-[#E8DDD0] py-6 sm:py-8 overflow-hidden"
    >
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8">
        <div
          className="elfsight-app-a0b29ea2-0c16-4461-8602-383049d7c5ef"
          data-elfsight-app-lazy
        />
      </div>
    </section>
  );
}
