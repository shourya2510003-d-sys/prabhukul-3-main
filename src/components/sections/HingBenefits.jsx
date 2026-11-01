import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Leaf } from 'lucide-react';
import { hingBenefits } from '../../data/homeData';
import { getBlocks } from '../../services/db';
import benefitsImg from '../../assets/images/uploaded-hing-compound-benefits.jpg';
import TiltCard3D from '../common/TiltCard3D';

export default function HingBenefits() {
  const [config, setConfig] = useState(null);
  useEffect(() => {
    const load = () => {
      setConfig(getBlocks().hingBenefits || { enabled: true });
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

  if (!config || !config.enabled) return null;

  return (
    <section className="w-full py-16" id="hing-benefits">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">

          {/* Left Column: Benefits Content */}
          <div className="space-y-6 text-left">
            <div>
              <p className="text-[10px] uppercase tracking-[0.2em] text-[#C8922A] font-bold mb-2">{config.subtitle || 'The Spice Science'}</p>
              <h2 
                className="font-serif text-3xl sm:text-4xl font-bold text-[#3E0F12] uppercase tracking-wide"
                style={{ fontFamily: "'Playfair Display', 'Cormorant Garamond', serif" }}
              >
                {config.heading || 'Benefits of Hing'}
              </h2>
              <div className="mt-3 w-16 h-[2px] bg-[#D4A64A]" />
            </div>

            <div className="space-y-4">
              {hingBenefits.map((item, idx) => (
                <motion.div 
                  key={item.title} 
                  initial={{ opacity: 0, x: -20 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.4, delay: idx * 0.1 }}
                  whileHover={{ scale: 1.02 }}
                  className="flex gap-4 p-4 bg-white/90 border border-[#D4A64A]/30 rounded-xl hover:shadow-[0_8px_20px_rgba(200,146,42,0.12)] hover:border-[#C8922A] transition-all cursor-default"
                >
                  <div className="w-9 h-9 shrink-0 rounded-full bg-[#163728]/10 border border-[#163728]/20 flex items-center justify-center mt-0.5">
                    <Leaf className="w-4 h-4 text-[#163728]" strokeWidth={1.8} />
                  </div>
                  <div>
                    <p className="font-sans text-[13px] font-semibold text-[#2D0B0C]">{item.title}</p>
                    <p className="font-sans text-[12px] text-[#5C534E] leading-relaxed mt-0.5">{item.desc}</p>
                  </div>
                </motion.div>
              ))}
            </div>

            <p className="text-[10px] text-[#9E9087] italic border-l-2 border-[#D4A64A]/40 pl-3">
              Disclaimer: Hing has been used in traditional Ayurvedic practice for centuries. This content is informational only and not a substitute for professional medical advice.
            </p>
          </div>

          {/* Right Column: Premium Image Frame with 3D Tilt */}
          <div className="flex justify-center lg:justify-end">
            <TiltCard3D maxTilt={7} scaleOnHover={1.02} className="max-w-md w-full">
              <div className="relative border border-[#D4A64A]/40 p-2.5 bg-white shadow-xl rounded-2xl overflow-hidden group">
                <img loading="lazy" decoding="async"
                  src={config.image || benefitsImg}
                  alt="Prabhukul Ideal Hing Compound Benefits"
                  className="w-full h-auto object-cover rounded-xl group-hover:scale-102 transition-transform duration-500"
                />
                <div className="absolute inset-0 bg-gradient-to-tr from-[#3E0F12]/10 via-transparent to-[#E6B747]/10 opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none" />
              </div>
            </TiltCard3D>
          </div>

        </div>
      </div>
    </section>
  );
}
