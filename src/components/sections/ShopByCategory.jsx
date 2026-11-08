import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { getCategories } from '../../services/db';

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.08,
      delayChildren: 0.1
    }
  }
};

const cardVariants = {
  hidden: { opacity: 0, y: 15 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.4,
      ease: [0.25, 1, 0.5, 1]
    }
  }
};

export default function ShopByCategory() {
  const [categories, setCategories] = useState([]);

  useEffect(() => {
    const loadCategories = () => {
      const dbCategories = getCategories();
      const validCategories = dbCategories
        .filter(c => c.name !== 'All Products')
        .map(c => ({
          id: c.id,
          name: c.name,
          image: c.image || '/images/gallery/category-default.jpg',
          slug: `/shop?category=${encodeURIComponent(c.name)}`
        }));
      setCategories(validCategories);
    };

    loadCategories();
    window.addEventListener('pk_data_updated', loadCategories);
    return () => window.removeEventListener('pk_data_updated', loadCategories);
  }, []);

  return (
    <section className="py-10 sm:py-16 bg-[#FAF6F0] relative overflow-hidden" id="shop-by-category">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Header */}
        <div className="text-center mb-6 sm:mb-12">
          <span className="text-[10px] font-sans uppercase tracking-[0.3em] text-[#C8922A] font-semibold block mb-1.5">
            Artisanal Selection
          </span>
          <h2 className="font-serif text-2xl sm:text-4xl font-bold text-[#2D0B0C] tracking-wide uppercase">
            Shop by Category
          </h2>
          <div className="w-12 h-0.5 bg-[#C8922A] mx-auto mt-3"></div>
        </div>

        {/* MOBILE SLIDING SWIPER (<sm) */}
        <div className="sm:hidden w-full overflow-x-auto scrollbar-none -mx-4 px-4 flex gap-3.5 snap-x snap-mandatory pb-3">
          {categories.map((cat) => (
            <div key={cat.id} className="snap-start shrink-0 w-[155px]">
              <CategoryCard cat={cat} isMobile />
            </div>
          ))}
        </div>

        {/* DESKTOP & TABLET GRID (>=sm) */}
        <motion.div 
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.1 }}
          className="hidden sm:flex flex-wrap justify-center gap-4 sm:gap-6 lg:gap-8 max-w-6xl mx-auto"
        >
          {categories.map((cat) => (
            <div key={cat.id} className="w-[calc(50%-1rem)] md:w-[calc(33.333%-1.2rem)] lg:w-[220px] xl:w-[240px]">
              <CategoryCard cat={cat} />
            </div>
          ))}
        </motion.div>

      </div>
    </section>
  );
}

function CategoryCard({ cat, isMobile = false }) {
  return (
    <Link
      to={cat.slug}
      className={`group flex flex-col bg-white rounded-2xl overflow-hidden shadow-xs hover:shadow-lg transition-all duration-300 ease-out hover:-translate-y-1 h-full border border-stone-200/70 ${isMobile ? 'active:scale-95' : ''}`}
    >
      {/* Category Image */}
      <div className="w-full aspect-square overflow-hidden relative bg-[#FAF6F0] p-2 flex items-center justify-center">
        <img 
          loading="lazy" 
          decoding="async"
          src={cat.image}
          alt={cat.name}
          className="w-full h-full object-contain transition-transform duration-500 ease-out group-hover:scale-110"
        />
        <div className="absolute inset-0 bg-black/0 group-hover:bg-black/5 transition-colors duration-300" />
      </div>
      
      {/* Category Title */}
      <div className="bg-white py-3 sm:py-4 px-2 text-center flex-grow flex items-center justify-center border-t border-stone-100">
        <span className="font-serif text-xs sm:text-[13px] font-bold text-[#2D0B0C] group-hover:text-[#8D1B1C] transition-colors uppercase tracking-wider block truncate">
          {cat.name}
        </span>
      </div>
    </Link>
  );
}
