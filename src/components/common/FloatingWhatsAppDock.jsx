import React, { useState } from 'react';
import { MessageCircle, X } from 'lucide-react';
import { getWhatsAppNumber } from '../../services/whatsappService';

/**
 * Luxury Floating WhatsApp VIP Order Dock:
 * Positioned above mobile bottom bar so it never overlaps nav items.
 */
export default function FloatingWhatsAppDock() {
  const [minimized, setMinimized] = useState(false);
  const phone = getWhatsAppNumber();

  const defaultMessage = `Namaste Prabhukul! 🙏\nI was browsing your website and would like to know more about ordering authentic Hathras Hing & spices.`;
  const whatsappUrl = `https://wa.me/${phone}?text=${encodeURIComponent(defaultMessage)}`;

  return (
    <div className="fixed bottom-16 lg:bottom-6 right-3 sm:right-6 z-40 flex items-end select-none">
      {/* Mobile: compact round floating button; Desktop: expandable badge */}
      <div className="hidden sm:flex">
        {!minimized ? (
          <div className="relative flex items-center gap-2 bg-white/95 backdrop-blur-md border border-[#E6B747]/60 shadow-[0_8px_25px_rgba(45,11,12,0.18)] pl-3 pr-2 py-1.5 rounded-full transition-all duration-300 hover:shadow-[0_10px_30px_rgba(200,146,42,0.3)] hover:scale-[1.02]">
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2 cursor-pointer text-left"
            >
              <div className="relative w-8 h-8 rounded-full bg-emerald-600 flex items-center justify-center text-white shadow-md shrink-0">
                <span className="absolute inset-0 rounded-full bg-emerald-500 animate-ping opacity-30" />
                <MessageCircle className="w-4 h-4 relative z-10" />
              </div>

              <div className="flex flex-col pr-1">
                <div className="flex items-center gap-1">
                  <span className="text-[11px] font-bold text-[#2D0B0C] leading-none">Order on WhatsApp</span>
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                </div>
                <span className="text-[9px] text-gray-500 font-medium leading-tight mt-0.5">Quick delivery & UPI checkout</span>
              </div>
            </a>

            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setMinimized(true);
              }}
              aria-label="Close WhatsApp button"
              className="w-5 h-5 rounded-full hover:bg-gray-100 flex items-center justify-center text-gray-400 hover:text-gray-600 transition-colors ml-0.5 cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        ) : (
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Chat on WhatsApp"
            className="w-11 h-11 rounded-full bg-emerald-600 border-2 border-white shadow-[0_8px_25px_rgba(5,150,105,0.4)] flex items-center justify-center text-white hover:scale-110 active:scale-95 transition-all duration-200 cursor-pointer"
          >
            <MessageCircle className="w-5 h-5" />
          </a>
        )}
      </div>

      {/* Sleek Minimal Floating WhatsApp Icon on Mobile (<sm) */}
      <a
        href={whatsappUrl}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Chat on WhatsApp"
        className="sm:hidden w-10 h-10 rounded-full bg-emerald-600 border-2 border-white shadow-[0_4px_16px_rgba(5,150,105,0.45)] flex items-center justify-center text-white active:scale-90 transition-all cursor-pointer"
      >
        <MessageCircle className="w-5 h-5" />
      </a>
    </div>
  );
}
