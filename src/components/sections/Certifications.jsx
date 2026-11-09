import React, { useState } from 'react';
import { X, ShieldCheck, Award, Star, CheckCircle, Sparkles, MapPin, ExternalLink, FileCheck, Check } from 'lucide-react';
import { certifications } from '../../data/homeData';
import bgImg from '../../assets/images/WhatsApp Image 2026-07-14 at 03.25.12.jpeg';

export default function Certifications() {
  const [lightbox, setLightbox] = useState(null);

  const getIcon = (title) => {
    const t = title.toLowerCase();
    if (t.includes('gi tag')) return <Sparkles className="w-7 h-7 text-[#E6B747]" strokeWidth={1.75} />;
    if (t.includes('odop')) return <MapPin className="w-7 h-7 text-[#E6B747]" strokeWidth={1.75} />;
    if (t.includes('iso')) return <Award className="w-7 h-7 text-[#E6B747]" strokeWidth={1.75} />;
    if (t.includes('fssai')) return <ShieldCheck className="w-7 h-7 text-[#E6B747]" strokeWidth={1.75} />;
    if (t.includes('india')) return <Star className="w-7 h-7 text-[#E6B747]" strokeWidth={1.75} />;
    return <CheckCircle className="w-7 h-7 text-[#E6B747]" strokeWidth={1.75} />;
  };

  return (
    <section 
      className="w-full py-20 lg:py-24 relative overflow-hidden bg-[#FAF6F0]" 
      id="certifications" 
      style={{ 
        backgroundImage: `url(${bgImg})`, 
        backgroundSize: 'cover', 
        backgroundPosition: 'center', 
        backgroundAttachment: 'fixed' 
      }}
    >
      {/* Refined gradient overlay for readability and heritage feel */}
      <div className="absolute inset-0 bg-gradient-to-b from-[#FAF6F0]/95 via-[#FAF6F0]/85 to-[#FAF6F0]/95 pointer-events-none" />
      
      {/* Decorative Royal Corner Frames */}
      <div className="absolute top-6 left-6 w-24 h-24 border-l-2 border-t-2 border-[#D4A64A]/40 pointer-events-none hidden sm:block">
        <div className="absolute top-1 left-1 w-2 h-2 bg-[#8D1B1C]/50 rounded-full" />
      </div>
      <div className="absolute top-6 right-6 w-24 h-24 border-r-2 border-t-2 border-[#D4A64A]/40 pointer-events-none hidden sm:block">
        <div className="absolute top-1 right-1 w-2 h-2 bg-[#8D1B1C]/50 rounded-full" />
      </div>
      <div className="absolute bottom-6 left-6 w-24 h-24 border-l-2 border-b-2 border-[#D4A64A]/40 pointer-events-none hidden sm:block">
        <div className="absolute bottom-1 left-1 w-2 h-2 bg-[#8D1B1C]/50 rounded-full" />
      </div>
      <div className="absolute bottom-6 right-6 w-24 h-24 border-r-2 border-b-2 border-[#D4A64A]/40 pointer-events-none hidden sm:block">
        <div className="absolute bottom-1 right-1 w-2 h-2 bg-[#8D1B1C]/50 rounded-full" />
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        
        {/* Section Header */}
        <div className="text-center mb-16 relative">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#8D1B1C]/8 border border-[#D4A64A]/30 mb-3 shadow-xs">
            <Sparkles className="w-3.5 h-3.5 text-[#8D1B1C]" />
            <span className="text-[10px] sm:text-[11px] uppercase tracking-[0.22em] text-[#8D1B1C] font-extrabold">
              Authentic Credentials & Govt Accreditations
            </span>
          </div>

          <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-extrabold text-[#2D0B0C] tracking-tight">
            Hathras GI Tag & ODOP Certified
          </h2>

          <p className="text-xs sm:text-sm text-[#5C534E] max-w-2xl mx-auto mt-3.5 leading-relaxed font-sans">
            Honoured with the coveted Geographical Indication (GI Tag) & recognized as Hathras's flagship brand under Uttar Pradesh Government's prestigious One District One Product (ODOP) mission.
          </p>

          <div className="mt-5 flex justify-center items-center gap-3">
            <div className="w-16 h-[1px] bg-gradient-to-r from-transparent via-[#D4A64A] to-[#D4A64A]" />
            <div className="w-2.5 h-2.5 rotate-45 bg-[#8D1B1C] border border-[#E6B747]" />
            <div className="w-16 h-[1px] bg-gradient-to-l from-transparent via-[#D4A64A] to-[#D4A64A]" />
          </div>
        </div>

        {/* 4 Cards Grid - Premium Card Structure */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-7 max-w-6xl mx-auto">
          {certifications.map((cert) => (
            <div
              key={cert.id}
              onClick={() => setLightbox(cert)}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') setLightbox(cert); }}
              className="group relative flex flex-col justify-between p-7 sm:p-8 bg-white/90 backdrop-blur-md border border-[#E8DDD0] rounded-2xl transition-all duration-300 hover:-translate-y-2 hover:bg-white hover:border-[#D4A64A] hover:shadow-xl hover:shadow-[#8D1B1C]/10 text-center cursor-pointer overflow-hidden"
            >
              {/* Subtle gold top border strip */}
              <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-transparent via-[#D4A64A] to-transparent opacity-60 group-hover:opacity-100 group-hover:via-[#8D1B1C] transition-all duration-300" />
              
              {/* Background ambient radial highlight */}
              <div className="absolute -top-12 -right-12 w-28 h-28 bg-[#E6B747]/10 rounded-full blur-xl pointer-events-none group-hover:scale-125 transition-transform duration-500" />

              {/* Card Upper Section */}
              <div className="flex flex-col items-center">
                
                {/* Badge Pill */}
                {cert.badge && (
                  <span className="inline-block text-[9.5px] font-bold uppercase tracking-wider px-3 py-1 rounded-full bg-[#FAF4EB] text-[#8D1B1C] border border-[#E2CEB1] group-hover:bg-[#8D1B1C] group-hover:text-[#FAF6F0] group-hover:border-[#8D1B1C] transition-all duration-300 shadow-2xs">
                    {cert.badge}
                  </span>
                )}

                {/* Royal Crest / Medal Icon */}
                <div className="relative mt-5 mb-5">
                  {/* Subtle outer decorative ring */}
                  <div className="w-18 h-18 rounded-full border border-dashed border-[#D4A64A]/60 flex items-center justify-center transition-all duration-500 group-hover:rotate-45 group-hover:border-[#8D1B1C]/60" />
                  
                  {/* Deep Maroon & Gold Seal */}
                  <div className="absolute inset-0 m-auto w-14 h-14 rounded-full bg-gradient-to-br from-[#8D1B1C] via-[#6B1415] to-[#3E0F12] shadow-md flex items-center justify-center text-[#E6B747] border border-[#E6B747]/40 group-hover:scale-105 transition-transform duration-300">
                    {getIcon(cert.title)}
                  </div>
                </div>

                {/* Title */}
                <h3 className="font-serif text-lg font-bold text-[#2D0B0C] group-hover:text-[#8D1B1C] transition-colors leading-snug">
                  {cert.title}
                </h3>

                {/* Golden separator */}
                <div className="w-8 h-[1.5px] bg-[#D4A64A]/60 my-2.5 group-hover:w-14 group-hover:bg-[#8D1B1C] transition-all duration-300" />

                {/* Description */}
                <p className="text-[12px] text-[#5C534E] leading-relaxed font-sans min-h-[48px] flex items-center justify-center">
                  {cert.desc}
                </p>
              </div>

              {/* Card Footer / View Action */}
              <div className="mt-6 pt-3.5 border-t border-[#F0E6D8] w-full flex items-center justify-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#8D1B1C] group-hover:text-[#3E0F12] transition-colors">
                <FileCheck className="w-3.5 h-3.5 text-[#D4A64A] group-hover:text-[#8D1B1C]" />
                <span className="border-b border-transparent group-hover:border-[#8D1B1C] pb-0.5">
                  View Details
                </span>
              </div>
            </div>
          ))}
        </div>

        {/* Heritage Trust Banner underneath */}
        <div className="mt-12 max-w-4xl mx-auto bg-gradient-to-r from-[#FAF4EB] via-white to-[#FAF4EB] border border-[#D4A64A]/40 rounded-xl p-4 sm:p-5 shadow-xs flex flex-col sm:flex-row items-center justify-between gap-4 text-center sm:text-left">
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

        {/* Interactive Detail Modal / Lightbox */}
        {lightbox && (
          <div
            className="fixed inset-0 z-50 bg-[#2D0B0C]/80 backdrop-blur-sm flex items-center justify-center p-4 transition-all duration-300"
            onClick={() => setLightbox(null)}
          >
            <div
              className="max-w-md w-full bg-[#FAF6F0] p-8 sm:p-9 relative text-center border-2 border-[#D4A64A] shadow-2xl animate-in zoom-in-95 duration-200 rounded-2xl overflow-hidden"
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
              <div className="w-16 h-16 mx-auto mb-4 bg-gradient-to-br from-[#8D1B1C] to-[#3E0F12] rounded-full flex items-center justify-center shadow-lg border-2 border-[#D4A64A]/50 text-[#E6B747]">
                {getIcon(lightbox.title)}
              </div>

              {lightbox.badge && (
                <span className="inline-block text-[9.5px] font-extrabold uppercase tracking-widest px-3 py-1 rounded-full bg-[#8D1B1C] text-[#FAF6F0] mb-2.5 shadow-xs">
                  {lightbox.badge}
                </span>
              )}

              <h3 className="font-serif text-2xl font-bold text-[#2D0B0C] mb-2">{lightbox.title}</h3>
              <p className="text-xs sm:text-sm text-[#443833] font-medium mb-3 px-2 leading-relaxed font-sans">{lightbox.desc}</p>
              
              {lightbox.subtext && (
                <p className="text-[11px] text-[#8D1B1C] font-semibold mb-5 px-2 bg-[#8D1B1C]/5 py-1.5 rounded-lg border border-[#8D1B1C]/15">
                  {lightbox.subtext}
                </p>
              )}

              <div className="w-full h-[1px] bg-gradient-to-r from-transparent via-[#D4A64A]/50 to-transparent mb-5" />

              {/* Highlights checklist */}
              <div className="bg-white p-4 rounded-xl border border-[#E8DDD0] text-left text-[11.5px] text-stone-700 space-y-2 shadow-xs">
                <div className="flex items-center gap-2">
                  <Check className="w-3.5 h-3.5 text-emerald-600 shrink-0" strokeWidth={3} />
                  <span><strong className="text-[#8D1B1C]">Authenticity:</strong> 100% Genuine Hathras Hing Craftsmanship</span>
                </div>
                <div className="flex items-center gap-2">
                  <Check className="w-3.5 h-3.5 text-emerald-600 shrink-0" strokeWidth={3} />
                  <span><strong className="text-[#8D1B1C]">Origin:</strong> Hathras (Uttar Pradesh) - India's Hing Capital</span>
                </div>
                <div className="flex items-center gap-2">
                  <Check className="w-3.5 h-3.5 text-emerald-600 shrink-0" strokeWidth={3} />
                  <span><strong className="text-[#8D1B1C]">Status:</strong> Officially Registered & Verified</span>
                </div>
              </div>

              <div className="mt-5">
                <button
                  onClick={() => setLightbox(null)}
                  className="w-full py-2.5 px-4 bg-[#8D1B1C] hover:bg-[#6c1415] text-white text-xs font-bold rounded-xl transition-colors cursor-pointer shadow-sm"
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
