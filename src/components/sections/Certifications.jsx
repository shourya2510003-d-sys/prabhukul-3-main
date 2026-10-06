import React, { useState } from 'react';
import { X, ShieldCheck, Award, Star, CheckCircle } from 'lucide-react';
import { certifications } from '../../data/homeData';
import bgImg from '../../assets/images/WhatsApp Image 2026-07-14 at 03.25.12.jpeg';

export default function Certifications() {
  const [lightbox, setLightbox] = useState(null);

  const getIcon = (title) => {
    const t = title.toLowerCase();
    if (t.includes('iso')) return <Award className="w-8 h-8 text-[#D4A64A]" strokeWidth={1.2} />;
    if (t.includes('fssai')) return <ShieldCheck className="w-8 h-8 text-[#D4A64A]" strokeWidth={1.2} />;
    if (t.includes('india')) return <Star className="w-8 h-8 text-[#D4A64A]" strokeWidth={1.2} />;
    return <CheckCircle className="w-8 h-8 text-[#D4A64A]" strokeWidth={1.2} />;
  };

  return (
    <section className="w-full py-20 relative overflow-hidden" id="certifications" style={{ backgroundImage: `url(${bgImg})`, backgroundSize: 'cover', backgroundPosition: 'center', backgroundAttachment: 'fixed' }}>
      {/* Decorative overlays */}
      <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-b from-[#FAF6F0]/80 via-transparent to-[#FAF6F0]/80 pointer-events-none" />
      <div className="absolute top-0 left-0 w-32 h-32 border-l-2 border-t-2 border-[#D4A64A]/30 opacity-50 m-8 pointer-events-none" />
      <div className="absolute bottom-0 right-0 w-32 h-32 border-r-2 border-b-2 border-[#D4A64A]/30 opacity-50 m-8 pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="text-center mb-16 relative">
          <span className="absolute left-1/2 -top-6 -translate-x-1/2 text-7xl text-[#3E0F12]/5 font-serif pointer-events-none">TRUST</span>
          <p className="text-[11px] uppercase tracking-[0.25em] text-[#C8922A] font-bold mb-3">Our Credentials</p>
          <h2 className="font-serif text-4xl sm:text-5xl font-bold text-[#2D0B0C] tracking-tight">Certifications & Trust</h2>
          <div className="mt-6 flex justify-center items-center gap-2">
            <div className="w-12 h-[1px] bg-[#D4A64A]/50" />
            <div className="w-2 h-2 rotate-45 bg-[#3E0F12]" />
            <div className="w-12 h-[1px] bg-[#D4A64A]/50" />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 lg:gap-12 max-w-5xl mx-auto">
          {certifications.map((cert, idx) => (
            <button
              key={cert.id}
              onClick={() => setLightbox(cert)}
              className="group relative flex flex-col items-center p-8 bg-white/40 backdrop-blur-sm border border-[#D4A64A]/40 transition-all duration-500 hover:-translate-y-2 hover:bg-white/80 hover:shadow-2xl hover:shadow-[#D4A64A]/20"
              style={{
                borderRadius: '2px 20px 2px 20px'
              }}
            >
              {/* Corner accent */}
              <div className="absolute top-0 right-0 w-16 h-16 bg-gradient-to-br from-[#D4A64A]/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" style={{ borderRadius: '0 20px 0 0' }} />
              
              <div className="relative mb-6">
                <div className="w-20 h-20 rounded-full border border-dashed border-[#D4A64A] flex items-center justify-center animate-[spin_10s_linear_infinite] group-hover:animate-none group-hover:border-solid transition-all duration-500" />
                <div className="absolute inset-0 m-auto w-16 h-16 rounded-full bg-gradient-to-br from-[#3E0F12] to-[#2D0B0C] shadow-inner flex items-center justify-center z-10">
                  {getIcon(cert.title)}
                </div>
              </div>
              
              <div className="relative z-10 text-center flex-grow flex flex-col justify-center">
                <p className="font-serif text-xl font-bold text-[#2D0B0C] mb-3 group-hover:text-[#3E0F12] transition-colors">{cert.title}</p>
                <div className="w-8 h-[1px] bg-[#D4A64A] mx-auto mb-3 opacity-50 group-hover:w-12 transition-all duration-300" />
                <p className="text-[12px] text-[#5C534E] leading-relaxed px-2">{cert.desc}</p>
              </div>

              {cert.placeholder && (
                <div className="mt-6 flex items-center gap-2 opacity-60 group-hover:opacity-100 transition-opacity">
                  <span className="text-[10px] uppercase tracking-wider text-[#C8922A] font-medium border-b border-transparent group-hover:border-[#C8922A] pb-0.5">View Certificate</span>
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
              className="max-w-md w-full bg-[#FAF6F0] p-10 relative text-center border-4 border-double border-[#D4A64A] shadow-2xl animate-in zoom-in-95 duration-200"
              onClick={(e) => e.stopPropagation()}
            >
              <button
                onClick={() => setLightbox(null)}
                className="absolute top-4 right-4 text-[#5C534E] hover:text-[#3E0F12] transition-colors bg-white p-2 rounded-full shadow-sm"
                aria-label="Close"
              >
                <X className="w-5 h-5" />
              </button>
              
              <div className="w-24 h-24 mx-auto mb-6 bg-gradient-to-br from-[#3E0F12] to-[#2D0B0C] rounded-full flex items-center justify-center shadow-lg border border-[#D4A64A]/30">
                {getIcon(lightbox.title)}
              </div>
              
              <h3 className="font-serif text-2xl font-bold text-[#2D0B0C] mb-3">{lightbox.title}</h3>
              <p className="text-sm text-[#5C534E] mb-6 px-4">{lightbox.desc}</p>
              
              <div className="w-full h-[1px] bg-gradient-to-r from-transparent via-[#D4A64A]/50 to-transparent mb-6" />
              
              <p className="text-[12px] text-[#8C7A6B] italic font-serif">
                "Official certificate document will be displayed here soon. For immediate verification, please contact our support team."
              </p>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
