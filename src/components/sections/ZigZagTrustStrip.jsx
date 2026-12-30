import React from 'react';
import { Truck, Clock, ShieldCheck } from 'lucide-react';

export default function ZigZagTrustStrip() {
  const pillars = [
    {
      icon: Truck,
      title: 'Free Shipping & Return',
      desc: 'Free shipping for all orders over ₹399.',
    },
    {
      icon: Clock,
      title: 'Customer Support 24/7',
      desc: 'Instant access to perfect support everyday.',
    },
    {
      icon: ShieldCheck,
      title: '100% Secure Payment',
      desc: 'We ensure secure payment for customers.',
    },
  ];

  return (
    <section className="w-full relative z-20 overflow-hidden bg-transparent" id="zigzag-trust">
      {/* Responsive Top Zig-Zag Sawtooth Edge */}
      <div
        className="w-full h-2.5 sm:h-3.5 md:h-4"
        style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='24' height='14' viewBox='0 0 24 14'%3E%3Cpolygon points='0,14 12,0 24,14' fill='%23F5EDE0'/%3E%3C/svg%3E")`,
          backgroundRepeat: 'repeat-x',
          backgroundSize: 'auto 100%',
          backgroundPosition: 'bottom left',
        }}
      />

      {/* Main Warm Heritage Band (blends seamlessly with page) */}
      <div className="bg-gradient-to-b from-[#F5EDE0] to-[#FAF6F0] text-[#2D0B0C] py-10 sm:py-12 px-4 sm:px-6 lg:px-8 border-b border-[#D4A64A]/20">
        <div className="max-w-5xl mx-auto grid grid-cols-1 sm:grid-cols-3 gap-7 sm:gap-10">
          {pillars.map((p, idx) => {
            const Icon = p.icon;
            return (
              <div key={idx} className="flex items-start gap-3.5 text-left">
                <Icon className="w-7 h-7 text-[#8D1B1C] shrink-0 mt-0.5" strokeWidth={1.75} />
                <div>
                  <h3 className="text-sm sm:text-base font-bold text-[#2D0B0C]">{p.title}</h3>
                  <p className="text-xs text-[#5C534E] mt-1 leading-relaxed">{p.desc}</p>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Bottom Layered Wavy Edge (blends directly into BrandStory #F5EDE0) */}
      <div className="w-full leading-none bg-[#F5EDE0]">
        <svg
          viewBox="0 0 1440 48"
          className="w-full h-6 sm:h-9 block"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <path
            d="M0,0 L1440,0 L1440,26 C1200,46 960,8 720,30 C480,46 240,8 0,26 Z"
            fill="#3E0F12"
            fillOpacity="0.28"
          />
          <path
            d="M0,0 L1440,0 L1440,16 C1200,38 960,2 720,22 C480,38 240,2 0,16 Z"
            fill="#3E0F12"
          />
        </svg>
      </div>
    </section>
  );
}
