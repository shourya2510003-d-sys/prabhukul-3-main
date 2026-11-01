import React, { useState } from 'react';
import { MessageCircle, X } from 'lucide-react';
import { getWhatsAppNumber } from '../../services/whatsappService';

/**
 * Luxury Floating WhatsApp VIP Order Dock:
 * Elegant, non-intrusive bottom-right floating pill that invites customers to order or chat directly.
 */
export default function FloatingWhatsAppDock() {
  const [minimized, setMinimized] = useState(false);
  const phone = getWhatsAppNumber();

  const defaultMessage = `Namaste Prabhukul! 🙏\nI was browsing your website and would like to know more about ordering authentic Hathras Hing & spices.`;
  const whatsappUrl = `https://wa.me/${phone}?text=${encodeURIComponent(defaultMessage)}`;

  return (
    <div className="fixed bottom-5 right-5 z-[990] flex items-end select-none">
      {!minimized ? (
        <div className="relative flex items-center gap-2.5 bg-white/95 backdrop-blur-md border border-[#E6B747]/60 shadow-[0_10px_30px_rgba(45,11,12,0.18)] pl-3.5 pr-2 py-2 rounded-full transition-all duration-300 hover:shadow-[0_12px_35px_rgba(200,146,42,0.3)] hover:scale-[1.02]">
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-2.5 cursor-pointer text-left"
          >
            {/* Green glowing pulse icon */}
            <div className="relative w-9 h-9 rounded-full bg-emerald-600 flex items-center justify-center text-white shadow-md shrink-0">
              <span className="absolute inset-0 rounded-full bg-emerald-500 animate-ping opacity-30" />
              <MessageCircle className="w-5 h-5 relative z-10" />
            </div>

            <div className="flex flex-col pr-1">
              <div className="flex items-center gap-1.5">
                <span className="text-[12px] font-bold text-[#2D0B0C] leading-none">Order on WhatsApp</span>
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
              </div>
              <span className="text-[10px] text-gray-500 font-medium leading-tight mt-0.5">Quick delivery & UPI checkout</span>
            </div>
          </a>

          {/* Minimize button */}
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setMinimized(true);
            }}
            aria-label="Close WhatsApp button"
            className="w-5 h-5 rounded-full hover:bg-gray-100 flex items-center justify-center text-gray-400 hover:text-gray-600 transition-colors ml-1"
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
          className="w-12 h-12 rounded-full bg-emerald-600 border-2 border-white shadow-[0_8px_25px_rgba(5,150,105,0.4)] flex items-center justify-center text-white hover:scale-110 active:scale-95 transition-all duration-200"
        >
          <MessageCircle className="w-6 h-6" />
        </a>
      )}
    </div>
  );
}
