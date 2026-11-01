import React from 'react';
import { motion } from 'framer-motion';
import { Award, ShieldCheck, Users, Truck, Sparkles } from 'lucide-react';

export default function TrustStatsStrip() {
  const stats = [
    {
      value: '40+',
      label: 'Years of Legacy',
      icon: Award
    },
    {
      value: '100%',
      label: 'Pure & Natural',
      icon: Sparkles
    },
    {
      value: '5000+',
      label: 'Happy Customers',
      icon: Users
    },
    {
      value: 'Pan India',
      label: 'Delivery',
      icon: Truck
    },
    {
      value: 'ISO 9001:2015',
      label: 'Certified Quality',
      icon: ShieldCheck
    }
  ];

  return (
    <section className="w-full bg-[#FAF5EE] text-[#2D0B0C] py-6 sm:py-7 border-y border-[#E6B747]/40 shadow-sm relative overflow-hidden" id="trust-stats-strip">
      {/* Decorative subtle visual accent lines */}
      <div className="absolute inset-x-0 top-0 h-[1.5px] bg-gradient-to-r from-transparent via-[#E6B747]/60 to-transparent" />
      <div className="absolute inset-x-0 bottom-0 h-[1.5px] bg-gradient-to-r from-transparent via-[#E6B747]/60 to-transparent" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 md:grid-cols-5 gap-y-7 gap-x-2 md:gap-4 md:divide-x md:divide-[#E6B747]/30">
          {stats.map((item, index) => {
            const Icon = item.icon;
            return (
              <motion.div 
                key={item.label} 
                initial={{ opacity: 0, y: 15 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.4, delay: index * 0.08 }}
                whileHover={{ scale: 1.05 }}
                className={`flex flex-col sm:flex-row items-center justify-center text-center sm:text-left gap-3 px-2 sm:px-3 cursor-default transition-transform ${
                  index >= 2 ? 'pt-2 md:pt-0' : ''
                } ${index === 1 ? 'pt-2 sm:pt-0' : ''}`}
              >
                {/* Gold Circle Icon Container with 3D shadow */}
                <div className="w-11 h-11 rounded-full border border-[#C8922A]/40 flex items-center justify-center bg-white shadow-[0_4px_12px_rgba(200,146,42,0.18)] shrink-0 transition-transform group-hover:rotate-6">
                  <Icon className="w-5 h-5 text-[#8D1B1C]" strokeWidth={1.8} />
                </div>
                
                {/* Stats Info */}
                <div className="flex flex-col">
                  <span className="font-serif text-base sm:text-lg md:text-xl font-bold text-[#0D3B2E] tracking-tight leading-tight">
                    {item.value}
                  </span>
                  <span className="font-sans text-[9px] md:text-[11px] uppercase tracking-wider text-[#6B5E51] font-semibold leading-tight mt-0.5">
                    {item.label}
                  </span>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

