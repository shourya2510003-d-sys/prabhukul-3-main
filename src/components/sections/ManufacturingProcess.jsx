import React, { useRef } from 'react';
import { motion, useScroll, useSpring } from 'framer-motion';
import { processSteps } from '../../data/homeData';

const stepIcons = ['🌿', '⚙️', '🔬', '📦'];

export default function ManufacturingProcess() {
  const containerRef = useRef(null);
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start 75%", "end 50%"]
  });

  const scaleX = useSpring(scrollYProgress, { stiffness: 100, damping: 20 });

  return (
    <section ref={containerRef} className="w-full py-16 bg-[#FAF5EE]/60 relative overflow-hidden" id="manufacturing-process">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-14"
        >
          <p className="text-[11px] uppercase tracking-[0.25em] text-[#C8922A] font-semibold mb-2">From Resin to Pure Heritage</p>
          <h2 className="font-serif text-3xl sm:text-4xl font-bold text-[#2D0B0C]">The Journey of Authentic Hathras Hing</h2>
          <div className="mt-3 w-16 h-[2px] bg-gradient-to-r from-transparent via-[#D4A64A] to-transparent mx-auto" />
        </motion.div>

        {/* Desktop: horizontal interactive timeline with glowing scroll progress path */}
        <div className="hidden md:flex items-start gap-0 relative">
          {/* Background Track Line */}
          <div className="absolute top-[22px] left-[12%] right-[12%] h-[2px] bg-[#D4A64A]/25" />

          {/* Animated Glowing Golden Scroll Trail */}
          <motion.div 
            className="absolute top-[22px] left-[12%] right-[12%] h-[2.5px] bg-gradient-to-r from-[#8D1B1C] via-[#E6B747] to-[#8D1B1C] shadow-[0_0_12px_rgba(230,183,71,0.8)] origin-left"
            style={{ scaleX }}
          />

          {processSteps.map((step, i) => (
            <motion.div 
              key={step.step} 
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: i * 0.15 }}
              className="flex-1 flex flex-col items-center text-center relative z-10 px-3 group"
            >
              {/* 3D Circle Node */}
              <motion.div 
                whileHover={{ scale: 1.15, rotate: 5 }}
                className="w-12 h-12 rounded-full bg-white border-2 border-[#E6B747] flex items-center justify-center text-xl mb-4 shadow-[0_4px_16px_rgba(200,146,42,0.25)] transition-all cursor-pointer group-hover:border-[#8D1B1C]"
              >
                <span>{stepIcons[i]}</span>
              </motion.div>

              <span className="text-[10px] font-bold text-[#C8922A] uppercase tracking-wider mb-1">Step {step.step}</span>
              <h3 className="font-serif text-base font-bold text-[#2D0B0C] mb-2 leading-tight px-1 group-hover:text-[#8D1B1C] transition-colors">{step.title}</h3>
              <p className="font-sans text-[12px] text-[#5C534E] leading-relaxed">{step.desc}</p>
            </motion.div>
          ))}
        </div>

        {/* Mobile: vertical timeline with scroll reveal */}
        <div className="flex flex-col gap-6 md:hidden">
          {processSteps.map((step, i) => (
            <motion.div 
              key={step.step} 
              initial={{ opacity: 0, x: -20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.4, delay: i * 0.1 }}
              className="flex gap-4"
            >
              <div className="flex flex-col items-center">
                <div className="w-11 h-11 rounded-full bg-white border-2 border-[#E6B747] flex items-center justify-center text-base shrink-0 shadow-sm">
                  <span>{stepIcons[i]}</span>
                </div>
                {i < processSteps.length - 1 && (
                  <div className="flex-1 w-[2px] bg-gradient-to-b from-[#E6B747] to-[#D4A64A]/30 my-1" />
                )}
              </div>
              <div className="pb-4">
                <span className="text-[10px] font-bold text-[#C8922A] uppercase tracking-wider">Step {step.step}</span>
                <h3 className="font-serif text-[15px] font-bold text-[#2D0B0C] mt-0.5 mb-1">{step.title}</h3>
                <p className="font-sans text-[12px] text-[#5C534E] leading-relaxed">{step.desc}</p>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}



