import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { X, Plus, Minus, Trash2, ShoppingBag, ArrowRight, CheckCircle2, ShieldCheck, Zap, Sparkles, Gift, Lock, Flame } from 'lucide-react';
import { getCart, updateQuantity, removeFromCart, addToCart } from '../../services/cart';
import { evaluateOffers } from '../../services/offerApi';

export default function QuickCartDrawer({ isOpen, onClose }) {
  const { pathname } = useLocation();
  const [cart, setCart] = useState([]);
  const [offerEval, setOfferEval] = useState(null);

  useEffect(() => {
    if (isOpen) onClose();
  }, [pathname]);

  const refreshCart = () => {
    const currentCart = getCart();
    setCart(currentCart);
    if (currentCart.length > 0) {
      evaluateOffers({ items: currentCart })
        .then(res => setOfferEval(res))
        .catch(() => setOfferEval(null));
    } else {
      setOfferEval(null);
    }
  };

  useEffect(() => {
    refreshCart();
    window.addEventListener('cartUpdated', refreshCart);
    return () => window.removeEventListener('cartUpdated', refreshCart);
  }, []);

  useEffect(() => {
    if (isOpen) refreshCart();
  }, [isOpen]);

  const totalAmount = cart.reduce((sum, item) => sum + (Number(item.price) || 0) * (item.quantity || 1), 0);
  const totalOriginal = cart.reduce((sum, item) => {
    const orig = Number(item.originalPrice) || Number(item.price) || 0;
    return sum + orig * (item.quantity || 1);
  }, 0);
  const totalSavings = Math.max(0, totalOriginal - totalAmount);

  // Close on Escape key
  useEffect(() => {
    const handleKey = (e) => {
      if (e.key === 'Escape' && isOpen) onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  const handleAddDealProduct = (deal) => {
    const alreadyInCart = cart.some(i => i.id === deal.productId && i.isDealProduct);
    if (alreadyInCart) return;
    addToCart({
      id: deal.productId,
      productId: deal.productId,
      title: deal.name,
      price: Math.round(deal.promotionalPricePaise / 100),
      originalPrice: Math.round(deal.originalPricePaise / 100),
      image: deal.image,
      isDealProduct: true,
      dealTier: deal.tierNumber
    }, 1);
  };

  if (!isOpen) return null;

  const eligibleThresholdRupees = offerEval ? Math.round(offerEval.eligibleThresholdSubtotalPaise / 100) : totalAmount;
  const targetThresholdRupees = offerEval?.lockedTiers?.[0]?.minSubtotalPaise 
    ? Math.round(offerEval.lockedTiers[0].minSubtotalPaise / 100)
    : 999;
  const progressPercent = Math.min(100, Math.round((eligibleThresholdRupees / targetThresholdRupees) * 100));

  return (
    <div className="fixed inset-0 z-[9999] overflow-hidden">
      {/* Backdrop */}
      <div 
        className="fixed inset-0 bg-black/60 backdrop-blur-xs transition-opacity duration-300"
        onClick={onClose}
      />

      <div className="fixed inset-0 flex items-start justify-end p-2.5 pt-3 pb-20 sm:p-4 pointer-events-none">
        <div className="pointer-events-auto w-full sm:w-[400px] max-h-[calc(100vh-100px)] sm:max-h-[90vh] bg-white rounded-3xl shadow-[0_20px_60px_rgba(45,11,12,0.28)] flex flex-col border border-[#D4A64A]/40 overflow-hidden animate-in fade-in slide-in-from-top-4 sm:slide-in-from-right-6 duration-200">
          
          {/* Header */}
          <div className="p-3 sm:p-4 bg-gradient-to-r from-[#FAF6F0] to-[#F5ECE1] border-b border-[#E8DDD0] flex items-center justify-between shrink-0">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-full bg-[#8D1B1C] text-white flex items-center justify-center shadow-xs">
                <ShoppingBag className="w-4 h-4" />
              </div>
              <div>
                <h2 className="font-serif text-base sm:text-lg font-bold text-[#2D0B0C] leading-none">Your Cart</h2>
                <p className="text-[11px] text-[#5C534E] mt-0.5 font-medium">
                  {cart.length} {cart.length === 1 ? 'item' : 'items'} added
                </p>
              </div>
            </div>

            <button 
              onClick={onClose}
              className="p-1.5 rounded-full hover:bg-black/5 text-gray-500 hover:text-gray-900 transition-colors cursor-pointer"
              aria-label="Close cart"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Scrollable Middle Body (Progress + Deals + Next Tier + Cart Items) */}
          <div className="flex-1 overflow-y-auto overscroll-contain">
          {/* Blinkit-Inspired Multi-Tier Unlock Progress Bar */}
          <div className="bg-gradient-to-b from-[#FAF6F0] to-white p-2.5 sm:p-3.5 border-b border-[#E8DDD0] space-y-1.5 shrink-0">
            <div className="flex items-center justify-between text-xs">
              <span className="font-bold text-[#2D0B0C] flex items-center gap-1.5">
                <Flame className="w-4 h-4 text-orange-500 fill-orange-400" />
                {eligibleThresholdRupees >= 999 
                  ? 'All 3 Tiers Unlocked! (Free Delivery + VIP Deals)' 
                  : eligibleThresholdRupees >= 599 
                  ? 'Tier 2 Unlocked! (Add items for Tier 3)' 
                  : eligibleThresholdRupees >= 399 
                  ? 'Tier 1 Unlocked! (Free Delivery pan-India)' 
                  : `Add ₹${399 - eligibleThresholdRupees} more for Free Delivery & ₹1 Deals`}
              </span>
              <span className="text-[10.5px] font-extrabold text-[#8D1B1C] bg-amber-100 px-2.5 py-0.5 rounded-full whitespace-nowrap shrink-0">
                ₹{totalAmount} / ₹{targetThresholdRupees}
              </span>
            </div>

            {/* Visual Step Progress Bar */}
            <div className="relative w-full bg-gray-200 rounded-full h-2 overflow-hidden">
              <div 
                className="bg-gradient-to-r from-amber-500 via-orange-500 to-[#8D1B1C] h-2 rounded-full transition-all duration-500"
                style={{ width: `${progressPercent}%` }}
              />
            </div>

            <div className="flex justify-between items-center text-[10px] text-gray-500 font-semibold px-0.5 pt-0.5">
              <span className={eligibleThresholdRupees >= 399 ? 'text-[#8D1B1C] font-bold' : ''}>₹399 (Tier 1)</span>
              <span className={eligibleThresholdRupees >= 599 ? 'text-[#8D1B1C] font-bold' : ''}>₹599 (Tier 2)</span>
              <span className={eligibleThresholdRupees >= 999 ? 'text-[#8D1B1C] font-bold' : ''}>₹999 (VIP Gold)</span>
            </div>
          </div>

          {/* Blinkit-Style Unlocked Deals Shelf (Exclusive ₹1 & ₹9 Products) */}
          {offerEval?.unlockedDeals && offerEval.unlockedDeals.length > 0 && (
            <div className="p-3 bg-gradient-to-r from-emerald-50 via-teal-50/40 to-white border-b border-emerald-200 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-emerald-950 flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-emerald-600" />
                  Exclusive Deals Unlocked For You
                </span>
                <span className="text-[10px] font-bold text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded-full">
                  Special Price
                </span>
              </div>

              <div className="flex gap-2 overflow-x-auto pb-0.5 [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]">
                {offerEval.unlockedDeals.map((deal) => {
                  const isInCart = cart.some(i => i.id === deal.productId && i.isDealProduct);
                  return (
                    <div 
                      key={deal.id || deal.productId}
                      className="w-64 shrink-0 bg-white rounded-xl border border-emerald-300/80 p-2 shadow-2xs flex items-center gap-2.5"
                    >
                      <div className="w-11 h-11 bg-[#FAF6F0] rounded-lg p-1 flex items-center justify-center overflow-hidden shrink-0">
                        <img src={deal.image} alt={deal.name} className="w-full h-full object-contain" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="text-[11px] font-bold text-gray-900 truncate leading-tight">{deal.name}</p>
                        <div className="flex items-baseline gap-1.5 mt-0.5">
                          <span className="text-xs font-black text-[#8D1B1C]">₹{Math.round(deal.promotionalPricePaise / 100)}</span>
                          <span className="text-[10px] text-gray-400 line-through">₹{Math.round(deal.originalPricePaise / 100)}</span>
                        </div>
                      </div>
                      <button
                        type="button"
                        disabled={isInCart}
                        onClick={() => handleAddDealProduct(deal)}
                        className={`shrink-0 px-2.5 py-1.5 rounded-lg text-[10.5px] font-bold transition-all cursor-pointer ${
                          isInCart 
                            ? 'bg-emerald-100 text-emerald-800 cursor-default' 
                            : 'bg-[#FFD814] hover:bg-[#F7CA00] text-gray-900 active:scale-95 shadow-2xs'
                        }`}
                      >
                        {isInCart ? 'Added ✓' : '+ Add'}
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Locked Tiers Preview Shelf */}
          {offerEval?.lockedTiers && offerEval.lockedTiers.length > 0 && (
            <div className="p-3 bg-stone-50 border-b border-stone-200">
              <div className="flex items-center justify-between text-xs text-stone-700 font-semibold mb-2">
                <span className="flex items-center gap-1.5">
                  <Lock className="w-3.5 h-3.5 text-stone-500" />
                  {offerEval.lockedTiers[0].name}
                </span>
                <span className="text-[10.5px] text-[#8D1B1C] font-bold">
                  Add ₹{Math.round(offerEval.lockedTiers[0].neededAmountPaise / 100)} to unlock
                </span>
              </div>
              {offerEval.lockedTiers[0].previewDeals.length > 0 && (
                <div className="flex gap-2 opacity-75">
                  {offerEval.lockedTiers[0].previewDeals.slice(0, 2).map((pd) => (
                    <div key={pd.productId} className="flex-1 bg-white p-2 rounded-lg border border-stone-200 flex items-center gap-2">
                      <div className="w-8 h-8 rounded bg-stone-100 shrink-0 overflow-hidden">
                        <img src={pd.image} alt={pd.name} className="w-full h-full object-contain" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="text-[10px] font-bold text-stone-800 truncate">{pd.name}</p>
                        <p className="text-[10px] text-[#8D1B1C] font-extrabold">₹{Math.round(pd.promotionalPricePaise / 100)} Special</p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Cart items list */}
          <div className="p-3 sm:p-4 space-y-2.5 divide-y divide-gray-100">
            {cart.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-center py-12">
                <div className="w-16 h-16 rounded-full bg-[#FAF6F0] flex items-center justify-center mb-3 text-[#8D1B1C]">
                  <ShoppingBag className="w-8 h-8 stroke-1" />
                </div>
                <h3 className="font-serif text-base font-bold text-[#2D0B0C]">Your cart is empty</h3>
                <p className="text-xs text-gray-500 mt-1 max-w-[220px]">
                  Add your favorite Hathras hing and digestives to place quick orders.
                </p>
                <button
                  onClick={onClose}
                  className="mt-4 px-5 py-2 rounded-full bg-[#8D1B1C] text-white text-xs font-bold hover:bg-[#6e1415] transition-all cursor-pointer shadow-sm"
                >
                  Continue Shopping
                </button>
              </div>
            ) : (
              cart.map((item) => (
                <div key={item.id} className="pt-3.5 first:pt-0 flex gap-3 sm:gap-4 items-center">
                  <div className="w-16 h-16 sm:w-20 sm:h-20 bg-[#FAF6F0] rounded-xl border border-[#E8DDD0] p-1.5 shrink-0 flex items-center justify-center overflow-hidden">
                    <img
                      src={
                        (item.title?.includes('Premium Hing Goli (Pellets) 10 GM') || (item.isDealProduct && Number(item.id) === 1)) && item.image?.includes('prabhukul/product_images/1.png')
                          ? 'https://res.cloudinary.com/qdq7ult5/image/upload/v1793052401/prabhukul/product_images/11.png'
                          : (item.image || '/assets/images/logo.png')
                      }
                      alt={item.title}
                      className="w-full h-full object-contain"
                      onError={(e) => {
                        if (e.target.src !== window.location.origin + '/assets/images/logo.png') {
                          e.target.src = '/assets/images/logo.png';
                        }
                      }}
                    />
                  </div>

                  <div className="flex-1 min-w-0">
                    <h4 className="font-serif text-xs sm:text-sm font-bold text-[#2D0B0C] truncate">
                      {item.title}
                    </h4>
                    <div className="flex items-baseline gap-2 mt-0.5">
                      <span className="font-bold text-sm text-[#163728]">
                        ₹{item.price}
                      </span>
                      {Boolean(item.originalPrice && Number(item.originalPrice) > Number(item.price)) && (
                        <span className="text-[10px] text-gray-400 line-through">
                          ₹{item.originalPrice}
                        </span>
                      )}
                    </div>

                    {/* Quantity controls */}
                    <div className="flex items-center gap-3 mt-2">
                      <div className="flex items-center border border-[#E8DDD0] rounded-lg bg-white overflow-hidden shadow-2xs">
                        <button
                          type="button"
                          onClick={() => updateQuantity(item.id, Math.max(1, (item.quantity || 1) - 1))}
                          className="w-7 h-7 flex items-center justify-center text-gray-600 hover:bg-[#FAF6F0] active:bg-[#F5ECE1] cursor-pointer"
                          aria-label="Decrease quantity"
                        >
                          <Minus className="w-3 h-3" />
                        </button>
                        <span className="w-8 text-center text-xs font-bold text-[#2D0B0C]">
                          {item.quantity || 1}
                        </span>
                        <button
                          type="button"
                          disabled={Boolean(item.isDealProduct)}
                          onClick={() => {
                            if (!item.isDealProduct) {
                              updateQuantity(item.id, (item.quantity || 1) + 1);
                            }
                          }}
                          className={`w-7 h-7 flex items-center justify-center ${
                            item.isDealProduct
                              ? 'text-gray-300 bg-gray-50 cursor-not-allowed'
                              : 'text-gray-600 hover:bg-[#FAF6F0] active:bg-[#F5ECE1] cursor-pointer'
                          }`}
                          aria-label="Increase quantity"
                          title={item.isDealProduct ? 'Max 1 per unlocked tier deal' : 'Increase quantity'}
                        >
                          <Plus className="w-3 h-3" />
                        </button>
                      </div>
                      {item.isDealProduct && (
                        <span className="text-[9.5px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-1.5 py-0.5 rounded">
                          Max 1 (Deal)
                        </span>
                      )}

                      <button
                        type="button"
                        onClick={() => removeFromCart(item.id)}
                        className="text-gray-400 hover:text-red-600 transition-colors p-1 cursor-pointer"
                        title="Remove"
                        aria-label="Remove item"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
          </div>

          {/* Footer with instant Checkout button & Continue shopping */}
          {cart.length > 0 && (
            <div className="p-2.5 pb-3 sm:p-3.5 sm:pb-4 bg-[#FAF6F0] border-t border-[#E8DDD0] space-y-1.5 shrink-0">
              {/* Applied Smart Offers Badges */}
              {offerEval?.appliedOffers && offerEval.appliedOffers.length > 0 && (
                <div className="space-y-1.5">
                  {offerEval.appliedOffers.map((o) => (
                    <div key={o.id} className="flex items-center justify-between text-xs font-semibold text-emerald-800 bg-emerald-50 px-3 py-1.5 rounded-lg border border-emerald-200">
                      <span className="flex items-center gap-1.5">
                        <Sparkles className="w-3.5 h-3.5 text-emerald-600" />
                        {o.name} ({o.code})
                      </span>
                      <span>-₹{Math.round(o.discountPaise / 100)}</span>
                    </div>
                  ))}
                </div>
              )}

              {/* Unlocked Free Gifts Preview */}
              {offerEval?.unlockedGifts && offerEval.unlockedGifts.length > 0 && (
                <div className="p-2.5 bg-amber-50 rounded-lg border border-amber-200 flex items-center gap-3">
                  <div className="w-9 h-9 rounded bg-white p-1 border border-amber-200 shrink-0">
                    <Gift className="w-full h-full text-[#D4A64A]" />
                  </div>
                  <div className="flex-1 min-w-0 text-xs">
                    <span className="font-bold text-[#8D1B1C] block">Free Gift Unlocked!</span>
                    <span className="text-gray-600 truncate block">{offerEval.unlockedGifts[0].title}</span>
                  </div>
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#8D1B1C] text-white">FREE</span>
                </div>
              )}

              {totalSavings > 0 && (
                <div className="flex items-center justify-between text-[11px] font-semibold text-[#8D1B1C] bg-[#8D1B1C]/8 px-2.5 py-1 rounded-md border border-[#8D1B1C]/15">
                  <span>Your Total Savings</span>
                  <span>Save ₹{totalSavings + (offerEval ? Math.round(offerEval.totalDiscountPaise / 100) : 0)}</span>
                </div>
              )}

              <div className="flex items-baseline justify-between">
                <span className="text-[11px] uppercase tracking-wider font-semibold text-gray-500">Subtotal</span>
                <span className="font-serif text-lg sm:text-xl font-extrabold text-[#2D0B0C]">
                  ₹{offerEval ? Math.round(offerEval.finalPayablePaise / 100) : totalAmount}
                </span>
              </div>

              {/* Instant Checkout Action */}
              <Link
                to="/checkout"
                onClick={onClose}
                className="w-full py-2.5 px-4 rounded-xl bg-gradient-to-r from-[#163728] via-[#0E291D] to-[#163728] hover:from-[#8D1B1C] hover:to-[#6E1415] text-white font-bold text-xs sm:text-sm tracking-wide flex items-center justify-center gap-2 shadow-md transition-all duration-300 active:scale-98"
              >
                <span>Proceed to Checkout</span>
                <ArrowRight className="w-4 h-4" />
              </Link>

              {/* Continue Shopping button */}
              <button
                type="button"
                onClick={onClose}
                className="w-full py-1 text-center text-[11px] font-bold text-[#8D1B1C] hover:underline cursor-pointer"
              >
                ← Continue Shopping / Add More Items
              </button>

              <div className="flex items-center justify-center gap-2 text-[10px] text-gray-500 pt-1">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                <span>100% Secure Checkout | Hathras Pure Heritage</span>
              </div>
            </div>
          )}

        </div>
      </div>
    </div>
  );
}
