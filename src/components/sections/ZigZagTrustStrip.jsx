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
      desc: 'Instant access to dedicated support every day.',
    },
    {
      icon: ShieldCheck,
      title: '100% Secure Payment',
      desc: 'We ensure safe & encrypted payment for customers.',
    },
  ];

  return (
    <section className="w-full relative overflow-hidden bg-transparent" id="zigzag-trust">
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

      {/* Main Royal Maroon Band with 3 Trust Details */}
      <div className="bg-[#3E0F12] text-[#FAF6F0] py-10 sm:py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-5xl mx-auto grid grid-cols-1 sm:grid-cols-3 gap-7 sm:gap-8">
          {pillars.map((p, idx) => {
            const Icon = p.icon;
            return (
              <div key={idx} className="flex items-start gap-4 text-left">
                <div className="w-11 h-11 rounded-full bg-[#E6B747]/15 border border-[#E6B747]/40 flex items-center justify-center shrink-0">
                  <Icon className="w-5 h-5 text-[#E6B747]" strokeWidth={2} />
                </div>
                <div>
                  <h3 className="text-sm sm:text-base font-bold text-white">{p.title}</h3>
                  <p className="text-xs text-[#E8DDD0]/80 mt-1 leading-relaxed">{p.desc}</p>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Seamless Bottom Wavy Edge (#3E0F12 above, transparent below) */}
      <div className="w-full leading-none bg-transparent">
        <svg
          viewBox="0 0 1440 56"
          className="w-full h-8 sm:h-12 block"
          preserveAspectRatio="none"
          aria-hidden="true"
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
    </section>
  );
}
