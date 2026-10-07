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

  // Smooth rotation for the entire section scroll
  const rotate = useTransform(scrollYProgress, [0, 1], [0, 360]);

  if (!config || !config.enabled) return null;

  return (
    <section ref={containerRef} className="relative bg-[#F8F3EA] w-full pb-20" id="why-choose">
      
      {/* 1. Global Sticky Header (Matches the video: WHY CHOOSE US? stays at top) */}
      <div className="sticky top-0 w-full pt-16 md:pt-24 pb-6 bg-gradient-to-b from-[#F8F3EA] via-[#F8F3EA]/90 to-transparent z-30 text-center pointer-events-none">
        <p className="text-[10px] md:text-[11px] uppercase tracking-[0.3em] text-[#C8922A] font-bold mb-3">
          {config.subtitle || 'Our Promise'}
        </p>
        <h2 className="font-serif text-3xl md:text-5xl font-bold text-[#2D0B0C] tracking-wide uppercase">
          {config.heading || 'Why Choose Us?'}
        </h2>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 flex flex-col md:flex-row items-start mt-10">
        
        {/* Left Side: Scrollable Text Content */}
        <div className="w-full md:w-5/12 pb-[20vh] pt-10 z-20 relative">
          <div className="space-y-[35vh]">
            {whyChoose.map((item, index) => {
              const Icon = iconMap[item.icon] || BadgeCheck;
              return (
                <motion.div 
                  key={item.title}
                  initial={{ opacity: 0, y: 50 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ margin: "-20% 0px -40% 0px", once: false }}
                  transition={{ duration: 0.6 }}
                  className="flex flex-col md:flex-row items-start md:items-center gap-5"
                >
                  <div className="w-16 h-16 shrink-0 rounded-full bg-[#163728]/5 border border-[#163728]/10 flex items-center justify-center">
                    <Icon className="w-7 h-7 text-[#C8922A]" strokeWidth={1.5} />
                  </div>
                  <div>
                    <h3 className="font-serif text-xl md:text-2xl font-bold text-[#2D0B0C] mb-2 uppercase tracking-wide">
                      {item.title}
                    </h3>
                    <p className="font-sans text-[13px] md:text-[15px] text-[#5C534E] leading-relaxed max-w-sm">
                      {item.desc}
                    </p>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>

        {/* Right Side: Sticky Rotating Image (Desktop) */}
        <div className="hidden md:flex w-7/12 h-[80vh] sticky top-[10vh] items-center justify-center z-10 pointer-events-none">
          <motion.div style={{ rotate }} className="relative w-full max-w-[500px] flex justify-center">
            {/* Subtle glow behind the plate */}
            <div className="absolute inset-0 bg-[#C8922A]/5 blur-3xl rounded-full scale-150"></div>
            <img 
              src={IngredientsImage} 
              alt="Prabhukul Quality Ingredients"
              className="relative w-full h-auto object-contain drop-shadow-2xl"
            />
          </motion.div>
        </div>

        {/* Background Rotating Image (Mobile fallback) */}
        <div className="md:hidden fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[120%] opacity-10 pointer-events-none z-0">
          <motion.img 
            src={IngredientsImage} 
            alt="Background Spice"
            className="w-full h-auto object-contain"
            style={{ rotate }}
          />
        </div>

      </div>
    </section>
  );
}
