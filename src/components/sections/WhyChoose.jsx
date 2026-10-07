import React, { useRef, useState, useEffect } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import { MapPin, BadgeCheck, Wind, Heart, Truck, Headphones, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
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

  const rotate = useTransform(scrollYProgress, [0, 1], [0, 360]);

  if (!config || !config.enabled) return null;

  return (
    <section ref={containerRef} className="relative bg-[#F8F3EA] w-full" id="why-choose">
      
      {/* Sticky Right-Side Image Container */}
      <div className="sticky top-0 h-screen w-full flex items-center justify-end overflow-hidden z-0">
        <div className="max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 flex justify-end items-center h-full">
          <motion.div 
            className="w-full md:w-1/2 flex justify-center lg:justify-end opacity-20 md:opacity-100 absolute md:relative right-0"
            style={{ rotate }}
          >
            <img 
              src={IngredientsImage} 
              alt="Prabhukul Quality Ingredients"
              className="w-full max-w-[400px] lg:max-w-[550px] object-contain drop-shadow-2xl"
            />
          </motion.div>
        </div>
      </div>

      {/* Scrollable Text Content */}
      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-[100vh]">
        <div className="w-full md:w-5/12 pt-24 md:pt-32 pb-[20vh] md:pb-[40vh]">
          
          {/* Header */}
          <div className="mb-24">
            <p className="text-[11px] uppercase tracking-[0.2em] text-[#C8922A] font-medium mb-3">
              {config.subtitle || 'Our Promise'}
            </p>
            <h2 className="font-serif text-4xl sm:text-5xl font-bold text-[#2D0B0C] leading-tight">
              {config.heading || 'Why Choose Prabhukul'}
            </h2>
          </div>

          {/* Scrolling Points */}
          <div className="space-y-[40vh] md:space-y-[50vh]">
            {whyChoose.map((item, index) => {
              const Icon = iconMap[item.icon] || BadgeCheck;
              return (
                <motion.div 
                  key={item.title}
                  initial={{ opacity: 0.1, y: 100 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ margin: "-30% 0px -30% 0px", once: false }}
                  transition={{ duration: 0.8, ease: "easeOut" }}
                  className="bg-white/80 backdrop-blur-xl p-8 md:p-10 rounded-2xl shadow-xl border border-[#D4A64A]/20 flex flex-col gap-5"
                >
                  <div className="w-16 h-16 shrink-0 rounded-full bg-[#163728]/10 border border-[#163728]/10 flex items-center justify-center">
                    <Icon className="w-7 h-7 text-[#163728]" strokeWidth={1.5} />
                  </div>
                  <div>
                    <h3 className="font-serif text-2xl font-bold text-[#2D0B0C] mb-3">{item.title}</h3>
                    <p className="font-sans text-[15px] text-[#5C534E] leading-relaxed">{item.desc}</p>
                  </div>
                </motion.div>
              );
            })}
          </div>

          <div className="mt-[30vh]">
            <Link
              to="/why-choose-us"
              className="inline-flex items-center gap-2 bg-[#2D0B0C] text-white text-[12px] font-semibold tracking-widest uppercase px-8 py-4 hover:bg-[#163728] transition-all rounded-full shadow-lg"
            >
              Read More <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
          
        </div>
      </div>
    </section>
  );
}
