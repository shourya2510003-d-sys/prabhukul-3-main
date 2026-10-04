import React from 'react';

import { motion } from 'framer-motion';

const reels = [
  "DdRETySxZyO",
  "DdbcXejsuh8",
  "DdBr1BetsqC",
  "Ddq4SgvOKL8"
];


const InstagramIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-5 h-5">
    <rect x="2" y="2" width="20" height="20" rx="5" ry="5"/>
    <circle cx="12" cy="12" r="4"/>
    <circle cx="17.5" cy="6.5" r="0.5" fill="currentColor"/>
  </svg>
);

export default function SocialFeed() {
  return (
    <section className="py-16 lg:py-24 bg-[#1A0608] text-white overflow-hidden relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        {/* Header */}
        <div className="text-center mb-12">
          <span className="text-[#E6B747] text-[10px] uppercase tracking-[0.3em] font-semibold mb-3 block">
            Follow Our Journey
          </span>
          <h2 className="font-serif text-3xl md:text-5xl font-bold text-white mb-4">
            As Seen on Social
          </h2>
          <p className="text-gray-400 text-sm md:text-base max-w-2xl mx-auto">
            Watch how Shree Prabhukul Hing is transforming the culinary experience across India.
          </p>
        </div>

        {/* Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {reels.map((id, index) => (
            <motion.div 
              key={id}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.1 }}
              className="rounded-2xl overflow-hidden bg-white/5 aspect-[9/16] relative shadow-2xl border border-white/10 flex items-center justify-center"
            >
              <iframe 
                src={`https://www.instagram.com/reel/${id}/embed/?autoplay=0`}
                className="absolute top-[-2px] left-[-2px] w-[calc(100%+4px)] h-[calc(100%+4px)] border-0"
                scrolling="no"
                allowTransparency="true"
                allow="encrypted-media"
                title={`Instagram Reel ${id}`}
              ></iframe>
            </motion.div>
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
