import React, { useRef, useState, useEffect } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import { MapPin, BadgeCheck, Wind, Heart, Truck, Headphones } from 'lucide-react';
import { whyChoose } from '../../data/homeData';
import { getBlocks } from '../../services/db';

import IngredientsImage from '../../assets/images/ingredients-composite.png';

const iconMap = { MapPin, BadgeCheck, Wind, Heart, Truck, Headphones };

export default function WhyChoose() {
  const [config, setConfig] = useState(null);
  const containerRef = useRef(null);

  useEffect(() => {
    setConfig(getBlocks().whyChoose || { enabled: true });
  }, []);

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start end", "end start"]
  });

  // Make the rotation much more subtle or remove it if they are using a square banner. 
  // Let's use a small floating/bobbing effect instead of full rotation so it looks good with any image shape.
  const yOffset = useTransform(scrollYProgress, [0, 1], [-20, 20]);

  if (!config || !config.enabled) return null;

  return (
    <section ref={containerRef} className="relative bg-[#F8F3EA] w-full pb-10" id="why-choose">
      
      {/* 1. Global Sticky Header */}
      <div className="sticky top-0 w-full pt-10 md:pt-16 pb-4 bg-gradient-to-b from-[#F8F3EA] via-[#F8F3EA]/95 to-[#F8F3EA]/80 z-30 text-center">
        <p className="text-[10px] md:text-[11px] uppercase tracking-[0.3em] text-[#C8922A] font-bold mb-2">
          {config.subtitle || 'Our Guarantee'}
        </p>
        <h2 className="font-serif text-3xl md:text-4xl font-bold text-[#2D0B0C] tracking-wide uppercase drop-shadow-sm">
          {config.heading || 'Why Choose Prabhukul'}
        </h2>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 flex flex-col md:flex-row items-start mt-4">
        
        {/* Left Side: Scrollable Text Content */}
        <div className="w-full md:w-1/2 pb-[10vh] pt-4 z-20 relative">
          {/* Reduced space between items */}
          <div className="space-y-[15vh]">
            {whyChoose.map((item, index) => {
              const Icon = iconMap[item.icon] || BadgeCheck;
              return (
                <motion.div 
                  key={item.title}
                  initial={{ opacity: 0, y: 30 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ margin: "-20% 0px -20% 0px", once: false }}
                  transition={{ duration: 0.5 }}
                  className="flex flex-col sm:flex-row items-start sm:items-center gap-4"
                >
                  <div className="w-14 h-14 shrink-0 rounded-full bg-[#C8922A]/10 border border-[#C8922A]/20 flex items-center justify-center shadow-sm">
                    <Icon className="w-6 h-6 text-[#C8922A]" strokeWidth={1.5} />
                  </div>
                  <div>
                    <h3 className="font-serif text-lg md:text-xl font-bold text-[#2D0B0C] mb-1 uppercase tracking-wider">
                      {item.title}
                    </h3>
                    <p className="font-sans text-[13px] md:text-[14px] text-[#5C534E] leading-relaxed max-w-sm">
                      {item.desc}
                    </p>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>

        {/* Right Side: Sticky Floating Image (Desktop) - Smaller & Better Placed */}
        <div className="hidden md:flex w-1/2 h-[60vh] sticky top-[20vh] items-center justify-center z-10 pointer-events-none">
          <motion.div style={{ y: yOffset }} className="relative w-full max-w-[350px] flex justify-center transition-all">
            <div className="absolute inset-0 bg-[#C8922A]/10 blur-[50px] rounded-full scale-150"></div>
            <img loading="lazy" decoding="async" 
              src={IngredientsImage} 
              alt="Prabhukul Guarantee"
              className="relative w-full h-auto object-contain drop-shadow-xl rounded-2xl"
            />
          </motion.div>
        </div>

        {/* Background Image (Mobile fallback) */}
        <div className="md:hidden fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[100%] opacity-15 pointer-events-none z-0">
          <motion.img 
            src={IngredientsImage} 
            alt="Background Spice"
            className="w-full h-auto object-contain rounded-xl"
            style={{ y: yOffset }}
          />
        </div>

      </div>
    </section>
  );
}
