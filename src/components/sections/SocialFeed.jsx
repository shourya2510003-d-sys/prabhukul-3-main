import React, { useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { getBlocks } from '../../services/db';

const InstagramIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-5 h-5">
    <rect x="2" y="2" width="20" height="20" rx="5" ry="5"/>
    <circle cx="12" cy="12" r="4"/>
    <circle cx="17.5" cy="6.5" r="0.5" fill="currentColor"/>
  </svg>
);

const PlayIcon = () => (
  <svg viewBox="0 0 24 24" fill="white" className="w-8 h-8">
    <path d="M8 5v14l11-7z" />
  </svg>
);

export default function SocialFeed() {
  const blocks = getBlocks();
  const config = blocks.socialFeed || {};

  const items = [
    { video: config.video1, link: config.link1, fallback: "DdRETySxZyO" },
    { video: config.video2, link: config.link2, fallback: "DdbcXejsuh8" },
    { video: config.video3, link: config.link3, fallback: "DdBr1BetsqC" },
    { video: config.video4, link: config.link4, fallback: "Ddq4SgvOKL8" }
  ];

  return (
    <section className="py-16 lg:py-24 bg-[#1A0608] text-white overflow-hidden relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        
        {/* Header */}
        <div className="text-center mb-12">
          <span className="text-[#E6B747] text-[10px] uppercase tracking-[0.3em] font-semibold mb-3 block">
            {config.subtitle || "Follow Our Journey"}
          </span>
          <h2 className="font-serif text-3xl md:text-5xl font-bold text-white mb-4">
            {config.heading || "As Seen on Social"}
          </h2>
          <p className="text-gray-400 text-sm md:text-base max-w-2xl mx-auto">
            Watch how Shree Prabhukul Hing is transforming the culinary experience across India.
          </p>
        </div>

        {/* Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {items.map((item, index) => (
            <VideoCard key={index} index={index} item={item} />
          ))}
        </div>

        {/* Button */}
        <div className="mt-14 flex justify-center">
          <a 
            href="https://www.instagram.com/shreeprabhukul/?hl=en" 
            target="_blank" 
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-8 py-3.5 rounded-full text-white font-semibold text-sm transition-transform hover:scale-105 shadow-lg"
            style={{
              background: 'linear-gradient(45deg, #f09433 0%, #e6683c 25%, #dc2743 50%, #cc2366 75%, #bc1888 100%)'
            }}
          >
            <InstagramIcon />
            Follow on Instagram
          </a>
        </div>

      </div>
    </section>
  );
}

function VideoCard({ item, index }) {
  const videoRef = useRef(null);
  const [isHovered, setIsHovered] = useState(false);
  const [shouldLoadIframe, setShouldLoadIframe] = useState(false);
  const cardRef = useRef(null);

  const handleMouseEnter = () => {
    setIsHovered(true);
    if (videoRef.current) {
      videoRef.current.play().catch(e => console.log("Autoplay blocked:", e));
    }
  };

  const handleMouseLeave = () => {
    setIsHovered(false);
    if (videoRef.current) {
      videoRef.current.pause();
    }
  };

  const link = item.link || `https://www.instagram.com/reel/${item.fallback}/`;
  const embedUrl = link.split('?')[0].replace(/\/$/, '') + '/embed';

  return (
    <motion.div 
      ref={cardRef}
      initial={{ opacity: 0, y: 20 }}
      whileInView={() => {
        setShouldLoadIframe(true);
        return { opacity: 1, y: 0 };
      }}
      viewport={{ once: true, margin: "200px" }}
      transition={{ delay: index * 0.1 }}
      className="group relative rounded-2xl overflow-hidden bg-black aspect-[9/16] shadow-2xl border border-white/10 flex items-center justify-center cursor-pointer"
    >
      {item.video && !item.video.startsWith('idb://') ? (
        <a 
          href={link}
          target="_blank"
          rel="noopener noreferrer"
          onMouseEnter={handleMouseEnter}
          onMouseLeave={handleMouseLeave}
          className="absolute inset-0 w-full h-full block"
        >
          <video 
            ref={videoRef}
            src={item.video}
            loop
            muted
            playsInline
            preload="none"
            className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
          />
          <div className={`absolute inset-0 bg-black/40 transition-opacity duration-300 ${isHovered ? 'opacity-100' : 'opacity-0'}`} />
          <div className={`absolute inset-0 flex flex-col items-center justify-center transition-all duration-300 ${isHovered ? 'opacity-100 scale-100' : 'opacity-0 scale-95'}`}>
            <div className="w-14 h-14 rounded-full bg-white/20 backdrop-blur-sm flex items-center justify-center mb-3">
              <PlayIcon />
            </div>
            <span className="text-white text-sm font-semibold tracking-wide">
              View on Instagram
            </span>
          </div>
        </a>
      ) : shouldLoadIframe ? (
        <iframe
          src={embedUrl}
          className="absolute inset-0 w-full h-full border-0"
          scrolling="no"
          loading="lazy"
          allowTransparency="true"
          allow="encrypted-media"
        />
      ) : (
        /* Zero-Cost Lightweight Interactive Facade until scrolled into view */
        <div className="absolute inset-0 flex flex-col items-center justify-center bg-gradient-to-br from-[#2D0B0C] to-black p-4 text-center">
          <div className="w-12 h-12 rounded-full bg-white/15 border border-[#E6B747]/40 flex items-center justify-center text-white mb-3">
            <InstagramIcon />
          </div>
          <span className="text-white/80 text-xs font-semibold tracking-wider uppercase">Instagram Reel</span>
          <span className="text-[#E6B747] text-[10px] mt-1">Shree Prabhukul Heritage</span>
        </div>
      )}
    </motion.div>
  );
}