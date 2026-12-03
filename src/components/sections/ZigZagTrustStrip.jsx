import React from 'react';
import { Truck, Clock, ShieldCheck } from 'lucide-react';

export default function ZigZagTrustStrip() {
  const pillars = [
    {
      icon: Truck,
      title: 'Free Shipping & Return',
      desc: 'Free shipping for all orders over ₹500.',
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
    <section className="w-full relative z-20 overflow-hidden bg-transparent -mt-10 sm:-mt-12 -mb-12 sm:-mb-16" id="zigzag-trust">
      {/* Top Zig-Zag Sawtooth Edge */}
      <div
        className="w-full h-3.5 sm:h-4"
        style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='24' height='14' viewBox='0 0 24 14'%3E%3Cpolygon points='0,14 12,0 24,14' fill='%233E0F12'/%3E%3C/svg%3E")`,
          backgroundRepeat: 'repeat-x',
          backgroundSize: '24px 14px',
          backgroundPosition: 'bottom left',
        }}
      />

      {/* Main Royal Maroon Band (No icon boxes, clean icons + text) */}
      <div className="bg-[#3E0F12] text-[#FAF6F0] py-10 sm:py-14 px-4 sm:px-6 lg:px-8">
        <div className="max-w-5xl mx-auto grid grid-cols-1 sm:grid-cols-3 gap-7 sm:gap-10">
          {pillars.map((p, idx) => {
            const Icon = p.icon;
            return (
              <div key={idx} className="flex items-start gap-3.5 text-left">
                <Icon className="w-7 h-7 text-[#E6B747] shrink-0 mt-0.5" strokeWidth={1.75} />
                <div>
                  <h3 className="text-sm sm:text-base font-bold text-white">{p.title}</h3>
                  <p className="text-xs text-[#E8DDD0]/80 mt-1 leading-relaxed">{p.desc}</p>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Bottom Layered Wavy Edge */}
      <div className="w-full leading-none bg-transparent">
        <svg
          viewBox="0 0 1440 64"
          className="w-full h-10 sm:h-14 block"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <path
            d="M0,0 L1440,0 L1440,34 C1200,62 960,10 720,38 C480,62 240,10 0,34 Z"
            fill="#3E0F12"
            fillOpacity="0.28"
          />
          <path
            d="M0,0 L1440,0 L1440,22 C1200,52 960,2 720,28 C480,52 240,2 0,22 Z"
            fill="#3E0F12"
          />
        </svg>
      </div>
    </section>
  );
}
