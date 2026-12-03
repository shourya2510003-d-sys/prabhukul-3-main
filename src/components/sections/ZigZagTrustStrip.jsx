import React from 'react';

export default function ZigZagTrustStrip() {
  return (
    <div className="w-full relative overflow-hidden bg-[#FAF6F0]" id="zigzag-trust" aria-hidden="true">
      {/* Top Zig-Zag Sawtooth Edge */}
      <div
        className="w-full h-3.5 bg-[#3E0F12]"
        style={{
          clipPath:
            'polygon(0% 100%, 2% 0%, 4% 100%, 6% 0%, 8% 100%, 10% 0%, 12% 100%, 14% 0%, 16% 100%, 18% 0%, 20% 100%, 22% 0%, 24% 100%, 26% 0%, 28% 100%, 30% 0%, 32% 100%, 34% 0%, 36% 100%, 38% 0%, 40% 100%, 42% 0%, 44% 100%, 46% 0%, 48% 100%, 50% 0%, 52% 100%, 54% 0%, 56% 100%, 58% 0%, 60% 100%, 62% 0%, 64% 100%, 66% 0%, 68% 100%, 70% 0%, 72% 100%, 74% 0%, 76% 100%, 78% 0%, 80% 100%, 82% 0%, 84% 100%, 86% 0%, 88% 100%, 90% 0%, 92% 100%, 94% 0%, 96% 100%, 98% 0%, 100% 100%)',
        }}
      />

      {/* Slim Royal Maroon Band + Wavy Bottom */}
      <div className="bg-[#3E0F12] leading-none pt-2">
        <svg
          viewBox="0 0 1440 56"
          className="w-full h-8 sm:h-11 block"
          preserveAspectRatio="none"
        >
          <path
            d="M0,22 C240,52 480,0 720,26 C960,52 1200,8 1440,28 L1440,56 L0,56 Z"
            fill="#FAF6F0"
            fillOpacity="0.25"
          />
          <path
            d="M0,36 C320,8 640,56 960,28 C1200,8 1350,36 1440,44 L1440,56 L0,56 Z"
            fill="#FAF6F0"
          />
        </svg>
      </div>
    </div>
  );
}
