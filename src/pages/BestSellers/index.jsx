import React, { useState, useEffect } from 'react';
import SEO from '../../components/common/SEO';
import { getProducts, getBestSellerIds } from '../../services/db';
import bgImg from '../../assets/images/WhatsApp Image 2026-07-14 at 03.25.12.jpeg';
import { Star, Heart, ShoppingCart } from 'lucide-react';
import { Link } from 'react-router-dom';
import PremiumProductCard from '../../components/common/PremiumProductCard';

export default function BestSellersPage() {
  const [items, setItems] = useState([]);

  useEffect(() => {
    const loadItems = () => {
      const products = getProducts();
      const ids = getBestSellerIds();
      const loaded = ids.map((id) => products.find((p) => p.id === Number(id))).filter(Boolean);
      setItems(loaded.filter(p => p.visible !== false));
    };

    loadItems();
    window.addEventListener('pk_data_updated', loadItems);
    return () => window.removeEventListener('pk_data_updated', loadItems);
  }, []);

  return (
    <>
      <SEO 
        title="Best Sellers – Most Loved Spices & Digestives" 
        description="Browse the most popular, high-rating, and best-selling organic hing and digestives at Prabhukul." 
      />
      <div 
        className="w-full min-h-screen py-12 px-4 sm:px-6 lg:px-8 bg-[#FAF6F0]"
        style={{ backgroundImage: `url(${bgImg})`, backgroundSize: 'cover', backgroundPosition: 'center' }}
      >
        <div className="max-w-7xl mx-auto space-y-10">
          
          {/* Header */}
          <div className="text-center space-y-4">
            <h1 
              className="font-serif text-4xl sm:text-5xl font-bold text-[#3E0F12] uppercase tracking-wide"
              style={{ fontFamily: "'Playfair Display', 'Cormorant Garamond', serif" }}
            >
              Best Selling Products
            </h1>
            <p className="font-sans text-[13px] text-[#5C534E] max-w-xl mx-auto leading-relaxed">
              These are the highest rated products loved by our customers. Experience Hathras heritage with every single purchase.
            </p>
            <div className="flex justify-center mt-2">
              <span className="text-[#D4A64A] text-lg">✦ ❖ ✦</span>
            </div>
          </div>

          {/* Product Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6 max-w-6xl mx-auto">
            {items.map((product) => (
              <PremiumProductCard key={product.id} product={product} />
            ))}
          </div>

        </div>
      </div>
    </>
  );
}
