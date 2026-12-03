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
    <section className="w-full relative overflow-hidden bg-transparent py-8 sm:py-10" id="zigzag-trust">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 sm:grid-cols-3 gap-7 sm:gap-8">
        {pillars.map((p, idx) => {
          const Icon = p.icon;
          return (
            <div key={idx} className="flex items-start gap-4 text-left">
              <div className="w-11 h-11 rounded-full bg-[#8D1B1C]/10 border border-[#8D1B1C]/25 flex items-center justify-center shrink-0">
                <Icon className="w-5 h-5 text-[#8D1B1C]" strokeWidth={2} />
              </div>
              <div>
                <h3 className="text-sm sm:text-base font-bold text-[#2D0B0C]">{p.title}</h3>
                <p className="text-xs text-[#5C534E] mt-1 leading-relaxed">{p.desc}</p>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
