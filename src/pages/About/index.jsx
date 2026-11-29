import React, { useState, useEffect } from 'react';
import SEO from '../../components/common/SEO';
import { Link } from 'react-router-dom';
import { 
  ArrowRight, ShieldCheck, Check, Sparkles, Clock, MapPin, 
  Award, HeartHandshake, PhoneCall, ChevronRight, Layers, FileCheck
} from 'lucide-react';
import { certifications } from '../../data/homeData';
import { getAboutContent } from '../../services/db';

// Three.js Interactive 3D Components
import FloatingSpiceCanvas from '../../components/three/FloatingSpiceCanvas';
import InteractiveSpiceGlobe from '../../components/three/InteractiveSpiceGlobe';

// Images
import bgImg from '../../assets/images/WhatsApp Image 2026-07-14 at 03.25.12.jpeg';
import parchmentBg from '../../assets/images/parchment-bg.png';
import brandStoryImg from '../../assets/images/about-hing-2.jpg';
import ingredientsImg from '../../assets/images/uploaded-ingredients-composite.png';

// Signature Collections Assets
import digestivesImg from '../../assets/images/uploaded-digestives.jpg';
import teaDiamondImg from '../../assets/images/uploaded-tea-diamond.jpg';
import teaPremiumImg from '../../assets/images/uploaded-tea-premium.jpg';

const timelineMilestones = [
  { 
    year: '1965', 
    title: 'The Foundation: Gopal Hing Store', 
    desc: 'Our journey began in 1965 when our grandfather, Late Shri Ram Gopal Ji, laid the foundation of the family business with Gopal Hing Store. His hard work, values and understanding of the trade created the foundation on which the next generations would build.' 
  },
  { 
    year: '1985', 
    title: 'Ram Gopal & Sons: Taking the Legacy Forward', 
    desc: 'In 1985, the family took the next step by establishing Ram Gopal & Sons. This chapter marked the beginning of a more structured journey in Hing trading, strengthening industry presence and lasting relationships.' 
  },
  { 
    year: '2000', 
    title: 'From Trading to Manufacturing', 
    desc: 'In 2000, the family set up its own manufacturing unit led by Shri Bhagwan Agrawal Ji and Late Shri Dharmendra Kumar Agrawal Ji. Moving into manufacturing gave the business direct control over product craftsmanship and quality.' 
  },
  { 
    year: '2020', 
    title: 'A Personal Loss & Resolve', 
    desc: 'During the COVID-19 pandemic, the family lost Late Shri Dharmendra Kumar Agrawal Ji. His passing was deeply personal, yet the dedication and values he brought to the family business remain an enduring source of inspiration.' 
  },
  { 
    year: 'APR 2021', 
    title: 'Dharmendra Kumar & Sons & Shree Prabhukul Hing', 
    desc: 'In April 2021, Nakul Singhal established Dharmendra Kumar & Sons in memory of his father, introducing Shree Prabhukul Hing as the family’s brand identity—taking generational heritage to modern kitchens.' 
  },
  { 
    year: 'TODAY', 
    title: 'Carrying The Legacy Forward', 
    desc: 'Continuing a 60-year journey with the experience of three generations, expanding manufacturing and bringing pure Hathras Hing to households across India and international markets.' 
  },
];

const brandValues = [
  { title: 'Quality First', desc: 'Sourcing the finest raw Ferula asafoetida resin and compounding with strict purity standards—no synthetic dyes or artificial enhancers.' },
  { title: 'Enduring Trust', desc: 'Over three generations of continuous relationships with spice traders, chefs, and families across India since 1965.' },
  { title: 'Generational Commitment', desc: 'Honoring our forefathers’ dedication and craftsmanship with authentic slow-curing Hathras compounding techniques.' },
  { title: 'Deep Relationships', desc: 'Treating every customer, retailer, and partner as part of our extended family legacy.' },
];

const processSteps = [
  { step: '01', title: 'Crystal Selection', desc: 'We hand-select premium organic Ferula asafoetida resin crystals imported from cold arid mountain valleys.' },
  { step: '02', title: 'Slow Compounding', desc: 'The crystals are carefully crushed and compounded with precise natural binding agents according to proprietary family recipes.' },
  { step: '03', title: 'Volatile Sealing', desc: 'The finished compound is instantly sealed into food-grade, multi-layered packages to lock in the strong aroma and fresh taste.' },
];

const qualityChecks = [
  '100% Organic raw resin sourcing',
  'No chemical dyes, chalk, or synthetic binders',
  'Batch-tested in independent laboratories',
  'Traditional slow-cured compounding process',
  'Rich in volatile essential oils for strong aroma',
  'Compliant with FSSAI and ISO quality standards',
];

// 6 Core Benefits with Clean Layout (matching Section 3 of design layout)
const hingBenefitsList = [
  { title: 'Digestive Powerhouse', desc: 'Traditionally revered for relieving gastric discomfort, bloating, and aiding digestive wellness naturally.' },
  { title: 'Pure Hathras Aroma', desc: 'Contains rich volatile organic oils for an unmistakable, authentic fragrance in every pinch.' },
  { title: 'Zero Fillers & Chalk', desc: '100% genuine compounding resin with edible starches; no synthetic colorants or industrial impurities.' },
  { title: 'Rich in Natural Compounds', desc: 'Packed with rich plant aroma and bioactive resins revered in culinary heritage.' },
  { title: 'Culinary Umami Depth', desc: 'Elevates everyday dals, curries, pickles, and dry sabzis with authentic restaurant-quality depth.' },
  { title: 'GI & ODOP Certified', desc: 'Officially recognized with Hathras Geographical Indication and UP Government ODOP accreditation.' },
];

export default function About() {
  const [content, setContent] = useState(null);

  useEffect(() => {
    setContent(getAboutContent());
  }, []);

  if (!content) {
    return (
      <div className="min-h-screen flex items-center justify-center font-arimo text-[#5C534E]">
        Loading Prabhukul Heritage...
      </div>
    );
  }

  const milestones = content.milestones || timelineMilestones;

  return (
    <>
      <SEO 
        title="About Us – Rooted in Tradition, Committed to Purity" 
        description="Read the story of Prabhukul, established in Hathras since 1985. Discover our organic raw materials, traditional compounding, and certifications." 
      />

      {/* Main Wrapper with Font Arimo enforcement & Royal Warm Palette */}
      <div 
        className="w-full min-h-screen text-[#2D0B0C] font-arimo bg-[#FAF6F0] pb-24 overflow-x-hidden antialiased relative"
        style={{ fontFamily: "'Arimo', sans-serif" }}
      >
        
        {/* Natural Parchment Paper Texture Layer */}
        <div 
          className="fixed inset-0 opacity-45 pointer-events-none z-0 mix-blend-multiply"
          style={{ 
            backgroundImage: `url(${parchmentBg})`, 
            backgroundRepeat: 'repeat',
            backgroundSize: '450px auto'
          }} 
        />

        {/* Ambient Hathras Heritage Depth Glow Layer */}
        <div 
          className="fixed inset-0 opacity-15 pointer-events-none z-0"
          style={{ 
            backgroundImage: `url(${bgImg})`, 
            backgroundSize: 'cover', 
            backgroundPosition: 'center', 
            backgroundAttachment: 'fixed' 
          }} 
        />

        {/* Subtle Organic Warm Vignette & Grain Filter */}
        <div 
          className="fixed inset-0 pointer-events-none z-0"
          style={{
            background: 'radial-gradient(circle at 50% 20%, rgba(250, 246, 240, 0.4) 0%, rgba(243, 233, 220, 0.7) 70%, rgba(230, 215, 195, 0.9) 100%)'
          }}
        />

        {/* ─────────────────────────────────────────────────────────────
            HEADER HERO SECTION (Design Layout Top Header)
            Clean typography, subtle golden subtitle, top bread-crumbs
        ───────────────────────────────────────────────────────────── */}
        <section className="relative z-10 pt-20 pb-12 sm:pt-28 sm:pb-16 text-center max-w-4xl mx-auto px-4 overflow-hidden">
          
          {/* Three.js Interactive Floating Dust & Crystals Background */}
          <FloatingSpiceCanvas className="absolute inset-0 pointer-events-none opacity-40 z-0" />

          <div className="relative z-10 space-y-4">
            
            {/* Pill Badge */}
            <div className="inline-flex items-center gap-2 px-4 py-1 rounded-full bg-[#8D1B1C]/8 border border-[#D4A64A]/35 text-[#8D1B1C] text-[11px] font-bold uppercase tracking-[0.22em] shadow-2xs">
              <Sparkles className="w-3.5 h-3.5 text-[#E6B747]" />
              <span>Three Generations of Trust • One Legacy of Excellence • Since 1965</span>
            </div>

            {/* Main Header Title */}
            <h1 className="text-4xl sm:text-5xl md:text-6xl font-extrabold uppercase tracking-wide text-[#2D0B0C]">
              Three Generations. One Legacy.
            </h1>

            {/* Subtitle description */}
            <p className="text-sm sm:text-base text-[#5C534E] max-w-2xl mx-auto leading-relaxed">
              A journey of trust, dedication and a passion for Hing — since 1965.
            </p>

            <p className="text-xs sm:text-sm text-[#8D1B1C] font-semibold italic max-w-xl mx-auto leading-relaxed">
              &ldquo;Some businesses are built in a day. A legacy is built over generations. Our story began with a small family venture and grew through years of hard work, industry experience and an enduring commitment to quality.&rdquo;
            </p>

            <div className="pt-2 flex justify-center items-center gap-3">
              <div className="w-12 h-[1px] bg-gradient-to-r from-transparent to-[#D4A64A]" />
              <div className="w-2 h-2 rotate-45 bg-[#8D1B1C]" />
              <div className="w-12 h-[1px] bg-gradient-to-l from-transparent to-[#D4A64A]" />
            </div>
          </div>
        </section>

        {/* ─────────────────────────────────────────────────────────────
            DECORATIVE SPICE HORIZONTAL BANNER (Like Bread Panorama in Layout)
            Media Recommended Ratio: 16:3 (1920x360 px)
        ───────────────────────────────────────────────────────────── */}
        <section className="relative z-10 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-16 sm:mb-24">
          <div className="relative w-full rounded-2xl sm:rounded-3xl overflow-hidden border border-[#D4A64A]/40 shadow-xl aspect-[16/4] sm:aspect-[16/3] bg-gradient-to-r from-[#2D0B0C] via-[#3E0F12] to-[#2D0B0C]">
            <img 
              src={ingredientsImg} 
              alt="Hathras Pure Hing Panorama" 
              className="w-full h-full object-cover opacity-85 hover:scale-103 transition-transform duration-700"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-black/20 pointer-events-none" />
            
            {/* Aspect Ratio Guide Watermark Pill */}
            <div className="absolute bottom-3 right-4 bg-black/60 backdrop-blur-md px-3 py-1 rounded-full border border-white/20 text-[10px] text-white/80 font-bold uppercase tracking-wider">
              Ratio: 16:3 • Authentic Hathras Raw Resins
            </div>
          </div>
        </section>

        {/* Outer Container for Section 1, 2, 3 in Layout */}
        <div className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-24 sm:space-y-32">

          {/* ─────────────────────────────────────────────────────────────
              SECTION 1: STORY & APPOINTMENTS (Left Image + Right Content Card)
              Matches: Top card of reference image with Owner + Operating Hours
              Media Recommended Ratio: 1:1 or 4:5 (800x1000 px)
          ───────────────────────────────────────────────────────────── */}
          <section className="relative">
            {/* Ambient Yellow/Gold Glow Orb (matching reference image) */}
            <div className="absolute -top-12 -right-12 w-48 h-48 bg-[#E6B747]/25 rounded-full blur-3xl pointer-events-none" />

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
              
              {/* Left Image Column (1:1 or 4:5 Ratio) */}
              <div className="lg:col-span-5 relative group">
                <div className="relative rounded-3xl overflow-hidden border border-[#D4A64A]/40 bg-white p-2.5 shadow-xl aspect-[4/5] max-w-md mx-auto">
                  <img 
                    src={content.storyImage || brandStoryImg} 
                    alt="Prabhukul Master Compounding" 
                    className="w-full h-full object-cover rounded-2xl group-hover:scale-105 transition-transform duration-700"
                  />
                  <div className="absolute top-5 left-5 bg-[#8D1B1C] text-white text-[10px] font-extrabold uppercase tracking-widest px-3 py-1 rounded-full shadow-md">
                    Master Artisan
                  </div>
                  <div className="absolute bottom-5 right-5 bg-black/60 backdrop-blur-md text-white text-[9px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-md border border-white/20">
                    Ratio: 4:5 (800x1000)
                  </div>
                </div>
              </div>

              {/* Right Content Column: Heritage & Operations Card */}
              <div className="lg:col-span-7 bg-[#FFFDF9] border border-[#E8DDD0] rounded-3xl p-8 sm:p-10 shadow-lg relative overflow-hidden">
                <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-[#E6B747]/15 to-transparent rounded-bl-full pointer-events-none" />

                <div className="space-y-5">
                  <div className="inline-flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full bg-[#8D1B1C]" />
                    <span className="text-[11px] uppercase tracking-[0.25em] text-[#C8922A] font-bold">
                      Family Journey Since 1965
                    </span>
                  </div>

                  <h2 className="text-3xl sm:text-4xl font-extrabold uppercase tracking-wide text-[#2D0B0C] leading-tight">
                    The Shree Prabhukul Story
                  </h2>

                  <h3 className="text-base sm:text-lg font-bold text-[#8D1B1C]">
                    More than a business, it is our family&apos;s legacy.
                  </h3>

                  <div className="text-xs sm:text-sm text-[#5C534E] leading-relaxed space-y-3 font-arimo">
                    <p>
                      <strong>Shree Prabhukul Hing</strong> carries forward a family journey that began in <strong>1965</strong>. Across three generations, our family has remained connected by one shared purpose: to build a trusted name in the Hing industry through dedication, experience, and lasting relationships.
                    </p>
                    <p>
                      From our grandfather <strong>Late Shri Ram Gopal Ji</strong> establishing <em>Gopal Hing Store</em> in 1965, to founding <em>Ram Gopal &amp; Sons</em> in 1985, and advancing into complete modern manufacturing in 2000 under <strong>Shri Bhagwan Agrawal Ji</strong> and <strong>Late Shri Dharmendra Kumar Agrawal Ji</strong>, our family has nurtured the pure essence of Hathras Hing.
                    </p>
                    <p>
                      In April 2021, <strong>Nakul Singhal</strong> established <em>Dharmendra Kumar &amp; Sons</em> in revered memory of his father and launched <strong>Shree Prabhukul Hing</strong> as our family&apos;s modern hallmark. As we grow across India and global markets, our core compass remains unchanged: <strong>quality, trust, commitment, and relationships</strong>.
                    </p>
                  </div>

                  {/* Operational & Support Timings (matching layout card) */}
                  <div className="pt-4 border-t border-[#F0E6D8] space-y-2.5">
                    <div className="flex items-center gap-2 text-xs font-bold text-[#2D0B0C] uppercase tracking-wider">
                      <Clock className="w-4 h-4 text-[#8D1B1C]" />
                      <span>Facility & Customer Support Timings:</span>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-[#5C534E]">
                      <div className="flex justify-between bg-white px-3 py-2 rounded-xl border border-[#E8DDD0]">
                        <span className="font-semibold">Monday – Friday:</span>
                        <span className="text-[#8D1B1C] font-bold">09:00 AM – 06:00 PM</span>
                      </div>
                      <div className="flex justify-between bg-white px-3 py-2 rounded-xl border border-[#E8DDD0]">
                        <span className="font-semibold">Saturday – Sunday:</span>
                        <span className="text-[#8D1B1C] font-bold">10:00 AM – 04:00 PM</span>
                      </div>
                    </div>
                  </div>

                  {/* Connect Links */}
                  <div className="pt-3 flex items-center gap-4">
                    <Link
                      to="/contact"
                      className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-[#8D1B1C] hover:bg-[#6c1415] text-white text-xs font-bold uppercase tracking-wider transition-colors shadow-sm"
                    >
                      <span>Get In Touch</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                    <a
                      href="https://wa.me/918791008080"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold uppercase tracking-wider transition-colors shadow-sm"
                    >
                      <PhoneCall className="w-3.5 h-3.5" />
                      <span>WhatsApp Direct</span>
                    </a>
                  </div>
                </div>
              </div>

            </div>
          </section>

          {/* ─────────────────────────────────────────────────────────────
              SECTION 2: HERITAGE CRAFT & TRADITIONAL PROCESSING
              Matches: Middle section of reference image (Left Text + Right Circular/Organic Breads)
              Media Recommended Ratio: 4:3 or 16:9 (1200x900 px)
          ───────────────────────────────────────────────────────────── */}
          <section className="relative">
            {/* Ambient Yellow/Gold Glow Orb (matching left of 2nd section in reference) */}
            <div className="absolute -top-10 -left-12 w-48 h-48 bg-[#E6B747]/20 rounded-full blur-3xl pointer-events-none" />

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
              
              {/* Left Text Column */}
              <div className="lg:col-span-6 space-y-5 text-left">
                <div className="inline-flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-[#8D1B1C]" />
                  <span className="text-[11px] uppercase tracking-[0.25em] text-[#C8922A] font-bold">
                    Master Compounding
                  </span>
                </div>

                <h2 className="text-3xl sm:text-4xl md:text-5xl font-extrabold uppercase tracking-tight text-[#2D0B0C] leading-tight">
                  Hand-Compounded Hing Every Batch
                </h2>

                <p className="text-xs sm:text-sm text-[#5C534E] leading-relaxed">
                  Unlike industrial factories that use high-speed friction pulverizers destroying natural volatile oils, Prabhukul employs centuries-old Hathras mortar methods. We blend pure Himalayan Ferula resin with organic wheat/rice carriers and gum arabic, unlocking an intense savory fragrance.
                </p>

                <p className="text-xs sm:text-sm text-[#5C534E] leading-relaxed">
                  Every grain of our asafoetida powder is slow-cured in climate-calibrated Hathras chambers to preserve bioactive coumarins and ensure absolute kitchen freshness.
                </p>

                {/* Quality Verification Checklist */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-2">
                  {qualityChecks.slice(0, 4).map((check, idx) => (
                    <div key={idx} className="flex items-center gap-2 bg-white/80 p-2.5 rounded-xl border border-[#E8DDD0]">
                      <Check className="w-4 h-4 text-emerald-600 shrink-0" strokeWidth={3} />
                      <span className="text-[11.5px] font-bold text-[#2D0B0C]">{check}</span>
                    </div>
                  ))}
                </div>

                <div className="pt-2">
                  <Link
                    to="/shop?category=Hing"
                    className="inline-flex items-center gap-2 px-7 py-3 rounded-full bg-[#8D1B1C] hover:bg-[#6c1415] text-white text-xs font-bold uppercase tracking-widest transition-transform hover:scale-105 shadow-md"
                  >
                    <span>Explore Pure Hing</span>
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                </div>
              </div>

              {/* Right Media Column: Organic Artisan Image with Aspect Ratio Guide */}
              <div className="lg:col-span-6 relative">
                <div className="relative rounded-3xl overflow-hidden border border-[#D4A64A]/40 bg-white p-3 shadow-2xl aspect-[4/3] group">
                  <img 
                    src={brandStoryImg} 
                    alt="Artisan Compounding and Grains" 
                    className="w-full h-full object-cover rounded-2xl group-hover:scale-105 transition-transform duration-700"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent pointer-events-none rounded-2xl" />
                  
                  {/* Aspect Ratio Badge */}
                  <div className="absolute bottom-6 right-6 bg-black/60 backdrop-blur-md text-white text-[10px] font-bold uppercase tracking-wider px-3 py-1 rounded-full border border-white/20">
                    Ratio: 4:3 (1200x900 px)
                  </div>
                </div>
              </div>

            </div>
          </section>

          {/* ─────────────────────────────────────────────────────────────
              SECTION 3: BENEFITS OF HING / PURE INGREDIENTS
              Matches: Section 3 of layout (Heading + Center 3D Interactive Hing Globe + 3 Left & 3 Right Cards)
          ───────────────────────────────────────────────────────────── */}
          <section className="relative text-center py-6">
            
            {/* Header */}
            <div className="max-w-2xl mx-auto mb-14 space-y-3">
              <span className="text-[11px] uppercase tracking-[0.25em] text-[#C8922A] font-bold block">
                Pure Nutritional & Culinary Advantages
              </span>
              <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold uppercase tracking-wide text-[#2D0B0C]">
                Benefits Of Pure Hing
              </h2>
              <p className="text-xs sm:text-sm text-[#5C534E] leading-relaxed">
                Why three generations of Indian home chefs and culinary connoisseurs swear by authentic Hathras asafoetida.
              </p>
              <div className="w-16 h-[1.5px] bg-[#D4A64A] mx-auto mt-2" />
            </div>

            {/* Central 3-Column Layout: Left 3 Cards | Center Three.js Globe | Right 3 Cards */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-center">
              
              {/* Left 3 Benefit Cards */}
              <div className="lg:col-span-4 space-y-4">
                {hingBenefitsList.slice(0, 3).map((item, idx) => (
                  <div 
                    key={idx}
                    className="p-5 sm:p-6 bg-[#FFFDF9] border border-[#E8DDD0] rounded-2xl shadow-xs text-left hover:border-[#D4A64A] hover:shadow-md transition-all duration-300"
                  >
                    <h3 className="text-sm sm:text-base font-extrabold text-[#2D0B0C] uppercase tracking-wide mb-1.5 flex items-center gap-2">
                      <span className="w-2 h-2 rounded-full bg-[#8D1B1C]" />
                      {item.title}
                    </h3>
                    <p className="text-xs text-[#5C534E] leading-relaxed">
                      {item.desc}
                    </p>
                  </div>
                ))}
              </div>

              {/* Center Column: Interactive Three.js 3D Hing Sphere (matches center image in reference layout) */}
              <div className="lg:col-span-4 flex flex-col items-center justify-center relative">
                <div className="relative w-64 h-64 sm:w-72 sm:h-72 rounded-full border-2 border-dashed border-[#D4A64A]/60 p-2 flex items-center justify-center bg-radial from-[#FFFDF9] to-[#FAF6F0] shadow-inner">
                  
                  {/* Three.js Interactive Spice Globe */}
                  <InteractiveSpiceGlobe className="w-full h-full" />

                  {/* Center Emblem overlay */}
                  <div className="absolute inset-0 m-auto w-12 h-12 rounded-full bg-[#8D1B1C]/85 text-[#E6B747] flex items-center justify-center pointer-events-none shadow-md">
                    <Sparkles className="w-5 h-5 animate-pulse" />
                  </div>
                </div>

                <div className="mt-4 text-center">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-[#8D1B1C] bg-[#8D1B1C]/10 px-3 py-1 rounded-full border border-[#8D1B1C]/20">
                    Ratio: 1:1 (Center Circle 600x600)
                  </span>
                </div>
              </div>

              {/* Right 3 Benefit Cards */}
              <div className="lg:col-span-4 space-y-4">
                {hingBenefitsList.slice(3, 6).map((item, idx) => (
                  <div 
                    key={idx}
                    className="p-5 sm:p-6 bg-[#FFFDF9] border border-[#E8DDD0] rounded-2xl shadow-xs text-left hover:border-[#D4A64A] hover:shadow-md transition-all duration-300"
                  >
                    <h3 className="text-sm sm:text-base font-extrabold text-[#2D0B0C] uppercase tracking-wide mb-1.5 flex items-center gap-2">
                      <span className="w-2 h-2 rounded-full bg-[#8D1B1C]" />
                      {item.title}
                    </h3>
                    <p className="text-xs text-[#5C534E] leading-relaxed">
                      {item.desc}
                    </p>
                  </div>
                ))}
              </div>

            </div>
          </section>

          {/* ─────────────────────────────────────────────────────────────
              SECTION 4: TIMELINE & HERITAGE MILESTONES (1965 -> Present)
              Approved Story Source: 3 Generations, One Legacy
          ───────────────────────────────────────────────────────────── */}
          <section className="relative pt-6">
            <div className="text-center mb-12 space-y-2">
              <span className="text-[11px] uppercase tracking-[0.25em] text-[#C8922A] font-bold block">
                Generational Heritage • 1965 to Present
              </span>
              <h2 className="text-3xl sm:text-4xl font-extrabold uppercase tracking-wide text-[#2D0B0C]">
                Six Decades of Heritage &amp; Milestones
              </h2>
              <p className="text-xs sm:text-sm text-[#5C534E] max-w-xl mx-auto">
                How a small family venture in Hathras grew through years of dedication into a trusted national brand.
              </p>
              <div className="w-12 h-[1px] bg-[#D4A64A] mx-auto mt-2" />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {milestones.map((m) => (
                <div 
                  key={m.year} 
                  className="p-6 bg-white border border-[#E8DDD0] rounded-2xl shadow-xs hover:shadow-lg hover:border-[#D4A64A] transition-all duration-300 relative pt-12 flex flex-col justify-between"
                >
                  <div className="absolute top-4 left-6 bg-gradient-to-r from-[#8D1B1C] to-[#5C1112] text-[#FAF6F0] text-xs font-black uppercase tracking-widest px-3.5 py-1 rounded-full shadow-xs border border-[#E6B747]/40">
                    {m.year}
                  </div>
                  <div>
                    <h3 className="text-base font-bold text-[#2D0B0C] tracking-wide mt-1">{m.title}</h3>
                    <p className="text-xs text-[#5C534E] leading-relaxed mt-2.5 font-arimo">{m.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* ─────────────────────────────────────────────────────────────
              PILLARS OF OUR LEGACY (The 4 Guiding Values)
          ───────────────────────────────────────────────────────────── */}
          <section className="relative pt-6">
            <div className="text-center mb-10 space-y-2">
              <span className="text-[11px] uppercase tracking-[0.25em] text-[#C8922A] font-bold block">
                Our Compass
              </span>
              <h2 className="text-2xl sm:text-3xl font-extrabold uppercase tracking-wide text-[#2D0B0C]">
                Guiding Principles
              </h2>
              <div className="w-12 h-[1px] bg-[#D4A64A] mx-auto mt-2" />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {brandValues.map((v) => (
                <div key={v.title} className="p-6 bg-[#FFFDF9] border border-[#E8DDD0] rounded-2xl text-left shadow-xs hover:border-[#D4A64A] transition-all">
                  <div className="w-8 h-8 rounded-full bg-[#8D1B1C]/10 text-[#8D1B1C] flex items-center justify-center font-bold text-xs mb-3">
                    ❖
                  </div>
                  <h4 className="text-sm font-bold text-[#2D0B0C] uppercase tracking-wide">{v.title}</h4>
                  <p className="text-xs text-[#5C534E] leading-relaxed mt-2">{v.desc}</p>
                </div>
              ))}
            </div>
          </section>

          {/* ─────────────────────────────────────────────────────────────
              SECTION 5: SIGNATURE PORTFOLIOS (Digestives & Teas)
              Preserved original content + Defined media ratio 16:9
              Media Recommended Ratio: 16:9 (800x450 px)
          ───────────────────────────────────────────────────────────── */}
          <section className="relative pt-6">
            <div className="text-center mb-12 space-y-2">
              <span className="text-[11px] uppercase tracking-[0.25em] text-[#C8922A] font-bold block">
                Authentic Product Lines
              </span>
              <h2 className="text-3xl sm:text-4xl font-extrabold uppercase tracking-wide text-[#2D0B0C]">
                Signature Collections
              </h2>
              <div className="w-12 h-[1px] bg-[#D4A64A] mx-auto mt-2" />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8">
              {[
                {
                  title: 'Prabhukul Digestives',
                  subtitle: 'शुद्धता और स्वाद की परंपरा',
                  desc: 'Handcrafted digestive aids like Padhar Hajam Churan, sweet Amla Candy, and tangy Anardana, supporting natural wellness and digestion.',
                  image: digestivesImg,
                  ratio: 'Ratio: 16:9 (800x450)',
                  link: '/shop?category=Digestive'
                },
                {
                  title: 'Prabhukul Premium Tea',
                  subtitle: 'Direct from Finest Gardens',
                  desc: 'Authentic organic tea leaves sourced directly from Assam, delivering a rich, malty cup with unmatched flavor and high antioxidants.',
                  image: teaPremiumImg,
                  ratio: 'Ratio: 16:9 (800x450)',
                  link: '/shop?category=Tea'
                },
                {
                  title: 'Diamond Tea Blend',
                  subtitle: 'Epitome of Taste & Purity',
                  desc: 'A premium-tier black tea formulated for connoisseurs, awakening your senses with robust aroma and bold traditional flavor.',
                  image: teaDiamondImg,
                  ratio: 'Ratio: 16:9 (800x450)',
                  link: '/shop?category=Tea'
                },
              ].map((c) => (
                <div 
                  key={c.title} 
                  className="bg-white border border-[#E8DDD0] rounded-2xl overflow-hidden flex flex-col justify-between hover:shadow-xl hover:-translate-y-1 transition-all duration-300 group"
                >
                  <div className="relative aspect-[16/9] overflow-hidden bg-stone-100 border-b border-[#E8DDD0]">
                    <img 
                      src={c.image} 
                      alt={c.title} 
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                    <div className="absolute bottom-2 right-2 bg-black/60 backdrop-blur-md text-[9px] text-white px-2 py-0.5 rounded border border-white/20">
                      {c.ratio}
                    </div>
                  </div>
                  <div className="p-6 space-y-3 flex-1 flex flex-col justify-between">
                    <div className="space-y-1.5">
                      <h3 className="text-lg font-bold text-[#2D0B0C] uppercase tracking-wide">{c.title}</h3>
                      <p className="text-xs text-[#C8922A] font-bold italic">{c.subtitle}</p>
                      <p className="text-xs text-[#5C534E] leading-relaxed pt-1">{c.desc}</p>
                    </div>
                    <div className="pt-3">
                      <Link 
                        to={c.link}
                        className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#8D1B1C] hover:text-[#6c1415]"
                      >
                        <span>View Products</span>
                        <ChevronRight className="w-3.5 h-3.5" />
                      </Link>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* ─────────────────────────────────────────────────────────────
              SECTION 6: MANUFACTURING EXCELLENCE (01, 02, 03 Process)
              Preserved original processSteps
          ───────────────────────────────────────────────────────────── */}
          <section className="relative pt-6">
            <div className="text-center mb-12 space-y-2">
              <span className="text-[11px] uppercase tracking-[0.25em] text-[#C8922A] font-bold block">
                Standardized Craft
              </span>
              <h2 className="text-3xl sm:text-4xl font-extrabold uppercase tracking-wide text-[#2D0B0C]">
                Manufacturing Excellence
              </h2>
              <div className="w-12 h-[1px] bg-[#D4A64A] mx-auto mt-2" />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {processSteps.map((p) => (
                <div key={p.step} className="p-7 bg-[#FFFDF9] border border-[#E8DDD0] rounded-2xl relative shadow-xs hover:border-[#D4A64A] transition-all">
                  <span className="text-4xl font-black text-[#D4A64A]/30 absolute top-4 right-6">{p.step}</span>
                  <h3 className="text-base font-bold text-[#2D0B0C] uppercase tracking-wider mt-2">{p.title}</h3>
                  <p className="text-xs text-[#5C534E] leading-relaxed mt-2.5">{p.desc}</p>
                </div>
              ))}
            </div>
          </section>

          {/* ─────────────────────────────────────────────────────────────
              SECTION 7: ACCREDITATIONS & FINAL LUXURY CTA
              Preserved all Certifications and CTA
          ───────────────────────────────────────────────────────────── */}
          <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center pt-8 border-t border-[#E8DDD0]">
            
            {/* Left 7 Columns: Certifications Cards */}
            <div className="lg:col-span-7 space-y-6">
              <div>
                <span className="text-[10px] uppercase tracking-[0.25em] text-[#C8922A] font-bold block">
                  Official Recognition
                </span>
                <h2 className="text-2xl sm:text-3xl font-extrabold uppercase tracking-wide text-[#2D0B0C] mt-1">
                  Certifications & Trust
                </h2>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {certifications.slice(0, 3).map((cert) => (
                  <div 
                    key={cert.id}
                    className="p-5 bg-white border border-[#E8DDD0] rounded-2xl text-center shadow-xs hover:border-[#D4A64A] transition-all flex flex-col items-center justify-between"
                  >
                    <div className="w-10 h-10 rounded-full bg-[#8D1B1C]/10 text-[#8D1B1C] flex items-center justify-center mb-3">
                      <ShieldCheck className="w-5 h-5" />
                    </div>
                    <div>
                      <h4 className="text-xs font-bold text-[#2D0B0C] uppercase tracking-wider">{cert.title}</h4>
                      <p className="text-[11px] text-[#5C534E] mt-1 line-clamp-3 leading-relaxed">{cert.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Right 5 Columns: Final CTA Card */}
            <div className="lg:col-span-5 bg-gradient-to-br from-[#3E0F12] to-[#2D0B0C] text-white p-8 sm:p-10 rounded-3xl shadow-xl space-y-4">
              <span className="text-[#E6B747] text-[10px] font-extrabold uppercase tracking-[0.25em] block">
                Taste The Heritage
              </span>
              <h2 className="text-2xl sm:text-3xl font-extrabold uppercase leading-tight tracking-wide">
                Experience Authentic Hathras Taste
              </h2>
              <p className="text-xs text-gray-300 leading-relaxed font-arimo">
                Bring restaurant-quality aroma and verified GI-tagged pure asafoetida into your home cooking today.
              </p>
              <div className="pt-3">
                <Link
                  to="/shop"
                  className="inline-flex items-center gap-2 px-7 py-3 rounded-full bg-[#E6B747] hover:bg-[#d8a836] text-[#2D0B0C] text-xs font-extrabold uppercase tracking-widest transition-transform hover:scale-105 shadow-md"
                >
                  <span>Shop Catalog</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </div>

          </section>

        </div>

      </div>
    </>
  );
}
