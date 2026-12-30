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
    <section
      className="w-full relative z-20 overflow-hidden bg-gradient-to-b from-[#FAF6F0] via-[#F3E7D3] to-[#F5EDE0] border-y border-[#D4A64A]/25"
      id="zigzag-trust"
    >
      <div className="py-8 sm:py-10 px-4 sm:px-6 lg:px-8">
        <div className="max-w-5xl mx-auto grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-6">
          {pillars.map((p, idx) => {
            const Icon = p.icon;
            return (
              <div
                key={idx}
                className="flex items-center gap-3.5 p-4 rounded-2xl bg-white/80 border border-[#D4A64A]/25 shadow-xs"
              >
                <div className="w-11 h-11 rounded-full bg-[#8D1B1C]/10 flex items-center justify-center shrink-0">
                  <Icon className="w-5 h-5 text-[#8D1B1C]" strokeWidth={1.9} />
                </div>
                <div className="text-left">
                  <h3 className="text-xs sm:text-sm font-bold text-[#2D0B0C]">{p.title}</h3>
                  <p className="text-[11px] sm:text-xs text-[#5C534E] mt-0.5 leading-snug">{p.desc}</p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
