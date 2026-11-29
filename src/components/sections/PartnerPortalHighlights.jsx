import React from 'react';
import { Link } from 'react-router-dom';
import { Store, TrendingUp, Utensils, Package, Globe2, Building2, ArrowRight, ShieldCheck } from 'lucide-react';

const PARTNER_POINTS = [
  {
    icon: Store,
    title: 'Retailer & Kirana Supply',
    desc: 'Direct manufacturer supply for grocery stores, supermarkets & retail counters with high margin products.',
    badge: 'Store Counter'
  },
  {
    icon: TrendingUp,
    title: 'Distributor & Super Stockist',
    desc: 'Exclusive district & state-level FMCG distribution rights with dedicated marketing & brand support.',
    badge: 'FMCG Rights'
  },
  {
    icon: Utensils,
    title: 'HoReCa & Commercial Kitchens',
    desc: 'Bulk culinary grade Hathras hing for hotels, caterers, banquet kitchens, and cloud kitchens.',
    badge: 'Commercial'
  },
  {
    icon: Building2,
    title: 'Private & White Label',
    desc: 'Custom formulation, contract packaging, barcoding and FSSAI guidance to launch under your own brand.',
    badge: 'White Label'
  },
  {
    icon: Package,
    title: 'Institutional & Mandi Bulk',
    desc: 'Commercial 1kg to 10kg bags, pure raw hing paste and tears resin at direct factory rates.',
    badge: 'Bulk Kilos'
  },
  {
    icon: Globe2,
    title: 'Export & Diaspora Grocery',
    desc: 'Container shipments, international standard testing, phytosanitary certifications and export packaging.',
    badge: 'Worldwide'
  }
];

export default function PartnerPortalHighlights() {
  return (
    <section className="w-full bg-[#FAF6F0] py-14 sm:py-20 border-t border-b border-[#E8DDD0] relative overflow-hidden" id="partner-portal-highlights">
      {/* Subtle gold aesthetic background accents */}
      <div 
        className="absolute -top-24 -right-24 w-96 h-96 pointer-events-none opacity-20" 
        style={{ background: 'radial-gradient(circle, rgba(200, 146, 42, 0.25) 0%, transparent 70%)' }}
      />
      <div 
        className="absolute -bottom-24 -left-24 w-96 h-96 pointer-events-none opacity-20" 
        style={{ background: 'radial-gradient(circle, rgba(141, 27, 28, 0.2) 0%, transparent 70%)' }}
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-10 sm:mb-14">
          <div className="inline-flex items-center gap-1.5 bg-[#8D1B1C]/10 text-[#8D1B1C] px-3.5 py-1 rounded-full text-[11px] font-bold tracking-widest uppercase mb-3 border border-[#8D1B1C]/20">
            <ShieldCheck className="w-3.5 h-3.5 text-[#C8922A]" /> B2B & Trade Opportunities
          </div>
          <h2 className="font-serif text-2xl sm:text-4xl md:text-5xl font-extrabold text-[#2D0B0C] tracking-tight uppercase">
            Partner With Prabhukul
          </h2>
          <div className="w-16 h-[2px] bg-[#C8922A] mx-auto mt-3 mb-3" />
          <p className="text-xs sm:text-sm text-[#5C534E] max-w-xl mx-auto leading-relaxed">
            Join India’s most trusted Hathras Hing & Digestive network. We support retailers, distributors, restaurants, and own-brand businesses with factory-direct pricing.
          </p>
        </div>

        {/* 6 Partner Pillars:
            - Mobile (<md): Fast 2-row horizontal swipe carousel (Compact & zero vertical drag)
            - Tablet & Desktop: Clean 3-column grid */}
        <div className="flex md:grid md:grid-cols-2 lg:grid-cols-3 gap-3.5 sm:gap-6 overflow-x-auto md:overflow-visible pb-3 md:pb-0 snap-x snap-mandatory scroll-smooth no-scrollbar -mx-4 px-4 md:mx-0 md:px-0">
          {PARTNER_POINTS.map((item, idx) => {
            const Icon = item.icon;
            return (
              <div
                key={idx}
                className="w-[75vw] sm:w-[45vw] md:w-auto shrink-0 snap-start bg-white rounded-2xl p-4 sm:p-6 border border-[#E8DDD0] shadow-xs hover:border-[#C8922A] hover:shadow-md transition-all duration-200 group flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-2.5">
                    <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-[#FAF6F0] border border-[#E8DDD0] flex items-center justify-center text-[#8D1B1C] group-hover:bg-[#8D1B1C] group-hover:text-white transition-colors duration-200">
                      <Icon className="w-4 h-4 sm:w-5 sm:h-5" />
                    </div>
                    <span className="text-[9.5px] sm:text-[10px] font-bold uppercase tracking-wider text-[#8D1B1C] bg-[#8D1B1C]/8 px-2 py-0.5 sm:px-2.5 sm:py-1 rounded-full border border-[#8D1B1C]/15">
                      {item.badge}
                    </span>
                  </div>
                  <h3 className="font-serif text-sm sm:text-base lg:text-lg font-bold text-[#2D0B0C] group-hover:text-[#8D1B1C] transition-colors mb-1">
                    {item.title}
                  </h3>
                  <p className="text-[11.5px] sm:text-xs text-[#5C534E] leading-relaxed line-clamp-2 sm:line-clamp-none">
                    {item.desc}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
        <div className="md:hidden text-center pt-1.5 pb-2">
          <span className="text-[10px] text-[#C8922A] font-semibold tracking-wider uppercase">
            👉 Swipe to explore B2B opportunities
          </span>
        </div>

        {/* CTA Bar */}
        <div className="mt-10 sm:mt-12 bg-gradient-to-r from-[#3E0F12] to-[#5C161A] rounded-2xl p-6 sm:p-8 text-white flex flex-col sm:flex-row items-center justify-between gap-6 shadow-xl border border-[#E6B747]/40">
          <div className="text-center sm:text-left">
            <h3 className="font-serif text-lg sm:text-2xl font-bold text-white mb-1">
              Looking for Wholesale, Distribution or Contract Manufacturing?
            </h3>
            <p className="text-xs sm:text-sm text-amber-100/90 max-w-xl">
              Fill our simple 1-minute Partner Enquiry Form. Our business desk will contact you within 24 hours with custom catalogue & price quotes.
            </p>
          </div>
          <Link
            to="/connect"
            className="inline-flex items-center gap-2 bg-[#E6B747] hover:bg-[#d8a83d] text-[#3E0F12] font-bold text-xs sm:text-sm px-6 py-3.5 rounded-full uppercase tracking-wider transition-all duration-200 shadow-md hover:scale-105 shrink-0"
          >
            <span>Open Partner Portal</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

      </div>
    </section>
  );
}
