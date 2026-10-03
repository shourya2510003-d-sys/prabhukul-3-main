import React, { useState, useEffect } from 'react';
import { getBlocks } from '../../services/db';
import { Play } from 'lucide-react';
import { motion } from 'framer-motion';
import heroBannerImg from '../../assets/images/WhatsApp Image 2026-07-14 at 02.14.07.jpeg';

export default function Hero() {
  const [config, setConfig] = useState(null);
  useEffect(() => {
    setConfig(getBlocks().hero || { enabled: true });
  }, []);

  if (!config || !config.enabled) return null;

  const container = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: { staggerChildren: 0.2, delayChildren: 0.1 }
    }
  };

  const itemFadeUp = {
    hidden: { opacity: 0, y: 20 },
    show: { opacity: 1, y: 0, transition: { duration: 0.7, ease: [0.25, 1, 0.5, 1] } }
  };

  const itemFadeRight = {
    hidden: { opacity: 0, x: -30 },
    show: { opacity: 1, x: 0, transition: { duration: 0.8, ease: [0.25, 1, 0.5, 1] } }
  };

  const imgZoom = {
    hidden: { opacity: 0, scale: 1.05 },
    show: { opacity: 1, scale: 1, transition: { duration: 1.2, ease: [0.25, 1, 0.5, 1] } }
  };

  return (
    <section id="hero-section" className="w-full bg-[#F8F3EA] overflow-hidden">

      {/* ── DESKTOP (lg+) ─────────────────────────────────────────── */}
      <div className="hidden lg:block w-full relative">

        {/* Banner — full width, natural aspect ratio, never cropped */}
        <motion.div
          initial="hidden"
          animate="show"
          variants={imgZoom}
        >
          <img
            src={config.image || heroBannerImg}
            alt="Prabhukul Hing banner"
            className="block w-full h-auto select-none pointer-events-none"
          />
        </motion.div>

        {/* Overlay — sits on top, covers left ~35% */}
        <div className="absolute inset-0 flex items-center">
          <div className="w-[35%] h-full flex items-center pl-[5%] pr-4">
            <motion.div 
              className="space-y-6 w-full"
              variants={container}
              initial="hidden"
              animate="show"
            >

              {/* Heading */}
              <motion.h1
                variants={itemFadeRight}
                className="font-serif text-[clamp(2rem,3.2vw,3.25rem)] font-bold text-[#2D0B0C] leading-[1.12] tracking-tight whitespace-pre-line"
                style={{ fontFamily: "'Playfair Display', 'Cormorant Garamond', serif" }}
              >
                {config.heading || "Pure Taste. Timeless Tradition."}
              </motion.h1>

              {/* Description */}
              <motion.p
                variants={itemFadeRight}
                className="text-[clamp(0.78rem,1.05vw,1rem)] text-[#5C534E] leading-relaxed max-w-sm"
                style={{ fontFamily: "'Inter', sans-serif" }}
              >
                {config.subtitle || "Prabhukul brings you the finest quality asafoetida and spices, crafted with care and trusted for generations."}
              </motion.p>

              {/* Buttons */}
              <motion.div variants={itemFadeUp} className="flex flex-wrap items-center gap-3">
                <a
                  href={config.ctaLink || "/shop"}
                  className="bg-[#2D0B0C] text-white text-[11px] font-semibold tracking-widest uppercase px-7 py-3 hover:bg-[#0C1C12]/90 transition-all shadow-md"
                  style={{ fontFamily: "'Inter', sans-serif" }}
                >
                  {config.ctaText || "Shop Now"}
                </a>
                <a
                  href="/about"
                  className="border border-[#5C534E]/40 text-[#2D0B0C] text-[11px] font-semibold tracking-widest uppercase px-5 py-3 flex items-center gap-2 hover:border-[#5C534E]/70 transition-all bg-transparent backdrop-blur-sm shadow-sm"
                  style={{ fontFamily: "'Inter', sans-serif" }}
                >
                  Our Story
                  <span className="w-5 h-5 rounded-full border border-current flex items-center justify-center shrink-0">
                    <Play className="w-2.5 h-2.5 fill-current ml-0.5" />
                  </span>
                </a>
              </motion.div>

            </motion.div>
          </div>
        </div>
      </div>

      {/* ── MOBILE / TABLET (below lg) ────────────────────────────── */}
      <div className="lg:hidden flex flex-col w-full">

        {/* Text block */}
        <motion.div 
          className="px-5 pt-10 pb-6 space-y-5"
          variants={container}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true }}
        >
          <motion.h1
            variants={itemFadeRight}
            className="font-serif text-[2rem] sm:text-[2.4rem] font-bold text-[#2D0B0C] leading-[1.12] tracking-tight whitespace-pre-line"
            style={{ fontFamily: "'Playfair Display', 'Cormorant Garamond', serif" }}
          >
            {config.heading || "Pure Taste. Timeless Tradition."}
          </motion.h1>
          <motion.p
            variants={itemFadeRight}
            className="text-sm text-[#5C534E] leading-relaxed"
            style={{ fontFamily: "'Inter', sans-serif" }}
          >
            {config.subtitle || "Prabhukul brings you the finest quality asafoetida and spices, crafted with care and trusted for generations."}
          </motion.p>

          <motion.div variants={itemFadeUp} className="flex flex-wrap items-center gap-3">
            <a
              href={config.ctaLink || "/shop"}
              className="bg-[#2D0B0C] text-white text-[11px] font-semibold tracking-widest uppercase px-6 py-3 hover:bg-[#0C1C12]/90 transition-all shadow-md"
            >
              {config.ctaText || "Shop Now"}
            </a>
            <a
              href="/about"
              className="border border-[#5C534E]/40 text-[#2D0B0C] text-[11px] font-semibold tracking-widest uppercase px-4 py-3 flex items-center gap-2 hover:border-[#5C534E]/70 transition-all bg-transparent"
            >
              Our Story
              <span className="w-4 h-4 rounded-full border border-current flex items-center justify-center shrink-0">
                <Play className="w-2 h-2 fill-current ml-0.5" />
              </span>
            </a>
          </motion.div>
        </motion.div>

        {/* Banner image */}
        <motion.div
          initial="hidden"
          whileInView="show"
          viewport={{ once: true }}
          variants={imgZoom}
        >
          <img
            src={config.image || heroBannerImg}
            alt="Prabhukul Hing banner"
            className="w-full h-auto select-none pointer-events-none"
          />
        </motion.div>

      </div>

    </section>
  );
}
