import React, { useState, useEffect } from 'react';
import { Heart, ShoppingBag, X, ArrowRight, Bell, Sparkles } from 'lucide-react';
import { getWishlist, toggleWishlist, checkWishlistNotificationStatus, markWishlistNotified } from '../../services/wishlistService';
import { addToCart } from '../../services/cart';
import { useNavigate } from 'react-router-dom';

export default function WishlistModal({ isOpen, onClose }) {
  const [items, setItems] = useState([]);
  const [reminder, setReminder] = useState(null);
  const navigate = useNavigate();

  const refreshList = () => {
    const list = getWishlist();
    setItems(list);
    const notif = checkWishlistNotificationStatus();
    setReminder(notif);
  };

  useEffect(() => {
    refreshList();
    window.addEventListener('pk_wishlist_updated', refreshList);
    return () => window.removeEventListener('pk_wishlist_updated', refreshList);
  }, [isOpen]);

  if (!isOpen) return null;

  const handleMoveToBag = (product) => {
    addToCart(product, 1);
    navigate('/checkout');
    onClose();
  };

  const handleRemove = async (product) => {
    await toggleWishlist(product);
    refreshList();
  };

  const handleDismissReminder = () => {
    markWishlistNotified();
    setReminder(null);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-fade-in">
      <div 
        className="relative w-full max-w-lg bg-white rounded-3xl shadow-2xl border border-stone-200 overflow-hidden flex flex-col max-h-[85vh]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="p-6 bg-gradient-to-r from-[#3E0F12] to-[#8D1B1C] text-white flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-white/10 flex items-center justify-center border border-white/20">
              <Heart className="w-5 h-5 text-rose-300 fill-rose-300" />
            </div>
            <div>
              <h3 className="font-serif text-xl font-bold !text-white leading-tight">My Wishlist</h3>
              <p className="text-xs text-amber-200/80 font-medium">{items.length} items saved</p>
            </div>
          </div>
          <button 
            onClick={onClose}
            className="w-9 h-9 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-white transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* 2-Day Reminder Banner Notification */}
        {reminder && (
          <div className="bg-amber-50 border-b border-amber-200/80 p-3.5 px-6 flex items-start justify-between gap-3">
            <div className="flex items-start gap-2.5">
              <Bell className="w-4 h-4 text-amber-700 mt-0.5 shrink-0 animate-bounce" />
              <div>
                <p className="text-xs font-bold text-[#2D0B0C]">Wishlist 2-Day Reminder Alert</p>
                <p className="text-[11px] text-stone-600 mt-0.5">
                  You have <span className="font-bold text-[#8D1B1C]">{reminder.count} saved item(s)</span> waiting in your wishlist! Ready to experience authentic Hathras Hing?
                </p>
              </div>
            </div>
            <button 
              onClick={handleDismissReminder}
              className="text-[10px] font-bold text-stone-400 hover:text-stone-700 uppercase tracking-wider shrink-0"
            >
              Dismiss
            </button>
          </div>
        )}

        {/* Wishlist Items List */}
        <div className="p-6 overflow-y-auto flex-1 divide-y divide-stone-100">
          {items.length === 0 ? (
            <div className="text-center py-12">
              <div className="w-16 h-16 rounded-full bg-rose-50 text-[#8D1B1C] flex items-center justify-center mx-auto mb-4 border border-rose-100">
                <Heart className="w-8 h-8 text-rose-300" />
              </div>
              <h4 className="font-serif text-lg font-bold text-[#2D0B0C] mb-1">Your wishlist is empty</h4>
              <p className="text-xs text-stone-500 max-w-xs mx-auto mb-6">
                Explore our pure Hathras hing and artisanal digestives to save your favorites.
              </p>
              <button
                onClick={() => { onClose(); navigate('/shop'); }}
                className="px-6 py-2.5 bg-[#8D1B1C] text-white rounded-xl text-xs font-bold uppercase tracking-wider shadow-sm hover:bg-[#721516] transition-all cursor-pointer"
              >
                Browse Shop
              </button>
            </div>
          ) : (
            items.map((prod) => (
              <div key={prod.id} className="py-4 first:pt-0 last:pb-0 flex items-center justify-between gap-4">
                <div 
                  onClick={() => { onClose(); navigate(`/product/${prod.id}`); }}
                  className="flex items-center gap-3 flex-1 min-w-0 cursor-pointer group"
                >
                  <div className="w-14 h-14 rounded-xl bg-stone-50 border border-stone-200/80 p-1 flex items-center justify-center shrink-0 overflow-hidden">
                    <img 
                      src={prod.image} 
                      alt={prod.title} 
                      className="max-h-full max-w-full object-contain group-hover:scale-105 transition-transform" 
                      onError={(e) => { e.target.src = '/images/gallery/logo.png'; }}
                    />
                  </div>
                  <div className="min-w-0">
                    <h5 className="text-xs font-bold text-[#2D0B0C] truncate group-hover:text-[#8D1B1C] transition-colors">
                      {prod.title}
                    </h5>
                    <p className="text-xs font-bold text-[#8D1B1C] mt-0.5">₹{prod.price}.00</p>
                    <span className="text-[10px] text-stone-400">Added to your wishlist</span>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    onClick={() => handleMoveToBag(prod)}
                    className="px-3.5 py-2 bg-[#8D1B1C] hover:bg-[#721516] text-white text-xs font-bold uppercase tracking-wider rounded-lg shadow-xs flex items-center gap-1.5 transition-all cursor-pointer"
                  >
                    <ShoppingBag className="w-3.5 h-3.5" />
                    <span>Buy</span>
                  </button>
                  <button
                    onClick={() => handleRemove(prod)}
                    className="p-2 text-stone-400 hover:text-rose-600 transition-colors cursor-pointer"
                    title="Remove item"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Footer */}
        {items.length > 0 && (
          <div className="p-4 bg-stone-50/80 border-t border-stone-100 flex items-center justify-between">
            <span className="text-[11px] text-stone-500 font-medium">
              Saved items sync with your customer account
            </span>
            <button
              onClick={() => { onClose(); navigate('/shop'); }}
              className="text-xs font-bold text-[#8D1B1C] hover:underline flex items-center gap-1 cursor-pointer"
            >
              Continue Shopping <ArrowRight className="w-3 h-3" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
