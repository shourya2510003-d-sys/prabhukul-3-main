import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { getCategories, getBlocks } from '../../services/db';
import TiltCard3D from '../common/TiltCard3D';

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1,
    },
  },
};

const cardVariants = {
  hidden: { opacity: 0, y: 30 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.5, ease: 'easeOut' },
  },
};

export default function ShopByCategory() {
  const [categories, setCategories] = useState([]);
  const [config, setConfig] = useState(null);

  useEffect(() => {
    const loadCategories = () => {
      setCategories(getCategories());
      setConfig(getBlocks().shopByCategory || { enabled: true, heading: 'Shop by Category', subtitle: 'Explore' });
    };

    loadCategories();
    window.addEventListener('pk_data_updated', loadCategories);
    window.addEventListener('pk_draft_updated', loadCategories);
    return () => {
      window.removeEventListener('pk_data_updated', loadCategories);
      window.removeEventListener('pk_draft_updated', loadCategories);
    };
  }, []);

  if (!config || !config.enabled) return null;

  return (
    <section className="w-full bg-[#F8F3EA] py-10 md:py-[60px] lg:py-20" id="shop-by-category">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section header */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.5 }}
          className="text-center mb-10"
        >
          <span className="text-[10px] font-sans uppercase tracking-[0.3em] text-[#C8922A] font-semibold block mb-1.5">
            ✦ {config.subtitle || 'Explore'} ✦
          </span>
          <h2 className="font-serif text-3xl sm:text-4xl font-bold text-[#2D0B0C] tracking-wide uppercase">
            {config.heading || 'Shop by Category'}
          </h2>
          <div className="w-12 h-[2px] bg-[#D4A64A] mx-auto mt-3 mb-3" />
        </motion.div>

        {/* Categories Grid */}
        <motion.div 
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.1 }}
          className="flex flex-wrap justify-center gap-3 sm:gap-8 max-w-6xl mx-auto"
        >
          {categories.map((cat) => (
            <div key={cat.id} className="w-\[calc(50%-0.375rem)\] sm:w-[calc(50%-1.5rem)] md:w-[calc(33.333%-1.5rem)] lg:w-[220px] xl:w-[240px]">
              <CategoryCard cat={cat} />
            </div>
          ))}
        </motion.div>

      </div>
    </section>
  );
}

function CategoryCard({ cat }) {
  return (
    <motion.div variants={cardVariants} className="h-full">
      <TiltCard3D maxTilt={8} scaleOnHover={1.03} className="h-full">
        <Link
          to={cat.slug}
          className="group flex flex-col bg-white rounded-2xl overflow-hidden shadow-sm hover:shadow-xl transition-all duration-300 ease-out h-full border border-[#E6B747]/30 hover:border-[#C8922A]"
        >
          {/* Full-fit image container */}
          <div className="w-full aspect-square overflow-hidden relative bg-[#FAF6F0]">
            <img loading="lazy" decoding="async"
              src={cat.image}
              alt={cat.name}
              className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-110"
            />
            <div className="absolute inset-0 bg-black/0 group-hover:bg-black/5 transition-colors duration-300"></div>
          </div>
          
          {/* Text Area */}
          <div className="bg-white py-5 text-center flex-grow flex items-center justify-center">
            <span className="font-serif text-[14px] font-bold text-[#2D0B0C] group-hover:text-[#8D1B1C] transition-colors duration-300 uppercase tracking-widest block">
              {cat.name}
            </span>
          </div>
        </Link>
      </TiltCard3D>
    </motion.div>
  );
}
