import React from 'react';

export default function ZigZagTrustStrip() {
  return (
    <div className="w-full relative overflow-hidden bg-transparent" id="zigzag-trust" aria-hidden="true">
      {/* Seamless Top Zig-Zag Teeth (transparent above, #3E0F12 below) */}
      <div
        className="w-full h-3.5 sm:h-4"
        style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='24' height='14' viewBox='0 0 24 14'%3E%3Cpolygon points='0,14 12,0 24,14' fill='%233E0F12'/%3E%3C/svg%3E")`,
          backgroundRepeat: 'repeat-x',
          backgroundSize: '24px 14px',
          backgroundPosition: 'bottom left',
        }}
      />

      {/* Slim Royal Maroon Band + Wavy Bottom */}
      <div className="bg-[#3E0F12] h-3 sm:h-4" />
      <div className="w-full leading-none bg-transparent">
        <svg
          viewBox="0 0 1440 56"
          className="w-full h-8 sm:h-11 block"
          preserveAspectRatio="none"
        >
          <path
            d="M0,0 L1440,0 L1440,26 C1200,54 960,6 720,30 C480,54 240,6 0,26 Z"
            fill="#3E0F12"
            fillOpacity="0.25"
          />
          <path
            d="M0,0 L1440,0 L1440,18 C1200,48 960,0 720,24 C480,48 240,0 0,18 Z"
            fill="#3E0F12"
          />
        </svg>
      </div>
    </div>
  );
}
