import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { ChevronLeft, ChevronRight } from 'lucide-react';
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

export default function ShopByCategory() {
  const [categories, setCategories] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);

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

  const handlePrev = () => {
    setCurrentIndex(prev => (prev - 1 + categories.length) % categories.length);
  };

  const handleNext = () => {
    setCurrentIndex(prev => (prev + 1) % categories.length);
  };

  const currentCat = categories[currentIndex] || null;

  return (
    <section className="py-8 sm:py-16 bg-[#FAF6F0] relative overflow-hidden" id="shop-by-category">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Header */}
        <div className="text-center mb-5 sm:mb-12">
          <span className="text-[10px] font-sans uppercase tracking-[0.3em] text-[#C8922A] font-semibold block mb-1">
            Artisanal Selection
          </span>
          <h2 className="font-serif text-2xl sm:text-4xl font-bold text-[#2D0B0C] tracking-wide uppercase">
            Shop by Category
          </h2>
          <div className="w-12 h-0.5 bg-[#C8922A] mx-auto mt-2.5"></div>
        </div>

        {/* MOBILE VIEW: Exactly 1 Centered Category with navigation arrows (<sm) */}
        {currentCat && (
          <div className="sm:hidden relative max-w-[280px] mx-auto">
            <div className="relative">
              <CategoryCard cat={currentCat} isMobile />

              {/* Prev / Next Floating Arrows */}
              <button
                onClick={handlePrev}
                aria-label="Previous Category"
                className="absolute -left-3 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-white shadow-md border border-stone-200 flex items-center justify-center text-[#2D0B0C] active:scale-90 transition-transform z-10 cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>

              <button
                onClick={handleNext}
                aria-label="Next Category"
                className="absolute -right-3 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-white shadow-md border border-stone-200 flex items-center justify-center text-[#2D0B0C] active:scale-90 transition-transform z-10 cursor-pointer"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>

            {/* Dots Indicator */}
            <div className="flex items-center justify-center gap-1.5 mt-3">
              {categories.map((_, i) => (
                <button
                  key={i}
                  onClick={() => setCurrentIndex(i)}
                  aria-label={`Go to category ${i + 1}`}
                  className={`h-1.5 rounded-full transition-all duration-300 ${
                    i === currentIndex ? 'w-5 bg-[#8D1B1C]' : 'w-1.5 bg-[#C8922A]/40'
                  }`}
                />
              ))}
            </div>
          </div>
        )}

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
      className="group flex flex-col bg-white rounded-2xl overflow-hidden shadow-sm hover:shadow-lg transition-all duration-300 ease-out hover:-translate-y-1 h-full border border-stone-200/80"
    >
      {/* Category Image */}
      <div className="w-full aspect-square overflow-hidden relative bg-[#FAF6F0] p-4 flex items-center justify-center">
        <img 
          loading="lazy" 
          decoding="async"
          src={cat.image}
          alt={cat.name}
          className="w-full h-full object-contain transition-transform duration-500 ease-out group-hover:scale-105"
        />
        <div className="absolute inset-0 bg-black/0 group-hover:bg-black/5 transition-colors duration-300" />
      </div>
      
      {/* Category Title */}
      <div className="bg-white py-3.5 px-3 text-center flex items-center justify-center border-t border-stone-100">
        <span className="font-serif text-sm font-bold text-[#2D0B0C] group-hover:text-[#8D1B1C] transition-colors uppercase tracking-wider block truncate">
          {cat.name}
        </span>
      </div>
    </Link>
  );
}
