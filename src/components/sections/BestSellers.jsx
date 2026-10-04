import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Volume2, VolumeX } from 'lucide-react';
import { motion } from 'framer-motion';
import { getBlocks } from '../../services/db';

import bgImage from '../../assets/images/about-hing-2.jpg';
import product1 from '../../assets/images/super-compound-hing.png';
import product2 from '../../assets/images/product-ideal-box.jpg';
import product3 from '../../assets/images/product-select-goli.jpg';


// Animation variants
const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.15,
      delayChildren: 0.1
    }
  }
};

const fadeUpVariants = {
  hidden: { opacity: 0, y: 30 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.6,
      ease: [0.25, 1, 0.5, 1]
    }
  }
};

const imageCompositionVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1,
      delayChildren: 0.2
    }
  }
};

const singleImageVariants = {
  hidden: { opacity: 0, scale: 0.96, y: 15 },
  visible: {
    opacity: 1,
    scale: 1,
    y: 0,
    transition: {
      duration: 0.7,
      ease: [0.25, 1, 0.5, 1]
    }
  }
};

export default function BestSellers() {
  const [config, setConfig] = useState(null);
  const [videoDataUrl, setVideoDataUrl] = useState('');
  const [isMuted, setIsMuted] = useState(true);

  useEffect(() => {
    const data = getBlocks().bestSellers || { enabled: true, heading: 'Best Sellers', subtitle: 'Our Bestsellers' };
    setConfig(data);
    
    if (data.videoUrl && data.videoUrl.startsWith('idb://')) {
      const key = data.videoUrl.replace('idb://', '');
      const request = indexedDB.open('PrabhukulDB', 1);
      request.onsuccess = (e) => {
        const db = e.target.result;
        if (db.objectStoreNames.contains('videos')) {
          const tx = db.transaction('videos', 'readonly');
          const store = tx.objectStore('videos');
          const getReq = store.get(key);
          getReq.onsuccess = () => {
            if (getReq.result) setVideoDataUrl(getReq.result);
          };
        }
      };
    }
  }, []);

  if (!config || !config.enabled) return null;

  return (
    <motion.section 
      className="w-full bg-[#F8F3EA] py-10 md:py-[60px] lg:py-20 relative overflow-hidden border-b border-black/[0.05]/30"
      id="best-sellers"
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, amount: 0.25 }}
      variants={containerVariants}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
          
          {/* Left Content (45% on desktop -> col-span-5) */}
          <motion.div 
            className="lg:col-span-5 space-y-6 text-left"
            variants={containerVariants}
          >
            <motion.span 
              className="text-[10px] sm:text-[11px] uppercase tracking-[0.25em] text-[#C8922A] font-bold block"
              variants={fadeUpVariants}
            >
              AUTHENTIC HATHRAS HING • SINCE 1970
            </motion.span>
            
            <motion.h2 
              className="font-serif text-3xl sm:text-4xl lg:text-5xl font-bold text-[#2D0B0C] leading-[1.15] uppercase tracking-wide"
              variants={fadeUpVariants}
            >
              A Legacy of Pure Hing
            </motion.h2>

            <motion.div 
              className="w-16 h-[2px] bg-[#D4A64A]"
              variants={fadeUpVariants}
            />

            <motion.p 
              className="font-sans text-xs sm:text-sm text-[#5C534E] leading-relaxed"
              variants={fadeUpVariants}
            >
              For generations, Prabhukul has been trusted for delivering authentic Hathras Hing, crafted with uncompromising quality and traditional expertise. Every product reflects our commitment to purity, rich aroma, and timeless flavour.
            </motion.p>

            <motion.div 
              className="pt-2"
              variants={fadeUpVariants}
            >
              <Link
                to="/shop"
                className="inline-flex items-center gap-2 border border-[#3E0F12] text-[#3E0F12] text-[11px] font-semibold tracking-widest uppercase px-6 py-3 hover:bg-[#3E0F12] hover:text-white transition-all duration-[250ms] rounded-sm shadow-sm"
              >
                Explore Products <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </motion.div>
          </motion.div>

          {/* Right Video Composition (55% on desktop -> col-span-7) */}
          <motion.div 
            className="lg:col-span-7 flex justify-center items-center w-full"
            variants={fadeUpVariants}
          >
            <div className="relative w-full aspect-video md:aspect-[4/3] mt-8 lg:mt-0 lg:aspect-video rounded-2xl overflow-hidden shadow-2xl border border-black/5 bg-[#2D0B0C]">
              {(videoDataUrl || (config.videoUrl && !config.videoUrl.startsWith('idb://'))) ? (
                <>
                  <video 
                    src={videoDataUrl || config.videoUrl} 
                    className="w-full h-full object-cover"
                    autoPlay
                    loop
                    muted={isMuted}
                    playsInline
                  />
                  <button 
                    onClick={() => setIsMuted(!isMuted)}
                    className="absolute bottom-4 right-4 bg-black/50 hover:bg-black/70 text-white p-2.5 rounded-full backdrop-blur-sm transition-all shadow-md z-10"
                    aria-label="Toggle Mute"
                  >
                    {isMuted ? <VolumeX className="w-5 h-5" /> : <Volume2 className="w-5 h-5" />}
                  </button>
                </>
              ) : (
                <div className="w-full h-full bg-[#E5DCCF] flex flex-col gap-3 items-center justify-center text-[#5C534E]">
                   <span className="opacity-60 text-sm font-semibold tracking-wider uppercase">Video Area</span>
                   <span className="opacity-40 text-xs text-center px-6">Upload a video in Admin Homepage to replace this placeholder.</span>
                </div>
              )}
            </div>
          </motion.div>

        </div>
      </div>
    </motion.section>
  );
}
