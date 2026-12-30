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
      <div className="py-10 sm:py-12 px-4 sm:px-6 lg:px-8">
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
    </section>
  );
}
