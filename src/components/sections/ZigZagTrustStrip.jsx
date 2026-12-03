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
    <section className="w-full relative overflow-hidden bg-[#FAF6F0]" id="zigzag-trust">
      {/* Top Zig-Zag Sawtooth Edge */}
      <div
        className="w-full h-4 bg-[#3E0F12]"
        style={{
          clipPath:
            'polygon(0% 100%, 2% 0%, 4% 100%, 6% 0%, 8% 100%, 10% 0%, 12% 100%, 14% 0%, 16% 100%, 18% 0%, 20% 100%, 22% 0%, 24% 100%, 26% 0%, 28% 100%, 30% 0%, 32% 100%, 34% 0%, 36% 100%, 38% 0%, 40% 100%, 42% 0%, 44% 100%, 46% 0%, 48% 100%, 50% 0%, 52% 100%, 54% 0%, 56% 100%, 58% 0%, 60% 100%, 62% 0%, 64% 100%, 66% 0%, 68% 100%, 70% 0%, 72% 100%, 74% 0%, 76% 100%, 78% 0%, 80% 100%, 82% 0%, 84% 100%, 86% 0%, 88% 100%, 90% 0%, 92% 100%, 94% 0%, 96% 100%, 98% 0%, 100% 100%)',
        }}
      />

      {/* Main Royal Maroon Band with 3 Trust Details */}
      <div className="bg-[#3E0F12] text-[#FAF6F0] py-10 sm:py-14 px-4 sm:px-6 lg:px-8">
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

      {/* Bottom Wavy Edge */}
      <div className="bg-[#3E0F12] leading-none">
        <svg
          viewBox="0 0 1440 70"
          className="w-full h-10 sm:h-14 block"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <path
            d="M0,30 C240,65 480,0 720,32 C960,64 1200,10 1440,35 L1440,70 L0,70 Z"
            fill="#FAF6F0"
            fillOpacity="0.25"
          />
          <path
            d="M0,45 C320,10 640,70 960,35 C1200,10 1350,45 1440,55 L1440,70 L0,70 Z"
            fill="#FAF6F0"
          />
        </svg>
      </div>
    </section>
  );
}
