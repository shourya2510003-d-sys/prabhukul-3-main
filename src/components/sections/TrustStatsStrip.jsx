import React, { useState, useEffect, useRef } from 'react';
import { Award, ShieldCheck, Users, Truck, Sparkles } from 'lucide-react';

function AnimatedCounter({ targetValue, suffix = '' }) {
  const [count, setCount] = useState(0);
  const ref = useRef(null);
  const [hasAnimated, setHasAnimated] = useState(false);

  // Extract number from string, e.g. "40+" -> 40, "5000+" -> 5000, "100%" -> 100
  const numericMatch = targetValue.match(/\d+/);
  const numericTarget = numericMatch ? parseInt(numericMatch[0], 10) : 0;
  const extractedSuffix = targetValue.replace(/\d+/, '') || suffix;

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !hasAnimated) {
          setHasAnimated(true);
          const duration = 1200; // 1.2s smooth count
          const startTime = performance.now();

          const animate = (currentTime) => {
            const elapsed = currentTime - startTime;
            const progress = Math.min(elapsed / duration, 1);
            // Ease out quad
            const easeOutProgress = 1 - Math.pow(1 - progress, 3);
            setCount(Math.floor(easeOutProgress * numericTarget));

            if (progress < 1) {
              requestAnimationFrame(animate);
            } else {
              setCount(numericTarget);
            }
          };

          requestAnimationFrame(animate);
        }
      },
      { threshold: 0.3 }
    );

    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, [hasAnimated, numericTarget]);

  if (!numericMatch) {
    return <span>{targetValue}</span>;
  }

  return (
    <span ref={ref} className="tabular-nums">
      {hasAnimated ? count : 0}{extractedSuffix}
    </span>
  );
}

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
              <div 
                key={item.label} 
                className={`flex flex-col sm:flex-row items-center justify-center text-center sm:text-left gap-3 px-2 sm:px-3 ${
                  index >= 2 ? 'pt-2 md:pt-0' : ''
                } ${index === 1 ? 'pt-2 sm:pt-0' : ''}`}
              >
                {/* Gold Circle Icon Container */}
                <div className="w-11 h-11 rounded-full border border-[#C8922A]/40 flex items-center justify-center bg-white shadow-sm shrink-0 transition-transform duration-300 hover:scale-110 hover:shadow-md">
                  <Icon className="w-5 h-5 text-[#8D1B1C]" strokeWidth={1.8} />
                </div>
                
                {/* Stats Info with Animated Rolling Counter */}
                <div className="flex flex-col">
                  <span className="font-serif text-base sm:text-lg md:text-xl font-bold text-[#0D3B2E] tracking-tight leading-tight">
                    <AnimatedCounter targetValue={item.value} />
                  </span>
                  <span className="font-sans text-[9px] md:text-[11px] uppercase tracking-wider text-[#6B5E51] font-semibold leading-tight mt-0.5">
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

