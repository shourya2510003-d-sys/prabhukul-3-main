import React, { useState } from 'react';
import { X, ShieldCheck, Award, Star, CheckCircle, Sparkles, MapPin, FileCheck, Check, ExternalLink } from 'lucide-react';
import { certifications } from '../../data/homeData';
import bgImg from '../../assets/images/WhatsApp Image 2026-07-14 at 03.25.12.jpeg';

export default function Certifications() {
  const [lightbox, setLightbox] = useState(null);

  const getIcon = (title) => {
    const t = title.toLowerCase();
    if (t.includes('gi tag')) return <Sparkles className="w-5 h-5 sm:w-6 sm:h-6 text-[#E6B747]" strokeWidth={1.75} />;
    if (t.includes('odop')) return <MapPin className="w-5 h-5 sm:w-6 sm:h-6 text-[#E6B747]" strokeWidth={1.75} />;
    if (t.includes('iso')) return <Award className="w-5 h-5 sm:w-6 sm:h-6 text-[#E6B747]" strokeWidth={1.75} />;
    if (t.includes('fssai')) return <ShieldCheck className="w-5 h-5 sm:w-6 sm:h-6 text-[#E6B747]" strokeWidth={1.75} />;
    if (t.includes('india')) return <Star className="w-5 h-5 sm:w-6 sm:h-6 text-[#E6B747]" strokeWidth={1.75} />;
    return <CheckCircle className="w-5 h-5 sm:w-6 sm:h-6 text-[#E6B747]" strokeWidth={1.75} />;
  };

  return (
    <section 
      className="w-full py-12 lg:py-20 relative overflow-hidden bg-[#FAF6F0]" 
      id="certifications" 
      style={{ 
        backgroundImage: `url(${bgImg})`, 
        backgroundSize: 'cover', 
        backgroundPosition: 'center' 
      }}
    >
      {/* Refined gradient overlay for readability and heritage feel */}
      <div className="absolute inset-0 bg-gradient-to-b from-[#FAF6F0]/95 via-[#FAF6F0]/85 to-[#FAF6F0]/95 pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        
        {/* Section Header */}
        <div className="text-center mb-8 sm:mb-12 relative">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#8D1B1C]/8 border border-[#D4A64A]/30 mb-2.5 shadow-xs">
            <Sparkles className="w-3 h-3 text-[#8D1B1C]" />
            <span className="text-[10px] sm:text-[11px] uppercase tracking-[0.2em] text-[#8D1B1C] font-extrabold">
              Authentic Credentials & Govt Accreditations
            </span>
          </div>

          <h2 className="font-serif text-2xl sm:text-4xl lg:text-5xl font-extrabold text-[#2D0B0C] tracking-tight">
            Hathras GI Tag & ODOP Certified
          </h2>

          <p className="text-xs sm:text-sm text-[#5C534E] max-w-2xl mx-auto mt-2.5 leading-relaxed font-sans px-2">
            Honoured with the coveted Geographical Indication (GI Tag) & recognized as Hathras's flagship brand under Uttar Pradesh Government's prestigious One District One Product (ODOP) mission.
          </p>

          <div className="mt-4 flex justify-center items-center gap-3">
            <div className="w-12 h-[1px] bg-gradient-to-r from-transparent via-[#D4A64A] to-[#D4A64A]" />
            <div className="w-2 h-2 rotate-45 bg-[#8D1B1C] border border-[#E6B747]" />
            <div className="w-12 h-[1px] bg-gradient-to-l from-transparent via-[#D4A64A] to-[#D4A64A]" />
          </div>
        </div>

        {/* Mobile Swipe Indicators */}
        <div className="flex md:hidden items-center justify-between px-1 mb-3">
          <span className="text-[10px] font-bold text-[#8D1B1C] uppercase tracking-wider flex items-center gap-1">
            <Sparkles className="w-3 h-3 text-[#D4A64A]" /> Swipe Official Accreditations
          </span>
          <span className="text-[10px] text-[#5C534E]/80 font-medium">4 Govt Verified</span>
        </div>

        {/* 4 Cards: Mobile Horizontal Swipe Carousel + Desktop 4-col Grid */}
        <div className="flex md:grid md:grid-cols-4 gap-4 sm:gap-6 overflow-x-auto md:overflow-x-visible pb-4 md:pb-0 snap-x snap-mandatory scrollbar-none max-w-6xl mx-auto -mx-4 px-4 md:mx-auto md:px-0">
          {certifications.map((cert) => (
            <div
              key={cert.id}
              onClick={() => setLightbox(cert)}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') setLightbox(cert); }}
              className="group shrink-0 w-[80vw] sm:w-[260px] md:w-auto snap-center relative flex flex-col justify-between p-5 sm:p-6 bg-white/95 backdrop-blur-md border border-[#E8DDD0] rounded-2xl transition-all duration-300 hover:-translate-y-1.5 hover:bg-white hover:border-[#D4A64A] hover:shadow-xl hover:shadow-[#8D1B1C]/10 text-center cursor-pointer overflow-hidden shadow-xs"
            >
              {/* Subtle top gold accent strip */}
              <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-transparent via-[#D4A64A] to-transparent opacity-60 group-hover:opacity-100 group-hover:via-[#8D1B1C] transition-all duration-300" />
              
              {/* Ambient radial glow */}
              <div className="absolute -top-10 -right-10 w-24 h-24 bg-[#E6B747]/10 rounded-full blur-xl pointer-events-none group-hover:scale-125 transition-transform duration-500" />

              {/* Card Upper Content */}
              <div className="flex flex-col items-center">
                
                {/* Badge Pill */}
                {cert.badge && (
                  <div className="mb-3">
                    <span className="inline-block text-[9.5px] font-bold uppercase tracking-wider px-3 py-0.5 rounded-full bg-[#FAF4EB] text-[#8D1B1C] border border-[#E2CEB1] group-hover:bg-[#8D1B1C] group-hover:text-[#FAF6F0] group-hover:border-[#8D1B1C] transition-all duration-300 shadow-2xs">
                      {cert.badge}
                    </span>
                  </div>
                )}

                {/* Non-overlapping Royal Seal Icon */}
                <div className="my-2 flex items-center justify-center">
                  <div className="relative p-1 rounded-full border border-dashed border-[#D4A64A]/70 group-hover:border-[#8D1B1C] transition-colors duration-300">
                    <div className="w-12 h-12 rounded-full bg-gradient-to-br from-[#8D1B1C] via-[#6B1415] to-[#3E0F12] shadow-md flex items-center justify-center text-[#E6B747] border border-[#E6B747]/40 group-hover:scale-105 transition-transform duration-300">
                      {getIcon(cert.title)}
                    </div>
                  </div>
                </div>

                {/* Title */}
                <h3 className="font-serif text-base sm:text-lg font-bold text-[#2D0B0C] group-hover:text-[#8D1B1C] transition-colors leading-snug mt-1.5">
                  {cert.title}
                </h3>

                {/* Golden Divider */}
                <div className="w-8 h-[1.5px] bg-[#D4A64A]/60 my-2 group-hover:w-12 group-hover:bg-[#8D1B1C] transition-all duration-300" />

                {/* Description */}
                <p className="text-[11.5px] text-[#5C534E] leading-relaxed font-sans line-clamp-3 sm:line-clamp-none min-h-[40px] flex items-center justify-center">
                  {cert.desc}
                </p>
              </div>

              {/* Card Footer / View Details + External Link Icon */}
              <div className="mt-4 pt-3 border-t border-[#F0E6D8] w-full flex items-center justify-between text-[11px] font-bold uppercase tracking-wider text-[#8D1B1C] group-hover:text-[#3E0F12] transition-colors">
                <span className="flex items-center gap-1.5">
                  <FileCheck className="w-3.5 h-3.5 text-[#D4A64A] group-hover:text-[#8D1B1C]" />
                  <span>View Details</span>
                </span>
                {cert.officialUrl && (
                  <span 
                    onClick={(e) => {
                      e.stopPropagation();
                      window.open(cert.officialUrl, '_blank', 'noopener,noreferrer');
                    }}
                    title={cert.verifyLabel || 'Verify Official Registry'}
                    className="p-1 rounded hover:bg-[#8D1B1C]/10 text-[#C8922A] hover:text-[#8D1B1C] transition-colors"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>

        {/* Heritage Trust Banner underneath */}
        <div className="mt-8 sm:mt-10 max-w-4xl mx-auto bg-gradient-to-r from-[#FAF4EB] via-white to-[#FAF4EB] border border-[#D4A64A]/40 rounded-xl p-4 sm:p-5 shadow-xs flex flex-col sm:flex-row items-center justify-between gap-4 text-center sm:text-left">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-[#8D1B1C]/10 border border-[#8D1B1C]/20 flex items-center justify-center shrink-0">
              <Sparkles className="w-5 h-5 text-[#8D1B1C]" />
            </div>
            <div>
              <p className="text-xs font-bold text-[#2D0B0C] uppercase tracking-wide">
                100% Hathras Origin Assurance
              </p>
              <p className="text-[11px] text-[#5C534E]">
                Directly from the capital of hing — verified purity, traditional compounding, zero adulteration.
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2 text-[11px] font-extrabold text-[#8D1B1C] whitespace-nowrap bg-white px-3 py-1.5 rounded-lg border border-[#D4A64A]/30">
            <Check className="w-4 h-4 text-emerald-600" strokeWidth={2.5} />
            <span>Govt Verified Quality</span>
          </div>
        </div>

        {/* Interactive Detail Modal / Lightbox with Direct Registry Verification Links */}
        {lightbox && (
          <div
            className="fixed inset-0 z-50 bg-[#2D0B0C]/80 backdrop-blur-sm flex items-center justify-center p-4 transition-all duration-300"
            onClick={() => setLightbox(null)}
          >
            <div
              className="max-w-md w-full bg-[#FAF6F0] p-6 sm:p-8 relative text-center border-2 border-[#D4A64A] shadow-2xl animate-in zoom-in-95 duration-200 rounded-2xl overflow-hidden"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Close button */}
              <button
                onClick={() => setLightbox(null)}
                className="absolute top-4 right-4 text-[#5C534E] hover:text-[#3E0F12] transition-colors bg-white/80 hover:bg-white p-2 rounded-full shadow-sm cursor-pointer border border-[#E8DDD0]"
                aria-label="Close"
              >
                <X className="w-4 h-4" />
              </button>

              {/* Crest */}
              <div className="w-14 h-14 mx-auto mb-3 bg-gradient-to-br from-[#8D1B1C] to-[#3E0F12] rounded-full flex items-center justify-center shadow-lg border-2 border-[#D4A64A]/50 text-[#E6B747]">
                {getIcon(lightbox.title)}
              </div>

              {lightbox.badge && (
                <span className="inline-block text-[9.5px] font-extrabold uppercase tracking-widest px-3 py-1 rounded-full bg-[#8D1B1C] text-[#FAF6F0] mb-2 shadow-xs">
                  {lightbox.badge}
                </span>
              )}

              <h3 className="font-serif text-2xl font-bold text-[#2D0B0C] mb-1.5">{lightbox.title}</h3>
              <p className="text-xs sm:text-sm text-[#443833] font-medium mb-2.5 px-2 leading-relaxed font-sans">{lightbox.desc}</p>
              
              {lightbox.subtext && (
                <p className="text-[11px] text-[#8D1B1C] font-semibold mb-4 px-2 bg-[#8D1B1C]/5 py-1.5 rounded-lg border border-[#8D1B1C]/15">
                  {lightbox.subtext}
                </p>
              )}

              <div className="w-full h-[1px] bg-gradient-to-r from-transparent via-[#D4A64A]/50 to-transparent mb-4" />

              {/* Highlights checklist */}
              <div className="bg-white p-3.5 rounded-xl border border-[#E8DDD0] text-left text-[11.5px] text-stone-700 space-y-2 shadow-xs mb-4">
                <div className="flex items-center gap-2">
                  <Check className="w-3.5 h-3.5 text-emerald-600 shrink-0" strokeWidth={3} />
                  <span><strong className="text-[#8D1B1C]">Authenticity:</strong> 100% Genuine Hathras Hing Craftsmanship</span>
                </div>
                <div className="flex items-center gap-2">
                  <Check className="w-3.5 h-3.5 text-emerald-600 shrink-0" strokeWidth={3} />
                  <span><strong className="text-[#8D1B1C]">Origin:</strong> Hathras (Uttar Pradesh) - India's Hing Capital</span>
                </div>
                {lightbox.authority && (
                  <div className="flex items-center gap-2">
                    <Check className="w-3.5 h-3.5 text-emerald-600 shrink-0" strokeWidth={3} />
                    <span><strong className="text-[#8D1B1C]">Authority:</strong> {lightbox.authority}</span>
                  </div>
                )}
                <div className="flex items-center gap-2">
                  <Check className="w-3.5 h-3.5 text-emerald-600 shrink-0" strokeWidth={3} />
                  <span><strong className="text-[#8D1B1C]">Status:</strong> Officially Registered & Verified</span>
                </div>
              </div>

              {/* Official External Link Action Button */}
              {lightbox.officialUrl && (
                <a
                  href={lightbox.officialUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full mb-2.5 py-2.5 px-4 bg-gradient-to-r from-[#8D1B1C] to-[#5C1113] hover:from-[#6c1415] hover:to-[#3e0f12] text-white text-xs font-bold rounded-xl transition-all shadow-md flex items-center justify-center gap-2"
                >
                  <span>{lightbox.verifyLabel || 'Verify Official Govt Portal'}</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              )}

              <div>
                <button
                  onClick={() => setLightbox(null)}
                  className="w-full py-2 px-4 bg-[#FAF4EB] hover:bg-[#F3E7D5] text-[#2D0B0C] text-xs font-bold rounded-xl border border-[#D4A64A]/30 transition-colors cursor-pointer"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
