import React, { useRef, useState, useEffect } from 'react';
import { motion, useScroll, useTransform, AnimatePresence } from 'framer-motion';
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
    offset: ["start start", "end end"]
  });

  // Rotate smoothly as user scrolls through the section
  const rotate = useTransform(scrollYProgress, [0, 1], [0, 360]);

  // Determine which text item to show based on scroll percentage
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    const unsubscribe = scrollYProgress.onChange((latest) => {
      // Map 0-1 progress to an index between 0 and whyChoose.length - 1
      let index = Math.floor(latest * whyChoose.length);
      // Ensure index doesn't exceed bounds at exactly 1.0 progress
      if (index >= whyChoose.length) index = whyChoose.length - 1;
      setActiveIndex(index);
    });
    return () => unsubscribe();
  }, [scrollYProgress]);

  if (!config || !config.enabled) return null;

  const activeItem = whyChoose[activeIndex];
  const Icon = activeItem ? (iconMap[activeItem.icon] || BadgeCheck) : BadgeCheck;

  return (
    // Section height is 300vh to give enough scroll distance for 6 items to smoothly transition
    <section ref={containerRef} className="relative bg-[#F8F3EA] w-full h-[300vh]" id="why-choose">
      
      {/* Sticky Container - exactly 100vh, everything pins to the screen inside this */}
      <div className="sticky top-0 w-full h-screen overflow-hidden flex flex-col items-center">
        
        {/* Header - Stays Fixed at Top */}
        <div className="absolute top-0 w-full pt-16 md:pt-24 z-30 text-center">
          <p className="text-[10px] md:text-[11px] uppercase tracking-[0.3em] text-[#C8922A] font-bold mb-2">
            {config.subtitle || 'Our Guarantee'}
          </p>
          <h2 className="font-serif text-3xl md:text-4xl font-bold text-[#2D0B0C] tracking-wide uppercase drop-shadow-sm">
            {config.heading || 'Why Choose Prabhukul'}
          </h2>
        </div>

        {/* Content Wrapper */}
        <div className="flex w-full max-w-7xl mx-auto h-full px-4 sm:px-6 lg:px-8">
          
          {/* Left Side: Text Fades in Place */}
          <div className="w-full md:w-1/2 h-full flex flex-col justify-center z-20 relative">
            <AnimatePresence mode="wait">
              {activeItem && (
                <motion.div 
                  key={activeItem.title}
                  initial={{ opacity: 0, y: 30 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -30 }}
                  transition={{ duration: 0.4 }}
                  className="flex flex-col sm:flex-row items-start sm:items-center gap-5 mt-10 md:mt-20"
                >
                  <div className="w-16 h-16 shrink-0 rounded-full bg-[#C8922A]/10 border border-[#C8922A]/20 flex items-center justify-center shadow-sm">
                    <Icon className="w-8 h-8 text-[#C8922A]" strokeWidth={1.5} />
                  </div>
                  <div>
                    <h3 className="font-serif text-xl md:text-2xl font-bold text-[#2D0B0C] mb-2 uppercase tracking-wider">
                      {activeItem.title}
                    </h3>
                    <p className="font-sans text-[15px] text-[#5C534E] leading-relaxed max-w-sm">
                      {activeItem.desc}
                    </p>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Right Side: Image permanently centered vertically */}
          <div className="hidden md:flex w-1/2 h-full items-center justify-center z-10 mt-10 md:mt-20">
            <motion.div style={{ rotate }} className="relative w-full max-w-[350px] flex justify-center">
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
              style={{ rotate }}
            />
          </div>

        </div>
      </div>
    </section>
  );
}
