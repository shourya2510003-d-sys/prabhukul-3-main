import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Star, Heart, ShoppingCart, Sparkles, Check } from 'lucide-react';
import { addToCart } from '../../services/cart';
import { toggleWishlist, isProductInWishlist } from '../../services/wishlistService';
import { bestSellerIds } from '../../data/homeData';
import { getProductUrl } from '../../utils/slugify';

export default function PremiumProductCard({ product, onQuickAdd }) {
  const [added, setAdded] = useState(false);
  const [isWishlisted, setIsWishlisted] = useState(false);
  const stars = Math.round(product.rating || 5);
  const baseTitle = product.title.replace(/\s*\d+\s*[gG]m?.*/i, '').trim();
  const weight = product.title.match(/\d+\s*[gG]m?/)?.[0] ?? 'Standard Pack';
  const isBestSeller = Boolean(
    product.isBestseller || 
    product.isBestSeller || 
    product.badge === 'bestseller' || 
    (Array.isArray(bestSellerIds) && bestSellerIds.includes(Number(product.id)))
  );

  useEffect(() => {
    setIsWishlisted(isProductInWishlist(product.id));

    const handleWishlistUpdate = (e) => {
      if (e.detail?.productId === product.id) {
        setIsWishlisted(e.detail.wishlisted);
      }
    };
    window.addEventListener('pk_wishlist_updated', handleWishlistUpdate);
    return () => window.removeEventListener('pk_wishlist_updated', handleWishlistUpdate);
  }, [product.id]);

  const handleToggleWishlist = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    const res = await toggleWishlist(product);
    setIsWishlisted(res.wishlisted);
  };

  const handleAddToCart = (e) => {
    e.preventDefault();
    e.stopPropagation();
    addToCart(product, 1);
    setAdded(true);
    if (onQuickAdd) onQuickAdd(product);
    setTimeout(() => setAdded(false), 1800);
  };

  return (
    <div 
      className="group relative flex flex-col justify-between bg-white rounded-2xl overflow-hidden border border-[#E8DDD0] hover:border-[#C8922A] shadow-[0_4px_20px_rgba(45,11,12,0.04)] hover:shadow-[0_12px_30px_rgba(200,146,42,0.16)] transition-all duration-300 ease-out hover:-translate-y-1.5"
    >
      {/* Top Heritage Ribbon / Best Seller / Sale Badge */}
      <div className="absolute top-3 left-3 z-20 flex flex-col gap-1.5">
        {isBestSeller && (
          <span className="inline-flex items-center gap-1 bg-gradient-to-r from-[#8D1B1C] to-[#5C1112] text-white text-[9px] font-bold tracking-widest uppercase px-2.5 py-1 rounded-full shadow-md border border-[#E6B747]/40">
            <Sparkles className="w-2.5 h-2.5 text-[#E6B747]" /> Best Seller
          </span>
        )}
        {Boolean(product.originalPrice && Number(product.originalPrice) > Number(product.price)) && (
          <span className="bg-[#FAF6F0] text-[#8D1B1C] text-[8px] font-bold tracking-wider uppercase px-2 py-0.5 rounded-full border border-[#8D1B1C]/20 shadow-xs">
            Save ₹{Number(product.originalPrice) - Number(product.price)}
          </span>
        )}
      </div>

      {/* Floating Wishlist Button */}
      <button
        type="button"
        onClick={handleToggleWishlist}
        aria-label={isWishlisted ? "Remove from wishlist" : "Add to wishlist"}
        className="absolute top-3 right-3 w-8 h-8 rounded-full bg-white/90 backdrop-blur-md border border-[#E8DDD0] flex items-center justify-center hover:border-[#8D1B1C] transition-all z-20 shadow-sm hover:scale-110 active:scale-95 cursor-pointer"
      >
        <Heart 
          className={`w-3.5 h-3.5 transition-colors ${
            isWishlisted ? 'text-[#8D1B1C] fill-[#8D1B1C]' : 'text-gray-400 hover:text-[#8D1B1C]'
          }`} 
        />
      </button>

      {/* Product Image Stage with Rich Golden Aroma Flare Glow */}
      <Link 
        to={getProductUrl(product)}
        className="relative block w-full pt-2 px-2 bg-gradient-to-b from-[#FAF6F0] to-white rounded-t-2xl overflow-hidden"
      >
        <div className="relative aspect-square w-full flex items-center justify-center p-1 sm:p-2">
          {/* Scent & Aroma Golden Flare Pulse Glow */}
          <div className="absolute w-40 h-40 bg-gradient-to-tr from-[#E6B747]/20 via-[#FCE49E]/30 to-transparent rounded-full blur-2xl opacity-60 group-hover:opacity-100 group-hover:scale-125 transition-all duration-700 ease-out pointer-events-none" />

          <img
            src={product.image || '/assets/images/logo.png'}
            alt={product.title}
            loading="lazy"
            decoding="async"
            onError={(e) => {
              if (e.target.src !== window.location.origin + '/assets/images/logo.png') {
                e.target.src = '/assets/images/logo.png';
              }
            }}
            className="relative z-10 w-full h-full max-h-[220px] sm:max-h-[240px] object-contain filter drop-shadow-[0_8px_18px_rgba(45,11,12,0.14)] group-hover:scale-108 group-hover:-translate-y-1.5 transition-all duration-500 ease-out"
          />
        </div>
      </Link>

      {/* Product Info Body */}
      <div className="p-4 sm:p-5 flex flex-col flex-1 justify-between text-left bg-white">
        <div>
          {/* Weight & Rating Pill */}
          <div className="flex items-center justify-between text-[11px] mb-2">
            <span className="font-semibold text-[#8D1B1C] bg-[#8D1B1C]/5 px-2.5 py-0.5 rounded-md border border-[#8D1B1C]/10">
              {weight}
            </span>
            <div className="flex items-center gap-1 bg-[#FAF6F0] px-2 py-0.5 rounded-md border border-[#E8DDD0]">
              <Star className="w-3 h-3 text-[#E6B747] fill-[#E6B747]" />
              <span className="font-bold text-[10px] text-[#2D0B0C]">{product.rating || '4.9'}</span>
              <span className="text-[9px] text-gray-400">(48)</span>
            </div>
          </div>

          {/* Title */}
          <Link to={getProductUrl(product)} className="block group-hover:text-[#8D1B1C] transition-colors">
            <h3 className="font-serif text-[15px] sm:text-[16px] font-bold text-[#2D0B0C] leading-snug line-clamp-2 min-h-[42px]">
              {baseTitle}
            </h3>
          </Link>

          {/* Description snippet */}
          <p className="font-sans text-[11px] text-gray-500 leading-relaxed line-clamp-2 mt-1">
            {product.description || "100% Hathras Pure Compound Hing for rich daily aroma & digestion."}
          </p>
        </div>

        {/* Pricing & Premium Action Bar */}
        <div className="pt-3.5 mt-3 border-t border-[#E8DDD0]/70 flex items-center justify-between gap-3">
          <div className="flex flex-col">
            <div className="flex items-baseline gap-1.5">
              <span className="font-serif text-lg sm:text-xl font-extrabold text-[#2D0B0C]">
                ₹{product.price}
              </span>
              {Boolean(product.originalPrice && Number(product.originalPrice) > Number(product.price)) && (
                <span className="text-[11px] text-gray-400 line-through">
                  ₹{product.originalPrice}
                </span>
              )}
            </div>
            <span className="text-[9px] text-emerald-700 font-bold uppercase tracking-wider">
              Earn {product.price} Gold Coins
            </span>
          </div>

          {/* Add to Cart Premium Button */}
          <button
            type="button"
            onClick={handleAddToCart}
            className={`px-3.5 sm:px-4 py-2.5 rounded-xl text-xs font-bold tracking-wider uppercase flex items-center gap-1.5 transition-all duration-200 shadow-md active:scale-95 shrink-0 ${
              added 
                ? 'bg-emerald-700 text-white shadow-emerald-700/20' 
                : 'bg-gradient-to-r from-[#163728] to-[#0D251B] text-white hover:from-[#8D1B1C] hover:to-[#6E1415] hover:shadow-[#8D1B1C]/25'
            }`}
          >
            {added ? (
              <>
                <Check className="w-3.5 h-3.5" /> Added
              </>
            ) : (
              <>
                <ShoppingCart className="w-3.5 h-3.5 text-[#E6B747]" /> Add
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
