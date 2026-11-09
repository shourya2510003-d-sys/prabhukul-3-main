import React, { useState } from 'react';
import { X, ShieldCheck, Award, Star, CheckCircle, Sparkles, MapPin } from 'lucide-react';
import { certifications } from '../../data/homeData';
import bgImg from '../../assets/images/WhatsApp Image 2026-07-14 at 03.25.12.jpeg';

export default function Certifications() {
  const [lightbox, setLightbox] = useState(null);

  const getIcon = (title) => {
    const t = title.toLowerCase();
    if (t.includes('gi tag')) return <Sparkles className="w-8 h-8 text-[#E6B747]" strokeWidth={1.4} />;
    if (t.includes('odop')) return <MapPin className="w-8 h-8 text-[#E6B747]" strokeWidth={1.4} />;
    if (t.includes('iso')) return <Award className="w-8 h-8 text-[#E6B747]" strokeWidth={1.4} />;
    if (t.includes('fssai')) return <ShieldCheck className="w-8 h-8 text-[#E6B747]" strokeWidth={1.4} />;
    if (t.includes('india')) return <Star className="w-8 h-8 text-[#E6B747]" strokeWidth={1.4} />;
    return <CheckCircle className="w-8 h-8 text-[#E6B747]" strokeWidth={1.4} />;
  };

  return (
    <section className="w-full py-20 relative overflow-hidden" id="certifications" style={{ backgroundImage: `url(${bgImg})`, backgroundSize: 'cover', backgroundPosition: 'center', backgroundAttachment: 'fixed' }}>
      {/* Decorative overlays */}
      <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-b from-[#FAF6F0]/80 via-transparent to-[#FAF6F0]/80 pointer-events-none" />
      <div className="absolute top-0 left-0 w-32 h-32 border-l-2 border-t-2 border-[#D4A64A]/30 opacity-50 m-8 pointer-events-none" />
      <div className="absolute bottom-0 right-0 w-32 h-32 border-r-2 border-b-2 border-[#D4A64A]/30 opacity-50 m-8 pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="text-center mb-14 relative">
          <span className="absolute left-1/2 -top-6 -translate-x-1/2 text-7xl text-[#3E0F12]/5 font-serif pointer-events-none uppercase tracking-widest">HERITAGE</span>
          <p className="text-[11px] uppercase tracking-[0.25em] text-[#C8922A] font-bold mb-3">Authentic Credentials & Govt Accreditations</p>
          <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-bold text-[#2D0B0C] tracking-tight">Hathras GI Tag & ODOP Certified</h2>
          <p className="text-xs sm:text-sm text-[#5C534E] max-w-2xl mx-auto mt-3">
            Honoured with the coveted Geographical Indication (GI Tag) & recognized as Hathras’s flagship brand under UP Govt's One District One Product (ODOP) scheme.
          </p>
          <div className="mt-5 flex justify-center items-center gap-2">
            <div className="w-12 h-[1px] bg-[#D4A64A]/50" />
            <div className="w-2 h-2 rotate-45 bg-[#8D1B1C]" />
            <div className="w-12 h-[1px] bg-[#D4A64A]/50" />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-8 max-w-6xl mx-auto">
          {certifications.map((cert) => (
            <button
              key={cert.id}
              onClick={() => setLightbox(cert)}
              className="group relative flex flex-col items-center p-6 sm:p-7 bg-white/70 backdrop-blur-md border border-[#D4A64A]/40 transition-all duration-500 hover:-translate-y-2 hover:bg-white hover:shadow-2xl hover:shadow-[#8D1B1C]/15 text-left cursor-pointer"
              style={{
                borderRadius: '4px 22px 4px 22px'
              }}
            >
              {/* Corner accent */}
              <div className="absolute top-0 right-0 w-16 h-16 bg-gradient-to-br from-[#D4A64A]/25 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" style={{ borderRadius: '0 22px 0 0' }} />
              
              {/* Top Pill */}
              {cert.badge && (
                <span className="mb-4 text-[9px] font-extrabold uppercase tracking-widest px-2.5 py-0.5 rounded-full bg-[#8D1B1C]/10 text-[#8D1B1C] border border-[#8D1B1C]/20 group-hover:bg-[#8D1B1C] group-hover:text-[#FAF6F0] transition-colors">
                  {cert.badge}
                </span>
              )}

              <div className="relative mb-5">
                <div className="w-18 h-18 rounded-full border border-dashed border-[#D4A64A] flex items-center justify-center animate-[spin_12s_linear_infinite] group-hover:animate-none group-hover:border-solid transition-all duration-500" />
                <div className="absolute inset-0 m-auto w-14 h-14 rounded-full bg-gradient-to-br from-[#8D1B1C] to-[#3E0F12] shadow-inner flex items-center justify-center z-10">
                  {getIcon(cert.title)}
                </div>
              </div>
              
              <div className="relative z-10 text-center flex-grow flex flex-col justify-center">
                <p className="font-serif text-lg font-bold text-[#2D0B0C] mb-2 group-hover:text-[#8D1B1C] transition-colors">{cert.title}</p>
                <div className="w-8 h-[1px] bg-[#D4A64A] mx-auto mb-2.5 opacity-50 group-hover:w-12 transition-all duration-300" />
                <p className="text-[11.5px] text-[#5C534E] leading-relaxed line-clamp-3">{cert.desc}</p>
              </div>

              {cert.placeholder && (
                <div className="mt-5 flex items-center gap-1.5 opacity-75 group-hover:opacity-100 transition-opacity">
                  <span className="text-[10px] uppercase tracking-wider text-[#8D1B1C] font-bold border-b border-transparent group-hover:border-[#8D1B1C] pb-0.5">View Accreditation</span>
                </div>
              )}
            </button>
          ))}
        </div>

        {/* Lightbox */}
        {lightbox && (
          <div
            className="fixed inset-0 z-50 bg-[#2D0B0C]/90 backdrop-blur-sm flex items-center justify-center p-4 transition-all duration-300"
            onClick={() => setLightbox(null)}
          >
            <div
              className="max-w-md w-full bg-[#FAF6F0] p-8 sm:p-10 relative text-center border-4 border-double border-[#D4A64A] shadow-2xl animate-in zoom-in-95 duration-200 rounded-sm"
              onClick={(e) => e.stopPropagation()}
            >
              <button
                onClick={() => setLightbox(null)}
                className="absolute top-4 right-4 text-[#5C534E] hover:text-[#3E0F12] transition-colors bg-white p-2 rounded-full shadow-sm cursor-pointer"
                aria-label="Close"
              >
                <X className="w-5 h-5" />
              </button>
              
              <div className="w-20 h-20 mx-auto mb-5 bg-gradient-to-br from-[#8D1B1C] to-[#3E0F12] rounded-full flex items-center justify-center shadow-lg border border-[#D4A64A]/40">
                {getIcon(lightbox.title)}
              </div>
              
              <h3 className="font-serif text-2xl font-bold text-[#2D0B0C] mb-2">{lightbox.title}</h3>
              {lightbox.badge && (
                <span className="inline-block text-[10px] font-extrabold uppercase tracking-widest px-3 py-1 rounded-full bg-[#8D1B1C] text-[#FAF6F0] mb-4">
                  {lightbox.badge}
                </span>
              )}
              <p className="text-xs sm:text-sm text-[#443833] font-medium mb-3 px-2 leading-relaxed">{lightbox.desc}</p>
              {lightbox.subtext && (
                <p className="text-[11px] text-[#8D1B1C] font-semibold mb-6 px-2">{lightbox.subtext}</p>
              )}
              
              <div className="w-full h-[1px] bg-gradient-to-r from-transparent via-[#D4A64A]/50 to-transparent mb-5" />
              
              <div className="bg-white/80 p-3 rounded border border-stone-200 text-left text-[11px] text-stone-700 space-y-1">
                <div><strong className="text-[#8D1B1C]">Authenticity:</strong> 100% Genuine Hathras Hing Craftsmanship</div>
                <div><strong className="text-[#8D1B1C]">Origin:</strong> Hathras (Uttar Pradesh) - India's Hing Capital</div>
                <div><strong className="text-[#8D1B1C]">Status:</strong> Officially Registered & Verified</div>
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
