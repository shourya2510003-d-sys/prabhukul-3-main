import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Store, ArrowRight, X, Sparkles, Handshake } from 'lucide-react';

export default function StallConnectWidget() {
  const navigate = useNavigate();
  const location = useLocation();
  const [showPopup, setShowPopup] = useState(false);

  useEffect(() => {
    // Only show popup on homepage
    if (location.pathname !== '/') return;

    // Check if user already dismissed it in this session
    const dismissed = sessionStorage.getItem('pk_connect_modal_seen');
    if (!dismissed) {
      const timer = setTimeout(() => {
        setShowPopup(true);
      }, 900);
      return () => clearTimeout(timer);
    }
  }, [location.pathname]);

  const handleOpenConnect = () => {
    setShowPopup(false);
    sessionStorage.setItem('pk_connect_modal_seen', 'true');
    navigate('/connect');
  };

  const handleDismiss = () => {
    setShowPopup(false);
    sessionStorage.setItem('pk_connect_modal_seen', 'true');
  };

  // Don't show floating button on the /connect page itself or in admin
  if (location.pathname.startsWith('/connect') || location.pathname.startsWith('/admin')) {
    return null;
  }

  return (
    <>
      {/* 1. Persistent Floating Button (Bottom Right) */}
      <button
        onClick={handleOpenConnect}
        className="fixed bottom-6 right-6 z-40 bg-[#8D1B1C] hover:bg-[#6e1415] text-[#FAF6F0] pl-4 pr-5 py-3 rounded-full shadow-[0_6px_25px_rgba(141,27,28,0.45)] border-2 border-[#E6B747] flex items-center gap-3 transition-all duration-300 hover:scale-105 active:scale-95 group"
        aria-label="Partner & Stall Enquiries"
      >
        <span className="relative flex h-3 w-3">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#E6B747] opacity-75"></span>
          <span className="relative inline-flex rounded-full h-3 w-3 bg-[#E6B747]"></span>
        </span>
        <Handshake className="w-5 h-5 text-[#E6B747] group-hover:rotate-12 transition-transform" />
        <span className="font-serif font-bold text-xs sm:text-sm tracking-wider uppercase">
          Partner & Stall Enquiries
        </span>
      </button>

      {/* 2. Welcome Stall / QR Scan Modal (First Visit) */}
      {showPopup && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-300">
          <div className="relative w-full max-w-lg bg-[#FAF6F0] rounded-3xl shadow-2xl border-2 border-[#D4A64A]/50 overflow-hidden transform animate-in zoom-in-95 duration-300">
            {/* Header Badge */}
            <div className="bg-[#8D1B1C] text-white px-6 py-5 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <span className="w-8 h-8 rounded-full bg-[#FAF6F0]/15 flex items-center justify-center text-lg">
                  🤝
                </span>
                <div>
                  <h3 className="font-serif text-lg font-bold tracking-wide text-white">
                    WELCOME TO PRABHUKUL®
                  </h3>
                  <p className="text-[11px] text-[#E6B747] tracking-widest uppercase font-semibold">
                    Stall & Business Partner Portal
                  </p>
                </div>
              </div>
              <button
                onClick={handleDismiss}
                className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-white/80 hover:text-white transition-colors"
                aria-label="Close"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Body */}
            <div className="p-6 sm:p-8">
              <p className="text-xs uppercase tracking-widest text-[#C8922A] font-bold mb-1">
                Authentic Hathras Hing
              </p>
              <h4 className="font-serif text-2xl font-bold text-[#2D0B0C] mb-3">
                How Can We Help You Today?
              </h4>
              <p className="text-sm text-[#5C534E] leading-relaxed mb-6">
                Visiting our stall, exhibition, or looking to partner with Prabhukul? We have dedicated channels for:
              </p>

              {/* Highlights Chips */}
              <div className="grid grid-cols-2 gap-2 text-xs font-semibold text-[#2D0B0C] mb-6">
                <div className="bg-white/80 border border-[#E8DDD0] rounded-xl px-3 py-2 flex items-center gap-2">
                  <span>🤝</span> Home Partner (Reselling)
                </div>
                <div className="bg-white/80 border border-[#E8DDD0] rounded-xl px-3 py-2 flex items-center gap-2">
                  <span>🏪</span> Retailer Supply
                </div>
                <div className="bg-white/80 border border-[#E8DDD0] rounded-xl px-3 py-2 flex items-center gap-2">
                  <span>🍽️</span> HoReCa / Hotel Supply
                </div>
                <div className="bg-white/80 border border-[#E8DDD0] rounded-xl px-3 py-2 flex items-center gap-2">
                  <span>🚚</span> Distributor / Super Stockist
                </div>
                <div className="bg-white/80 border border-[#E8DDD0] rounded-xl px-3 py-2 flex items-center gap-2">
                  <span>📦</span> Wholesale / Bulk Supply
                </div>
                <div className="bg-white/80 border border-[#E8DDD0] rounded-xl px-3 py-2 flex items-center gap-2">
                  <span>🌍</span> Export & White Label
                </div>
              </div>

              {/* Action Buttons */}
              <div className="space-y-3">
                <button
                  onClick={handleOpenConnect}
                  className="w-full bg-[#8D1B1C] hover:bg-[#6e1415] text-white py-3.5 px-6 rounded-2xl font-bold text-sm tracking-wide shadow-lg shadow-[#8D1B1C]/25 flex items-center justify-center gap-2 transition-all group"
                >
                  <span>Open Partner Portal (10 Options)</span>
                  <ArrowRight className="w-4 h-4 text-[#E6B747] group-hover:translate-x-1 transition-transform" />
                </button>

                <button
                  onClick={handleDismiss}
                  className="w-full bg-transparent hover:bg-black/5 text-[#5C534E] py-2.5 px-4 rounded-xl text-xs font-semibold transition-colors"
                >
                  Continue Browsing Website & Online Store
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
