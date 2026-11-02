import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { MapPin, Phone, Mail, ExternalLink } from 'lucide-react';
import { contactInfo } from '../../data/homeData';
import bgImg from '../../assets/images/WhatsApp Image 2026-07-14 at 03.25.12.jpeg';

export default function ContactPreview() {
  const [loadMap, setLoadMap] = useState(false);

  return (
    <section className="w-full py-14 border-t border-[#D4A64A]/25" id="contact-preview" style={{ backgroundImage: `url(${bgImg})`, backgroundSize: 'cover', backgroundPosition: 'center' }}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-10">
          <p className="text-[11px] uppercase tracking-[0.2em] text-[#C8922A] font-medium mb-2">Reach Out</p>
          <h2 className="font-serif text-3xl sm:text-4xl font-bold text-[#2D0B0C]">Contact Us</h2>
          <div className="mt-3 w-12 h-[2px]  mx-auto" />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 items-center max-w-4xl mx-auto">
          {/* Contact details */}
          <div className="space-y-5">
            <div className="flex gap-3 items-start">
              <div className="w-9 h-9 rounded-full  border border-[#D4A64A]/30 flex items-center justify-center shrink-0 mt-0.5">
                <MapPin className="w-4 h-4 text-[#3E0F12]" strokeWidth={1.7} />
              </div>
              <div>
                <p className="font-sans text-[11px] font-bold uppercase tracking-widest text-[#9E9087] mb-0.5">Address</p>
                <p className="font-sans text-[13px] text-[#2D0B0C] leading-relaxed">{contactInfo.address}</p>
              </div>
            </div>

            <div className="flex gap-3 items-start">
              <div className="w-9 h-9 rounded-full  border border-[#D4A64A]/30 flex items-center justify-center shrink-0">
                <Phone className="w-4 h-4 text-[#3E0F12]" strokeWidth={1.7} />
              </div>
              <div>
                <p className="font-sans text-[11px] font-bold uppercase tracking-widest text-[#9E9087] mb-0.5">Phone</p>
                <a href={`tel:${contactInfo.phone}`} className="font-sans text-[13px] text-[#2D0B0C] hover:text-[#C8922A] transition-colors">
                  {contactInfo.phone}
                </a>
              </div>
            </div>

            <div className="flex gap-3 items-start">
              <div className="w-9 h-9 rounded-full  border border-[#D4A64A]/30 flex items-center justify-center shrink-0">
                <Mail className="w-4 h-4 text-[#3E0F12]" strokeWidth={1.7} />
              </div>
              <div>
                <p className="font-sans text-[11px] font-bold uppercase tracking-widest text-[#9E9087] mb-0.5">Email</p>
                <a href={`mailto:${contactInfo.email}`} className="font-sans text-[13px] text-[#2D0B0C] hover:text-[#C8922A] transition-colors">
                  {contactInfo.email}
                </a>
              </div>
            </div>

            <div className="pt-2 text-left">
              <Link
                to="/contact"
                className="inline-block bg-[#3E0F12] text-white text-[11px] font-semibold tracking-widest uppercase px-7 py-3 hover:bg-[#2D0B0C] transition-colors"
              >
                Get in Touch
              </Link>
            </div>
          </div>

          {/* Map preview with zero-cost facade */}
          <div className="border border-[#D4A64A]/30 overflow-hidden bg-white shadow-xl rounded-xl">
            <div className="aspect-video relative w-full h-full">
              {loadMap ? (
                <iframe 
                  src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d113426.69747353982!2d77.96229472620712!3d27.595907409241946!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3974a78cc3ec1623%3A0x6e6955a909673a0e!2sHathras%2C%20Uttar%20Pradesh!5e0!3m2!1sen!2sin!4v1709210000000!5m2!1sen!2sin" 
                  className="absolute inset-0 w-full h-full border-0" 
                  allowFullScreen="" 
                  loading="lazy" 
                  referrerPolicy="no-referrer-when-downgrade">
                </iframe>
              ) : (
                <div 
                  onClick={() => setLoadMap(true)}
                  className="absolute inset-0 flex flex-col items-center justify-center bg-stone-100 hover:bg-stone-200 transition-colors cursor-pointer p-4 text-center group"
                >
                  <div className="w-12 h-12 rounded-full bg-[#8D1B1C]/10 text-[#8D1B1C] flex items-center justify-center mb-3 group-hover:scale-110 transition-transform">
                    <MapPin className="w-6 h-6" />
                  </div>
                  <span className="font-serif font-bold text-base text-[#2D0B0C]">Prabhukul Hathras Location</span>
                  <span className="text-xs text-stone-600 mt-1">Click to interact with Google Map</span>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

