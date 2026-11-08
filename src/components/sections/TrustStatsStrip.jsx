import React, { useState, useEffect } from 'react';
import { Award, ShieldCheck, Truck, Users, Sparkles } from 'lucide-react';
import { getBlocks } from '../../services/db';

const AnimatedCounter = ({ targetValue, duration = 1500 }) => {
  const [count, setCount] = useState(0);

  const cleanNum = targetValue.replace(/[^0-9]/g, '');
  const prefix = targetValue.match(/^[^0-9]*/)?.[0] || '';
  const suffix = targetValue.match(/[^0-9]*$/)?.[0] || '';
  const targetNum = parseInt(cleanNum, 10);

  useEffect(() => {
    if (isNaN(targetNum)) return;
    
    let start = 0;
    const increment = targetNum / (duration / 25);
    const timer = setInterval(() => {
      start += increment;
      if (start >= targetNum) {
        setCount(targetNum);
        clearInterval(timer);
      } else {
        setCount(Math.ceil(start));
      }
    }, 25);

    return () => clearInterval(timer);
  }, [targetNum, duration]);

  if (isNaN(targetNum)) return <span>{targetValue}</span>;

  return (
    <span>
      {prefix}
      {count.toLocaleString()}
      {suffix}
    </span>
  );
};

export default function TrustStatsStrip() {
  const [statsData, setStatsData] = useState(() => {
    const blocks = getBlocks();
    return blocks.trustStatsStrip || {};
  });

  useEffect(() => {
    const handleUpdate = () => {
      const blocks = getBlocks();
      setStatsData(blocks.trustStatsStrip || {});
    };
    window.addEventListener('pk_data_updated', handleUpdate);
    return () => window.removeEventListener('pk_data_updated', handleUpdate);
  }, []);

  const stats = [
    {
      value: statsData.stat1_value || '40+',
      label: statsData.stat1_label || 'Years of Legacy',
      icon: Award
    },
    {
      value: statsData.stat2_value || '100%',
      label: statsData.stat2_label || 'Pure & Natural',
      icon: Sparkles
    },
    {
      value: statsData.stat3_value || '5000+',
      label: statsData.stat3_label || 'Satisfied Customers',
      icon: Users
    },
    {
      value: statsData.stat4_value || 'Pan India',
      label: statsData.stat4_label || 'Express Delivery',
      icon: Truck
    },
    {
      value: statsData.stat5_value || '9001:ISO',
      label: statsData.stat5_label || 'Certified Quality',
      icon: ShieldCheck
    }
  ];

  return (
    <section className="w-full bg-[#FAF5EE] text-[#2D0B0C] py-4 sm:py-6 border-y border-[#E6B747]/40 shadow-xs relative overflow-hidden" id="trust-stats-strip">
      <div className="absolute inset-x-0 top-0 h-[1px] bg-gradient-to-r from-transparent via-[#E6B747]/60 to-transparent" />
      <div className="absolute inset-x-0 bottom-0 h-[1px] bg-gradient-to-r from-transparent via-[#E6B747]/60 to-transparent" />

      {/* MOBILE SLIDING HORIZONTAL CAROUSEL (<md) */}
      <div className="md:hidden w-full overflow-x-auto scrollbar-none px-4 flex items-center gap-3 snap-x snap-mandatory">
        {stats.map((item) => {
          const Icon = item.icon;
          return (
            <div 
              key={item.label}
              className="shrink-0 snap-center min-w-[140px] bg-white/90 border border-[#E6B747]/30 rounded-xl p-2.5 flex items-center gap-2.5 shadow-2xs"
            >
              <div className="w-8 h-8 rounded-full border border-[#C8922A]/40 flex items-center justify-center bg-white shadow-2xs shrink-0">
                <Icon className="w-4 h-4 text-[#8D1B1C]" strokeWidth={1.8} />
              </div>
              <div className="flex flex-col min-w-0">
                <span className="font-serif text-sm font-bold text-[#0D3B2E] tracking-tight leading-none truncate">
                  <AnimatedCounter targetValue={item.value} />
                </span>
                <span className="font-sans text-[8.5px] uppercase tracking-wider text-[#6B5E51] font-semibold leading-tight mt-1 truncate">
                  {item.label}
                </span>
              </div>
            </div>
          );
        })}
      </div>

      {/* DESKTOP GRID (>=md) */}
      <div className="hidden md:block max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-5 gap-4 divide-x divide-[#E6B747]/30">
          {stats.map((item) => {
            const Icon = item.icon;
            return (
              <div 
                key={item.label} 
                className="flex items-center justify-center text-left gap-3 px-3"
              >
                <div className="w-10 h-10 rounded-full border border-[#C8922A]/40 flex items-center justify-center bg-white shadow-sm shrink-0 hover:scale-110 transition-transform">
                  <Icon className="w-5 h-5 text-[#8D1B1C]" strokeWidth={1.8} />
                </div>
                
                <div className="flex flex-col">
                  <span className="font-serif text-base lg:text-lg font-bold text-[#0D3B2E] tracking-tight leading-tight">
                    <AnimatedCounter targetValue={item.value} />
                  </span>
                  <span className="font-sans text-[10px] uppercase tracking-wider text-[#6B5E51] font-semibold leading-tight mt-0.5">
                    {item.label}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
