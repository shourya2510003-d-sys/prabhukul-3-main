import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { X, Plus, Minus, Trash2, ShoppingBag, ArrowRight, CheckCircle2, ShieldCheck, Zap, Sparkles, Gift } from 'lucide-react';
import { getCart, updateQuantity, removeFromCart } from '../../services/cart';
import { evaluateOffers } from '../../services/offerApi';

export default function QuickCartDrawer({ isOpen, onClose }) {
  const [cart, setCart] = useState([]);
  const [offerEval, setOfferEval] = useState(null);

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

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[9999] overflow-hidden">
      {/* Backdrop */}
      <div 
        className="fixed inset-0 bg-black/60 backdrop-blur-xs transition-opacity duration-300"
        onClick={onClose}
      />

      <div className="fixed inset-y-0 right-0 max-w-full flex pl-10">
        <div className="w-screen max-w-md bg-white shadow-2xl flex flex-col transform transition-transform duration-300 ease-in-out border-l border-[#E8DDD0]">
          
          {/* Header */}
          <div className="p-4 sm:p-5 bg-gradient-to-r from-[#FAF6F0] to-[#F5ECE1] border-b border-[#E8DDD0] flex items-center justify-between">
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

          {/* Delivery perk banner */}
          <div className="bg-[#163728] text-white px-4 py-2 text-xs flex items-center justify-between">
            <span className="flex items-center gap-1.5 font-medium">
              <Zap className="w-3.5 h-3.5 text-[#E6B747]" /> Free Delivery pan-India on orders above ₹399
            </span>
            <span className="text-[10px] text-[#E6B747] font-bold uppercase tracking-wider">Fast dispatch</span>
          </div>

          {/* Smart Offers Unlock Progress Banner */}
          {offerEval?.nextTier && (
            <div className="bg-gradient-to-r from-amber-50 to-orange-50 border-b border-amber-200 px-4 py-2.5 text-xs text-[#8D1B1C]">
              <div className="flex items-center justify-between font-semibold">
                <span className="flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-[#D4A64A]" />
                  Add ₹{Math.round(offerEval.nextTier.neededAmountPaise / 100)} more to unlock {offerEval.nextTier.rewardDescription}!
                </span>
              </div>
              <div className="w-full bg-amber-200/60 rounded-full h-1.5 mt-2 overflow-hidden">
                <div 
                  className="bg-[#8D1B1C] h-1.5 rounded-full transition-all duration-500"
                  style={{
                    width: `${Math.min(100, Math.max(10, (totalAmount / (totalAmount + (offerEval.nextTier.neededAmountPaise / 100))) * 100))}%`
                  }}
                />
              </div>
            </div>
          )}

          {/* Cart items list */}
          <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-3.5 divide-y divide-gray-100">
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
                      src={item.image}
                      alt={item.title}
                      className="w-full h-full object-contain"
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
                          onClick={() => updateQuantity(item.id, (item.quantity || 1) + 1)}
                          className="w-7 h-7 flex items-center justify-center text-gray-600 hover:bg-[#FAF6F0] active:bg-[#F5ECE1] cursor-pointer"
                          aria-label="Increase quantity"
                        >
                          <Plus className="w-3 h-3" />
                        </button>
                      </div>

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

          {/* Footer with instant Checkout button & Continue shopping */}
          {cart.length > 0 && (
            <div className="p-4 sm:p-5 bg-[#FAF6F0] border-t border-[#E8DDD0] space-y-3">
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
                <div className="flex items-center justify-between text-xs font-semibold text-[#8D1B1C] bg-[#8D1B1C]/8 px-3 py-1.5 rounded-lg border border-[#8D1B1C]/15">
                  <span>Your Total Savings</span>
                  <span>Save ₹{totalSavings + (offerEval ? Math.round(offerEval.totalDiscountPaise / 100) : 0)}</span>
                </div>
              )}

              <div className="flex items-baseline justify-between">
                <span className="text-xs uppercase tracking-wider font-semibold text-gray-500">Subtotal</span>
                <span className="font-serif text-xl sm:text-2xl font-extrabold text-[#2D0B0C]">
                  ₹{offerEval ? Math.round(offerEval.finalPayablePaise / 100) : totalAmount}
                </span>
              </div>

              {/* Instant Checkout Action */}
              <Link
                to="/checkout"
                onClick={onClose}
                className="w-full py-3.5 px-4 rounded-xl bg-gradient-to-r from-[#163728] via-[#0E291D] to-[#163728] hover:from-[#8D1B1C] hover:to-[#6E1415] text-white font-bold text-sm tracking-wide flex items-center justify-center gap-2 shadow-lg transition-all duration-300 active:scale-98"
              >
                <span>Proceed to Checkout</span>
                <ArrowRight className="w-4 h-4" />
              </Link>

              {/* Continue Shopping button */}
              <button
                type="button"
                onClick={onClose}
                className="w-full py-2 text-center text-xs font-bold text-[#8D1B1C] hover:underline cursor-pointer"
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
