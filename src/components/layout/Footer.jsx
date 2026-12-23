import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { MapPin, Phone, Mail, Shield, Plus, Minus, ArrowRight, CheckCircle2 } from 'lucide-react';
import { getFooterSettings, getContactInfo } from '../../services/db';
import logoImg from '../../assets/images/logo.png';

// Simple inline SVG social icons (lucide-react doesn't include brand icons)
const SocialIcons = {
  Facebook: () => (
    <svg viewBox="0 0 24 24" fill="currentColor" className="w-4 h-4">
      <path d="M18 2h-3a5 5 0 00-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 011-1h3z"/>
    </svg>
  ),
  Instagram: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-4 h-4">
      <rect x="2" y="2" width="20" height="20" rx="5" ry="5"/>
      <circle cx="12" cy="12" r="4"/>
      <circle cx="17.5" cy="6.5" r="0.5" fill="currentColor"/>
    </svg>
  ),
  Youtube: () => (
    <svg viewBox="0 0 24 24" fill="currentColor" className="w-4 h-4">
      <path d="M22.54 6.42a2.78 2.78 0 00-1.95-1.96C18.88 4 12 4 12 4s-6.88 0-8.59.46A2.78 2.78 0 001.46 6.42 29 29 0 001 12a29 29 0 00.46 5.58 2.78 2.78 0 001.95 1.96C5.12 20 12 20 12 20s6.88 0 8.59-.46a2.78 2.78 0 001.95-1.96A29 29 0 0023 12a29 29 0 00-.46-5.58z"/>
      <polygon fill="#1A0608" points="9.75 15.02 15.5 12 9.75 8.98 9.75 15.02"/>
    </svg>
  ),
  MessageCircle: () => (
    <svg viewBox="0 0 24 24" fill="currentColor" className="w-4 h-4">
      <path d="M21 11.5a8.38 8.38 0 01-.9 3.8 8.5 8.5 0 01-7.6 4.7 8.38 8.38 0 01-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 01-.9-3.8 8.5 8.5 0 014.7-7.6 8.38 8.38 0 013.8-.9h.5a8.48 8.48 0 018 8v.5z"/>
    </svg>
  ),
};

export default function Footer() {
  const [footerData, setFooterData] = useState(null);
  const [contactInfo, setContactInfo] = useState(null);
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);
  const [openSection, setOpenSection] = useState(null);

  useEffect(() => {
    setFooterData(getFooterSettings());
    const info = getContactInfo() || {};
    const newAddress = 'Dharmendra Kumar & Sons, Basant View Colony, Aligarh Road, Hathras, Uttar Pradesh – 204101, India';
    setContactInfo({
      ...info,
      address: !info.address || info.address.includes('Prabhukul Hing, Hathras') ? newAddress : info.address,
    });
  }, []);

  const handleSubscribe = (e) => {
    e.preventDefault();
    if (email.trim() && email.includes('@')) {
      setSubscribed(true);
      setTimeout(() => {
        setEmail('');
        setSubscribed(false);
      }, 4000);
    }
  };

  const toggleAccordion = (id) => {
    setOpenSection(openSection === id ? null : id);
  };

  const year = new Date().getFullYear();

  if (!footerData || !contactInfo) return null;

  return (
    <footer className="w-full bg-[#1A0608] text-gray-300 border-t-2 border-[#E6B747]/40" id="footer">
      
      {/* ─────────────────────────────────────────────────────────────
          PHONE VIEW ONLY (md:hidden) — Inspired by the user reference
          - Centered brand logo + PRABHUKUL brand text side-by-side
          - "Subscribe to our email alerts!" newsletter form (Full width with arrow inside)
          - Clean expandable accordion menus with "+" and "−"
          - LET'S GET SOCIAL icons row
          - Brand copyright and registered details without extra bottom gap
      ───────────────────────────────────────────────────────────── */}
      <div className="block md:hidden px-4 pt-10 pb-20 text-center">
        
        {/* Brand Logo with Name Side-by-Side as requested */}
        <div className="flex justify-center mb-6">
          <Link to="/" className="inline-flex items-center gap-3 group focus:outline-none" aria-label="Prabhukul Home">
            <div className="w-14 h-14 rounded-full bg-white p-1.5 flex items-center justify-center shadow-lg border-2 border-[#E6B747]/50 shrink-0">
              <img 
                src={logoImg} 
                alt="Prabhukul Logo" 
                className="w-full h-full object-contain"
              />
            </div>
            <div className="flex flex-col text-left justify-center">
              <div className="flex items-baseline">
                <span className="font-serif text-2xl font-extrabold tracking-wider text-[#FAF6F0] leading-none">
                  PRABHUKUL
                </span>
                <span className="text-[#E6B747] text-[10px] font-bold leading-none ml-0.5">®</span>
              </div>
              <span className="font-sans text-[9px] font-bold tracking-[0.25em] text-[#E6B747] mt-1 uppercase leading-none">
                HATHRAS (U.P.) INDIA
              </span>
            </div>
          </Link>
        </div>

        {/* Subscribe Heading */}
        <h3 className="font-serif font-black text-2xl text-[#FAF6F0] tracking-tight mb-4">
          Subscribe to our email alerts!
        </h3>

        {/* Newsletter Pill Input (Full Width & Arrow Button Inside) */}
        <form onSubmit={handleSubscribe} className="relative w-full max-w-md mx-auto mb-8 px-1">
          <div className="relative flex items-center w-full">
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter your email address"
              className="w-full h-12 sm:h-13 pl-5 pr-14 rounded-full bg-white text-[#2D0B0C] placeholder-gray-400 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-[#E6B747] shadow-inner"
              required
            />
            <button
              type="submit"
              aria-label="Subscribe"
              className="absolute right-1 top-1 bottom-1 w-10 sm:w-11 h-10 sm:h-11 rounded-full bg-[#8D1B1C] hover:bg-[#A32021] text-white flex items-center justify-center transition-all shadow-md active:scale-95 shrink-0"
            >
              {subscribed ? <CheckCircle2 className="w-5 h-5 text-[#E6B747]" /> : <ArrowRight className="w-5 h-5" />}
            </button>
          </div>
          {subscribed && (
            <p className="text-xs text-[#E6B747] font-medium mt-2">
              🎉 Thank you for subscribing to Prabhukul alerts!
            </p>
          )}
        </form>

        {/* Accordion Menu Group */}
        <div className="border-t border-[#FAF6F0]/15 divide-y divide-[#FAF6F0]/15 text-left mb-8">
          
          {/* 1. SHOP */}
          <div className="py-1">
            <button
              onClick={() => toggleAccordion('shop')}
              className="w-full py-3.5 flex items-center justify-between text-left group"
            >
              <span className="font-bold text-[13px] tracking-wider uppercase text-[#FAF6F0] group-hover:text-[#E6B747] transition-colors">
                SHOP
              </span>
              <span className="text-[#E6B747] text-lg font-light">
                {openSection === 'shop' ? <Minus className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
              </span>
            </button>
            {openSection === 'shop' && (
              <ul className="pb-4 pt-1 pl-1 space-y-2.5 animate-fadeIn">
                {footerData.categories.map((cat) => (
                  <li key={cat.label}>
                    <Link to={cat.href} className="text-[13px] text-gray-300 hover:text-[#E6B747] transition-colors block">
                      {cat.label}
                    </Link>
                  </li>
                ))}
                <li>
                  <Link to="/shop" className="text-[13px] text-[#E6B747] font-semibold hover:underline block pt-1">
                    View All Products &rarr;
                  </Link>
                </li>
              </ul>
            )}
          </div>

          {/* 2. OUR HERITAGE & STORY */}
          <div className="py-1">
            <button
              onClick={() => toggleAccordion('heritage')}
              className="w-full py-3.5 flex items-center justify-between text-left group"
            >
              <span className="font-bold text-[13px] tracking-wider uppercase text-[#FAF6F0] group-hover:text-[#E6B747] transition-colors">
                OUR HERITAGE &amp; STORY
              </span>
              <span className="text-[#E6B747] text-lg font-light">
                {openSection === 'heritage' ? <Minus className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
              </span>
            </button>
            {openSection === 'heritage' && (
              <ul className="pb-4 pt-1 pl-1 space-y-2.5 animate-fadeIn">
                <li>
                  <Link to="/about-us" className="text-[13px] text-gray-300 hover:text-[#E6B747] transition-colors block">
                    Three Generations (Since 1965)
                  </Link>
                </li>
                <li>
                  <Link to="/ingredients-quality" className="text-[13px] text-gray-300 hover:text-[#E6B747] transition-colors block">
                    Ingredients &amp; Sourcing Quality
                  </Link>
                </li>
                <li>
                  <Link to="/why-choose-us" className="text-[13px] text-gray-300 hover:text-[#E6B747] transition-colors block">
                    Why Choose Hathras Hing
                  </Link>
                </li>
                <li>
                  <Link to="/blogs" className="text-[13px] text-gray-300 hover:text-[#E6B747] transition-colors block">
                    Heritage Journal &amp; Recipes
                  </Link>
                </li>
              </ul>
            )}
          </div>

          {/* 3. HELP & CUSTOMER SUPPORT */}
          <div className="py-1">
            <button
              onClick={() => toggleAccordion('help')}
              className="w-full py-3.5 flex items-center justify-between text-left group"
            >
              <span className="font-bold text-[13px] tracking-wider uppercase text-[#FAF6F0] group-hover:text-[#E6B747] transition-colors">
                HELP &amp; CUSTOMER SUPPORT
              </span>
              <span className="text-[#E6B747] text-lg font-light">
                {openSection === 'help' ? <Minus className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
              </span>
            </button>
            {openSection === 'help' && (
              <ul className="pb-4 pt-1 pl-1 space-y-2.5 animate-fadeIn">
                <li>
                  <Link to="/faq" className="text-[13px] text-gray-300 hover:text-[#E6B747] transition-colors block">
                    Frequently Asked Questions (FAQs)
                  </Link>
                </li>
                <li>
                  <Link to="/shipping-policy" className="text-[13px] text-gray-300 hover:text-[#E6B747] transition-colors block">
                    Shipping &amp; Delivery Policy
                  </Link>
                </li>
                <li>
                  <Link to="/return-and-refund-policy" className="text-[13px] text-gray-300 hover:text-[#E6B747] transition-colors block">
                    Return &amp; Refund Policy
                  </Link>
                </li>
                <li>
                  <Link to="/terms-of-service" className="text-[13px] text-gray-300 hover:text-[#E6B747] transition-colors block">
                    Terms of Service
                  </Link>
                </li>
                <li>
                  <Link to="/privacy-policy" className="text-[13px] text-gray-300 hover:text-[#E6B747] transition-colors block">
                    Privacy Policy
                  </Link>
                </li>
              </ul>
            )}
          </div>

          {/* 4. COMPANY & CONTACT */}
          <div className="py-1">
            <button
              onClick={() => toggleAccordion('company')}
              className="w-full py-3.5 flex items-center justify-between text-left group"
            >
              <span className="font-bold text-[13px] tracking-wider uppercase text-[#FAF6F0] group-hover:text-[#E6B747] transition-colors">
                COMPANY &amp; CONTACT
              </span>
              <span className="text-[#E6B747] text-lg font-light">
                {openSection === 'company' ? <Minus className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
              </span>
            </button>
            {openSection === 'company' && (
              <ul className="pb-4 pt-1 pl-1 space-y-2.5 animate-fadeIn text-[13px] text-gray-300">
                <li className="flex items-start gap-2 pt-1">
                  <MapPin className="w-4 h-4 text-[#E6B747] shrink-0 mt-0.5" />
                  <span>{contactInfo.address}</span>
                </li>
                <li className="flex items-center gap-2">
                  <Phone className="w-4 h-4 text-[#E6B747] shrink-0" />
                  <a href={`tel:${contactInfo.phone}`} className="hover:text-[#E6B747]">{contactInfo.phone}</a>
                </li>
                <li className="flex items-center gap-2">
                  <Mail className="w-4 h-4 text-[#E6B747] shrink-0" />
                  <a href={`mailto:${contactInfo.email}`} className="hover:text-[#E6B747]">{contactInfo.email}</a>
                </li>
                <li>
                  <Link to="/bulk-enquiry" className="text-[#E6B747] font-semibold hover:underline block pt-1">
                    Wholesale &amp; Bulk Orders &rarr;
                  </Link>
                </li>
              </ul>
            )}
          </div>

        </div>

        {/* Social Icons Strip */}
        <div className="space-y-3 mb-6">
          <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-gray-400">
            LET&apos;S GET SOCIAL
          </p>
          <div className="flex justify-center gap-4">
            {footerData.social.map((s) => {
              const Icon = SocialIcons[s.icon];
              return (
                <a
                  key={s.name}
                  href={s.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={s.name}
                  className="w-10 h-10 rounded-full border border-[#FAF6F0]/20 bg-white/5 flex items-center justify-center text-gray-300 hover:text-[#E6B747] hover:border-[#E6B747] transition-all"
                >
                  {Icon && <Icon />}
                </a>
              );
            })}
          </div>
        </div>

        {/* Quick Footer Links */}
        <div className="flex flex-wrap justify-center items-center gap-x-3 gap-y-1 text-[11px] text-gray-400 pb-5">
          <Link to="/privacy-policy" className="hover:text-white">Privacy Policy</Link>
          <span>•</span>
          <Link to="/terms-of-service" className="hover:text-white">Terms of Use</Link>
          <span>•</span>
          <span className="text-[#E6B747] font-medium">GI Hathras Certified</span>
        </div>

        {/* Mobile Copyright & Address */}
        <div className="space-y-1.5 text-[11px] text-gray-400 border-t border-[#FAF6F0]/10 pt-5">
          <p className="font-semibold text-gray-300">
            © {year} SHREE PRABHUKUL HING. All Rights Reserved.
          </p>
          <div className="flex items-center justify-center gap-2">
            <p>
              Powered by{' '}
              <a href={footerData.poweredBy.href} target="_blank" rel="noopener noreferrer" className="text-[#E6B747] hover:underline">
                {footerData.poweredBy.label}
              </a>
            </p>
            {/* Discreet Admin Login Icon for Mobile (Chota sa icon) */}
            <Link
              to="/admin/login"
              aria-label="Admin Portal"
              title="Admin Portal"
              className="text-gray-500 hover:text-[#E6B747] transition-all p-1 rounded inline-flex items-center justify-center"
            >
              <Shield className="w-3.5 h-3.5" />
            </Link>
          </div>
          <p className="text-[10px] text-gray-400 pt-1">
            {contactInfo.address}
          </p>
        </div>

      </div>

      {/* ─────────────────────────────────────────────────────────────
          DESKTOP VIEW (hidden md:block) — 100% UNCHANGED
      ───────────────────────────────────────────────────────────── */}
      <div className="hidden md:block max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8 lg:gap-10">

          {/* Brand column */}
          <div className="col-span-2 md:col-span-1 space-y-4">
            <Link to="/" className="inline-flex items-center gap-3 group focus:outline-none" aria-label="Prabhukul Home">
              <img 
                loading="lazy" 
                decoding="async" 
                src={logoImg} 
                alt="Prabhukul Logo" 
                className="h-16 lg:h-20 w-auto object-contain select-none transition-transform duration-200 group-hover:scale-105 shrink-0" 
              />
              <div className="flex flex-col text-left justify-center">
                <div className="flex items-baseline">
                  <span className="font-serif text-xl sm:text-2xl lg:text-[26px] font-extrabold tracking-wider text-[#FAF6F0] leading-none group-hover:text-[#E6B747] transition-colors">
                    PRABHUKUL
                  </span>
                  <span className="text-[#E6B747] text-[9px] font-bold leading-none ml-0.5">®</span>
                </div>
                <span className="font-sans text-[7.5px] sm:text-[8.5px] font-bold tracking-[0.22em] text-[#E6B747]/90 mt-1 uppercase leading-none whitespace-nowrap">
                  HATHRAS (U.P.) INDIA
                </span>
              </div>
            </Link>
            <p className="font-sans text-[12px] text-gray-400 leading-relaxed">
              {footerData.description}
            </p>
            {/* Social icons */}
            <div className="flex gap-3 pt-1">
              {footerData.social.map((s) => {
                const Icon = SocialIcons[s.icon];
                return (
                  <a
                    key={s.name}
                    href={s.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={s.name}
                    className="w-8 h-8 rounded-full border border-[#E6B747]/30 flex items-center justify-center text-gray-400 hover:text-[#E6B747] hover:border-[#E6B747]/60 transition-all"
                  >
                    {Icon && <Icon />}
                  </a>
                );
              })}
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="text-white text-[11px] font-bold tracking-widest uppercase mb-4">Quick Links</h4>
            <ul className="space-y-2">
              {footerData.quickLinks.map((link) => (
                <li key={link.label}>
                  <Link to={link.href} className="text-[12px] text-gray-300 hover:text-[#E6B747] transition-colors">
                    {link.label}
                  </Link>
                </li>
              ))}
              <li>
                <a
                  href="https://www.kastoorihing.com/hing.htm"
                  target="_blank"
                  rel="noopener"
                  className="text-[12px] text-gray-300 hover:text-[#E6B747] transition-colors"
                >
                  Kastoori Hing (Hathras)
                </a>
              </li>
            </ul>
          </div>

          {/* Categories */}
          <div>
            <h4 className="text-white text-[11px] font-bold tracking-widest uppercase mb-4">Products</h4>
            <ul className="space-y-2">
              {footerData.categories.map((cat) => (
                <li key={cat.label}>
                  <Link to={cat.href} className="text-[12px] text-gray-300 hover:text-[#E6B747] transition-colors">
                    {cat.label}
                  </Link>
                </li>
              ))}
            </ul>
            <h4 className="text-white text-[11px] font-bold tracking-widest uppercase mt-6 mb-4">Support</h4>
            <ul className="space-y-2">
              <li>
                <Link to="/faq" className="text-[12px] text-gray-300 hover:text-[#E6B747] transition-colors">FAQs</Link>
              </li>
              <li>
                <Link to="/shipping-policy" className="text-[12px] text-gray-300 hover:text-[#E6B747] transition-colors">Shipping Policy</Link>
              </li>
              <li>
                <Link to="/terms-of-service" className="text-[12px] text-gray-300 hover:text-[#E6B747] transition-colors">Terms of Service</Link>
              </li>
              <li>
                <Link to="/return-and-refund-policy" className="text-[12px] text-gray-300 hover:text-[#E6B747] transition-colors">Return & Refund Policy</Link>
              </li>
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h4 className="text-white text-[11px] font-bold tracking-widest uppercase mb-4">Contact</h4>
            <ul className="space-y-3">
              <li className="flex gap-2 text-[12px] text-gray-300">
                <MapPin className="w-3.5 h-3.5 text-[#E6B747] shrink-0 mt-0.5" strokeWidth={1.7} />
                <span className="leading-relaxed">{contactInfo.address}</span>
              </li>
              <li className="flex gap-2 text-[12px] text-gray-300">
                <Phone className="w-3.5 h-3.5 text-[#E6B747] shrink-0 mt-0.5" strokeWidth={1.7} />
                <a href={`tel:${contactInfo.phone}`} className="hover:text-[#E6B747] transition-colors">{contactInfo.phone}</a>
              </li>
              <li className="flex gap-2 text-[12px] text-gray-300">
                <Mail className="w-3.5 h-3.5 text-[#E6B747] shrink-0 mt-0.5" strokeWidth={1.7} />
                <a href={`mailto:${contactInfo.email}`} className="hover:text-[#E6B747] transition-colors">{contactInfo.email}</a>
              </li>
            </ul>
          </div>

        </div>
      </div>

      {/* Desktop Bottom bar */}
      <div className="hidden md:block border-t border-[#E6B747]/15">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex flex-col sm:flex-row items-center justify-between gap-2">
          <p className="text-[11px] text-gray-300">
            © {year} Prabhukul. All rights reserved.
          </p>
          <div className="flex items-center gap-2">
            <p className="text-[11px] text-gray-300">
              Powered by{' '}
              <a
                href={footerData.poweredBy.href}
                target="_blank"
                rel="noopener noreferrer"
                className="text-[#E6B747] hover:underline transition-colors font-medium"
              >
                {footerData.poweredBy.label}
              </a>
            </p>
            {/* Discreet Admin Login Icon (No Text) */}
            <Link
              to="/admin/login"
              aria-label="Admin Portal"
              title="Admin Portal"
              className="text-gray-400 hover:text-[#E6B747] transition-all p-1 rounded flex items-center justify-center min-w-[32px] min-h-[32px]"
            >
              <Shield className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
