import React, { useRef, useState, useEffect } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import { MapPin, BadgeCheck, Wind, Heart, Truck, Headphones, Sparkles, CheckCircle2 } from 'lucide-react';
import { whyChoose } from '../../data/homeData';
import { getBlocks } from '../../services/db';

import ShowcaseImage from '../../assets/images/why-choose-showcase.jpg';

const iconMap = { MapPin, BadgeCheck, Wind, Heart, Truck, Headphones };

export default function WhyChoose() {
  const [config, setConfig] = useState(null);
  const containerRef = useRef(null);
  const [activeItemIndex, setActiveItemIndex] = useState(0);

  useEffect(() => {
    const load = () => {
      setConfig(getBlocks().whyChoose || { enabled: true });
    };
    load();
    const handleUpdate = () => load();
    window.addEventListener('pk_draft_updated', handleUpdate);
    window.addEventListener('pk_data_updated', handleUpdate);
    return () => {
      window.removeEventListener('pk_draft_updated', handleUpdate);
      window.removeEventListener('pk_data_updated', handleUpdate);
    };
  }, []);

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start end", "end start"]
  });

  // Elegant subtle float effect without flipping or rotating upside down
  const floatY = useTransform(scrollYProgress, [0, 1], [-10, 15]);
  const subtleScale = useTransform(scrollYProgress, [0, 0.5, 1], [0.98, 1.02, 0.99]);

  if (!config || !config.enabled) return null;

  return (
    <section 
      ref={containerRef} 
      className="relative bg-gradient-to-b from-[#F8F3EA] via-[#FAF6F0] to-[#F8F3EA] w-full py-16 md:py-24 overflow-hidden" 
      id="why-choose"
    >
      {/* Background ambient gold/maroon glow */}
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-[#C8922A]/10 rounded-full blur-[100px] pointer-events-none" />
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-[#8D1B1C]/5 rounded-full blur-[120px] pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        
        {/* Header */}
        <div className="text-center max-w-3xl mx-auto mb-12 md:mb-16">
          <div className="inline-flex items-center gap-1.5 bg-[#8D1B1C]/10 text-[#8D1B1C] px-3.5 py-1 rounded-full text-[11px] font-bold tracking-widest uppercase mb-3 border border-[#8D1B1C]/20">
            <Sparkles className="w-3.5 h-3.5 text-[#C8922A]" /> {config.subtitle || 'Our Guarantee & Heritage'}
          </div>
          <h2 className="font-serif text-3xl sm:text-4xl md:text-5xl font-extrabold text-[#2D0B0C] tracking-tight uppercase">
            {config.heading || 'Why Choose Prabhukul?'}
          </h2>
          <div className="w-16 h-[2px] bg-[#C8922A] mx-auto mt-4 mb-3" />
          <p className="text-xs sm:text-sm text-[#5C534E] max-w-xl mx-auto">
            Generations of unadulterated Hathras craftsmanship, authentic potency, and pure asafoetida aroma trusted by thousands of Indian households.
          </p>
        </div>

        {/* 2-Column Responsive Showcase */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          
          {/* Left Column: Interactive Glassmorphism Benefits List */}
          <div className="lg:col-span-7 space-y-3.5">
            {whyChoose.map((item, index) => {
              const Icon = iconMap[item.icon] || BadgeCheck;
              const isActive = activeItemIndex === index;

              return (
                <div
                  key={item.title}
                  onMouseEnter={() => setActiveItemIndex(index)}
                  className={`group relative p-4 sm:p-5 rounded-2xl transition-all duration-300 cursor-pointer border ${
                    isActive 
                      ? 'bg-white/80 backdrop-blur-md border-[#C8922A]/60 shadow-[0_10px_30px_rgba(200,146,42,0.15)] translate-x-1.5'
                      : 'bg-white/40 backdrop-blur-sm border-[#E8DDD0]/70 hover:bg-white/60 hover:border-[#C8922A]/30'
                  }`}
                >
                  <div className="flex items-start sm:items-center gap-4">
                    <div className={`w-12 h-12 rounded-xl flex items-center justify-center shrink-0 transition-all duration-300 ${
                      isActive
                        ? 'bg-[#8D1B1C] text-white shadow-md shadow-[#8D1B1C]/25 scale-105'
                        : 'bg-[#FAF6F0] text-[#8D1B1C] border border-[#E8DDD0] group-hover:bg-[#8D1B1C]/10'
                    }`}>
                      <Icon className="w-6 h-6" strokeWidth={1.75} />
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-2">
                        <h3 className={`font-serif text-base sm:text-lg font-bold tracking-wide uppercase transition-colors ${
                          isActive ? 'text-[#8D1B1C]' : 'text-[#2D0B0C]'
                        }`}>
                          {item.title}
                        </h3>
                        {isActive && (
                          <span className="text-[10px] font-bold uppercase tracking-wider text-[#C8922A] bg-[#C8922A]/10 px-2 py-0.5 rounded-full border border-[#C8922A]/30">
                            Prabhukul Standard
                          </span>
                        )}
                      </div>
                      <p className="font-sans text-xs sm:text-sm text-[#5C534E] mt-1 leading-relaxed">
                        {item.desc}
                      </p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Right Column: Centered Heritage Showcase Image with Glass Podium */}
          <div className="lg:col-span-5 flex justify-center items-center relative py-6">
            
            {/* Glowing Backdrop Ring */}
            <div className="absolute w-72 h-72 sm:w-84 sm:h-84 rounded-full border border-[#C8922A]/25 bg-gradient-to-tr from-[#8D1B1C]/10 via-[#C8922A]/15 to-transparent blur-md pointer-events-none" />

            {/* Glass Podium Card */}
            <div className="relative p-4 sm:p-5 rounded-3xl bg-white/60 backdrop-blur-md border border-[#E8DDD0] shadow-[0_20px_50px_rgba(45,11,12,0.08)] flex flex-col items-center max-w-[420px] w-full text-center">
              
              {/* Upright Floating Showcase Image */}
              <motion.div 
                style={{ y: floatY, scale: subtleScale }} 
                className="relative w-full aspect-square flex items-center justify-center overflow-hidden rounded-2xl shadow-inner bg-[#F8F3EA]"
              >
                <img 
                  loading="lazy" 
                  decoding="async"
                  src={config.image || ShowcaseImage} 
                  alt="Why Choose Prabhukul - 100% Hathras Raw Asafoetida Handcrafted"
                  className="w-full h-full object-cover rounded-2xl"
                />
              </motion.div>

              {/* Quality Seal Tag */}
              <div className="mt-3.5 pt-3 border-t border-[#E8DDD0]/80 w-full flex items-center justify-center gap-2 text-xs font-serif font-bold text-[#2D0B0C]">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>100% Authentic Hathras Raw Hing Handcrafted</span>
              </div>
            </div>

          </div>

        </div>

      </div>
    </section>
  );
}
