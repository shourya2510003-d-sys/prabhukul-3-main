import React, { useState, useEffect } from 'react';
import { Award, ShieldCheck, Truck, Users, Sparkles, ChevronLeft, ChevronRight } from 'lucide-react';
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

  const [activeIndex, setActiveIndex] = useState(0);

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
      value: statsData.stat1_value || 'GI Tag',
      label: statsData.stat1_label || 'Hathras Certified',
      icon: Sparkles
    },
    {
      value: statsData.stat2_value || 'ODOP UP',
      label: statsData.stat2_label || 'Hathras Special',
      icon: Award
    },
    {
      value: statsData.stat3_value || '40+',
      label: statsData.stat3_label || 'Years of Legacy',
      icon: Award
    },
    {
      value: statsData.stat4_value || '100%',
      label: statsData.stat4_label || 'Pure & Natural',
      icon: ShieldCheck
    },
    {
      value: statsData.stat5_value || '5000+',
      label: statsData.stat5_label || 'Satisfied Customers',
      icon: Users
    },
    {
      value: statsData.stat6_value || 'Pan India',
      label: statsData.stat6_label || 'Express Delivery',
      icon: Truck
    }
  ];

  // Auto-slide on mobile every 3.5s
  useEffect(() => {
    const timer = setInterval(() => {
      setActiveIndex(prev => (prev + 1) % stats.length);
    }, 3500);
    return () => clearInterval(timer);
  }, [stats.length]);

  const currentStat = stats[activeIndex];
  const CurrentIcon = currentStat.icon;

  return (
    <section className="w-full bg-[#FAF5EE] text-[#2D0B0C] py-3.5 sm:py-6 border-y border-[#E6B747]/40 shadow-xs relative overflow-hidden" id="trust-stats-strip">
      <div className="absolute inset-x-0 top-0 h-[1px] bg-gradient-to-r from-transparent via-[#E6B747]/60 to-transparent" />
      <div className="absolute inset-x-0 bottom-0 h-[1px] bg-gradient-to-r from-transparent via-[#E6B747]/60 to-transparent" />

      {/* MOBILE VIEW: Single Centered Card with Slide Indicators (<md) */}
      <div className="md:hidden px-4">
        <div className="relative max-w-sm mx-auto bg-white rounded-2xl border border-[#E6B747]/40 p-3.5 shadow-sm flex items-center justify-between gap-3">
          <button 
            onClick={() => setActiveIndex(prev => (prev - 1 + stats.length) % stats.length)}
            aria-label="Previous stat"
            className="w-11 h-11 rounded-full bg-stone-50 border border-stone-200 flex items-center justify-center text-stone-700 active:scale-90 transition-transform cursor-pointer shrink-0"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>

          <div className="flex items-center justify-center gap-3 flex-1 min-w-0">
            <div className="w-10 h-10 rounded-full border border-[#C8922A]/40 flex items-center justify-center bg-[#FAF5EE] shadow-2xs shrink-0">
              <CurrentIcon className="w-5 h-5 text-[#8D1B1C]" strokeWidth={1.8} />
            </div>
            <div className="flex flex-col text-left">
              <span className="font-serif text-lg font-bold text-[#0D3B2E] tracking-tight leading-none">
                <AnimatedCounter targetValue={currentStat.value} />
              </span>
              <span className="font-sans text-[10px] uppercase tracking-wider text-[#6B5E51] font-bold leading-tight mt-1 truncate">
                {currentStat.label}
              </span>
            </div>
          </div>

          <button 
            onClick={() => setActiveIndex(prev => (prev + 1) % stats.length)}
            aria-label="Next stat"
            className="w-11 h-11 rounded-full bg-stone-50 border border-stone-200 flex items-center justify-center text-stone-700 active:scale-90 transition-transform cursor-pointer shrink-0"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>

        {/* Dots Pagination */}
        <div className="flex items-center justify-center gap-1.5 mt-2">
          {stats.map((_, i) => (
            <button
              key={i}
              onClick={() => setActiveIndex(i)}
              aria-label={`Go to slide ${i + 1}`}
              className={`h-1.5 rounded-full transition-all duration-300 ${
                i === activeIndex ? 'w-5 bg-[#8D1B1C]' : 'w-1.5 bg-[#C8922A]/40'
              }`}
            />
          ))}
        </div>
      </div>

      {/* DESKTOP GRID (>=md) */}
      <div className="hidden md:block max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-3 lg:grid-cols-6 gap-4 divide-y lg:divide-y-0 lg:divide-x divide-[#E6B747]/30">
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
