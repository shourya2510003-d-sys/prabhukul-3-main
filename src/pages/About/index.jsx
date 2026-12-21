import React, { useState, useEffect } from 'react';
import SEO from '../../components/common/SEO';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Timeline } from '../../components/ui/timeline';
import { ArrowRight, Sparkles, Award, ShieldCheck, HeartHandshake, CheckCircle2, MapPin } from 'lucide-react';

// Verified images for story showcase
import aboutHing1 from '../../assets/images/about-hing-1.jpg';
import aboutHing2 from '../../assets/images/about-hing-2.jpg';
import aboutDigestives from '../../assets/images/about-digestives.jpg';
import aboutTea from '../../assets/images/about-tea.jpg';
import ingredientsComposite from '../../assets/images/uploaded-ingredients-composite.png';
import compoundBenefits from '../../assets/images/uploaded-hing-compound-benefits.jpg';

function MobileTimelineCarousel({ cards }) {
  const [activeIdx, setActiveIdx] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setActiveIdx((prev) => (prev + 1) % cards.length);
    }, 3000);
    return () => clearInterval(timer);
  }, [cards.length]);

  const card = cards[activeIdx];

  return (
    <div className="sm:hidden max-w-4xl pt-2">
      <div className="relative overflow-hidden rounded-2xl">
        <motion.div
          key={activeIdx}
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, ease: 'easeOut' }}
          className="rounded-2xl overflow-hidden border border-[#E8DDD0] bg-white p-3 shadow-[0_4px_20px_rgba(45,11,12,0.04)]"
        >
          <div className="relative aspect-[3/2] w-full overflow-hidden rounded-xl bg-[#FAF6F0]">
            <img
              src={card.img}
              alt={card.alt}
              loading="lazy"
              decoding="async"
              className={`w-full h-full object-cover ${card.imgClass || ''}`}
            />
          </div>
          <div className="pt-3">
            <h5 className="font-bold text-sm text-[#2D0B0C]">{card.title}</h5>
            <p className="text-xs text-[#5C534E] mt-0.5">{card.desc}</p>
          </div>
        </motion.div>
      </div>
      <div className="flex items-center justify-center gap-1.5 mt-3">
        {cards.map((_, idx) => (
          <button
            key={idx}
            type="button"
            onClick={() => setActiveIdx(idx)}
            aria-label={`Slide ${idx + 1}`}
            className={`h-1.5 rounded-full transition-all duration-300 cursor-pointer ${
              activeIdx === idx ? 'w-5 bg-[#8D1B1C]' : 'w-1.5 bg-[#8D1B1C]/25'
            }`}
          />
        ))}
      </div>
    </div>
  );
}

const timelineData = [
  {
    title: "1965",
    content: (
      <div className="space-y-4">
        <div className="inline-flex items-center gap-2 px-3.5 py-1 bg-[#8D1B1C]/8 text-[#8D1B1C] text-[11px] font-bold rounded-full border border-[#8D1B1C]/20 uppercase tracking-wider">
          <span className="w-1.5 h-1.5 rounded-full bg-[#8D1B1C]" />
          The Foundation • Gopal Hing Store
        </div>
        <h4 className="text-2xl sm:text-3xl font-serif font-bold text-[#2D0B0C] leading-snug">
          The Beginning: Gopal Hing Store
        </h4>
        <p className="text-[14px] sm:text-[15px] text-[#5C534E] leading-relaxed max-w-3xl">
          Our journey began in 1965, when our grandfather, <strong>Late Shri Ram Gopal Ji</strong>, laid the foundation of the family business with <strong>Gopal Hing Store</strong> in Hathras. His hard work, core values, and understanding of the raw asafoetida trade created the foundation on which the next generations would build.
        </p>

        {/* Responsive Image Showcase (Clean Auto-Sliding Vertical Carousel on Mobile, 2-Col Grid on Desktop) */}
        <MobileTimelineCarousel
          cards={[
            {
              img: '/assets/images/founder-1965-poster.jpg',
              alt: '1965 The Beginning - Ram Gopal and Sons, Hathras',
              title: '1965 — The Beginning',
              desc: 'Late Shri Ram Gopal Ji laid the foundation of Ram Gopal & Sons in Hathras',
            },
            {
              img: '/assets/images/journey-1965-shop.jpg',
              alt: 'Our Journey of Trust & Purity - Ram Gopal & Sons, Hathras',
              title: 'Our Journey of Trust & Purity',
              desc: 'From a small shop in Hathras to a legacy of wellness',
            },
          ]}
        />

        <div className="hidden sm:grid sm:grid-cols-2 gap-5 max-w-4xl pt-2">
          <div className="rounded-2xl overflow-hidden border border-[#E8DDD0] bg-white p-3 shadow-[0_4px_20px_rgba(45,11,12,0.04)] hover:shadow-lg hover:-translate-y-1 transition-all duration-300">
            <div className="relative aspect-[3/2] w-full overflow-hidden rounded-xl bg-[#FAF6F0]">
              <img
                src="/assets/images/founder-1965-poster.jpg"
                alt="1965 The Beginning - Ram Gopal and Sons, Hathras"
                loading="lazy"
                decoding="async"
                className="w-full h-full object-cover hover:scale-103 transition-transform duration-500"
              />
            </div>
            <div className="pt-3">
              <p className="text-[13px] text-[#2D0B0C] font-bold">1965 — The Beginning</p>
              <p className="text-[11.5px] text-[#7A6F68] mt-0.5">Late Shri Ram Gopal Ji laid the foundation of Ram Gopal &amp; Sons in Hathras</p>
            </div>
          </div>

          <div className="rounded-2xl overflow-hidden border border-[#E8DDD0] bg-white p-3 shadow-[0_4px_20px_rgba(45,11,12,0.04)] hover:shadow-lg hover:-translate-y-1 transition-all duration-300">
            <div className="relative aspect-[3/2] w-full overflow-hidden rounded-xl bg-[#FAF6F0]">
              <img
                src="/assets/images/journey-1965-shop.jpg"
                alt="Our Journey of Trust & Purity - Ram Gopal & Sons, Hathras"
                loading="lazy"
                decoding="async"
                className="w-full h-full object-cover hover:scale-103 transition-transform duration-500"
              />
            </div>
            <div className="pt-3">
              <p className="text-[13px] text-[#2D0B0C] font-bold">Our Journey of Trust &amp; Purity</p>
              <p className="text-[11.5px] text-[#7A6F68] mt-0.5">From a small shop in Hathras to a legacy of wellness</p>
            </div>
          </div>
        </div>
      </div>
    ),
  },
  {
    title: "1985",
    content: (
      <div className="space-y-4">
        <div className="inline-flex items-center gap-2 px-3.5 py-1 bg-[#8D1B1C]/8 text-[#8D1B1C] text-[11px] font-bold rounded-full border border-[#8D1B1C]/20 uppercase tracking-wider">
          <span className="w-1.5 h-1.5 rounded-full bg-[#8D1B1C]" />
          The Trading Chapter • Ram Gopal &amp; Sons
        </div>
        <h4 className="text-2xl sm:text-3xl font-serif font-bold text-[#2D0B0C] leading-snug">
          Ram Gopal &amp; Sons: Taking the Legacy Forward
        </h4>
        <p className="text-[14px] sm:text-[15px] text-[#5C534E] leading-relaxed max-w-3xl">
          In 1985, the family took the next step by establishing <strong>Ram Gopal &amp; Sons</strong>. This chapter marked the beginning of a more structured journey in Hing trading. With growing experience and strong business relationships, the family continued to strengthen its presence in the industry.
        </p>

        <MobileTimelineCarousel
          cards={[
            {
              img: ingredientsComposite,
              alt: 'Structured Trading Network',
              title: 'Structured Trading Network',
              desc: 'Expanded relationships across regional mandis and merchants',
            },
            {
              img: compoundBenefits,
              alt: 'Compounding Perfection',
              title: 'Compounding Perfection',
              desc: 'Standardized natural blend ratios for authentic Indian aroma',
            },
          ]}
        />
        <div className="hidden sm:grid sm:grid-cols-2 gap-5 max-w-4xl pt-2">
          <div className="rounded-2xl overflow-hidden border border-[#E8DDD0] bg-white p-3 shadow-[0_4px_20px_rgba(45,11,12,0.04)] hover:shadow-lg transition-all duration-300">
            <div className="relative aspect-[4/3] w-full overflow-hidden rounded-xl bg-stone-100">
              <img
                src={ingredientsComposite}
                alt="Hathras Spices Trading"
                loading="lazy"
                decoding="async"
                className="w-full h-full object-cover hover:scale-103 transition-transform duration-500"
              />
            </div>
            <div className="pt-3">
              <p className="text-[13px] text-[#2D0B0C] font-bold">Structured Trading Network</p>
              <p className="text-[11.5px] text-[#7A6F68] mt-0.5">Expanded relationships across regional mandis and merchants</p>
            </div>
          </div>

          <div className="rounded-2xl overflow-hidden border border-[#E8DDD0] bg-white p-3 shadow-[0_4px_20px_rgba(45,11,12,0.04)] hover:shadow-lg transition-all duration-300">
            <div className="relative aspect-[4/3] w-full overflow-hidden rounded-xl bg-stone-100">
              <img
                src={compoundBenefits}
                alt="Pure Spices Portfolio"
                loading="lazy"
                decoding="async"
                className="w-full h-full object-cover hover:scale-103 transition-transform duration-500"
              />
            </div>
            <div className="pt-3">
              <p className="text-[13px] text-[#2D0B0C] font-bold">Compounding Perfection</p>
              <p className="text-[11.5px] text-[#7A6F68] mt-0.5">Standardized natural blend ratios for authentic Indian aroma</p>
            </div>
          </div>
        </div>
      </div>
    ),
  },
  {
    title: "2000",
    content: (
      <div className="space-y-4">
        <div className="inline-flex items-center gap-2 px-3.5 py-1 bg-[#8D1B1C]/8 text-[#8D1B1C] text-[11px] font-bold rounded-full border border-[#8D1B1C]/20 uppercase tracking-wider">
          <span className="w-1.5 h-1.5 rounded-full bg-[#8D1B1C]" />
          Manufacturing Begins • In-House Facility
        </div>
        <h4 className="text-2xl sm:text-3xl font-serif font-bold text-[#2D0B0C] leading-snug">
          From Trading to Manufacturing
        </h4>
        <p className="text-[14px] sm:text-[15px] text-[#5C534E] leading-relaxed max-w-3xl">
          In 2000, the family entered a new phase by setting up its own manufacturing unit in Hathras. This important step was led by <strong>Shri Bhagwan Agrawal Ji</strong> and <strong>Late Shri Dharmendra Kumar Agrawal Ji</strong>. Moving from trading into manufacturing gave the business a stronger role in the making and quality of its products, while building on the knowledge and experience accumulated over the years.
        </p>

        <MobileTimelineCarousel
          cards={[
            {
              img: ingredientsComposite,
              alt: 'Structured Trading Network',
              title: 'Structured Trading Network',
              desc: 'Expanded relationships across regional mandis and merchants',
            },
            {
              img: compoundBenefits,
              alt: 'Compounding Perfection',
              title: 'Compounding Perfection',
              desc: 'Standardized natural blend ratios for authentic Indian aroma',
            },
          ]}
        />
        <div className="hidden sm:grid sm:grid-cols-2 gap-5 max-w-4xl pt-2">
          <div className="snap-start shrink-0 rounded-2xl overflow-hidden border border-[#E8DDD0] bg-white p-3 shadow-[0_4px_20px_rgba(45,11,12,0.04)] hover:shadow-lg transition-all duration-300">
            <div className="relative aspect-[4/3] w-full overflow-hidden rounded-xl bg-stone-100">
              <img
                src={aboutHing2}
                alt="Manufacturing Facility"
                loading="lazy"
                decoding="async"
                className="w-full h-full object-cover hover:scale-103 transition-transform duration-500"
              />
            </div>
            <div className="pt-3">
              <p className="text-[13px] text-[#2D0B0C] font-bold">In-House Production Unit</p>
              <p className="text-[11.5px] text-[#7A6F68] mt-0.5">Modernized hygienic chambers with traditional Hathras methods</p>
            </div>
          </div>

          <div className="rounded-2xl overflow-hidden border border-[#E8DDD0] bg-white p-3 shadow-[0_4px_20px_rgba(45,11,12,0.04)] hover:shadow-lg transition-all duration-300">
            <div className="relative aspect-[4/3] w-full overflow-hidden rounded-xl bg-stone-100">
              <img
                src={aboutDigestives}
                alt="Digestives Extension"
                loading="lazy"
                decoding="async"
                className="w-full h-full object-cover hover:scale-103 transition-transform duration-500"
              />
            </div>
            <div className="pt-3">
              <p className="text-[13px] text-[#2D0B0C] font-bold">Digestives Extension</p>
              <p className="text-[11.5px] text-[#7A6F68] mt-0.5">Authentic Hing Goli, Peda, and Churan formulations</p>
            </div>
          </div>
        </div>
      </div>
    ),
  },
  {
    title: "2020",
    content: (
      <div className="space-y-4">
        <div className="inline-flex items-center gap-2 px-3.5 py-1 bg-[#8D1B1C]/8 text-[#8D1B1C] text-[11px] font-bold rounded-full border border-[#8D1B1C]/20 uppercase tracking-wider">
          <span className="w-1.5 h-1.5 rounded-full bg-[#8D1B1C]" />
          A Personal Loss • Enduring Inspiration
        </div>
        <h4 className="text-2xl sm:text-3xl font-serif font-bold text-[#2D0B0C] leading-snug">
          A Personal Loss, and the Resolve to Continue
        </h4>
        <p className="text-[14px] sm:text-[15px] text-[#5C534E] leading-relaxed max-w-3xl">
          In 2020, during the COVID-19 pandemic, the family lost <strong>Late Shri Dharmendra Kumar Agrawal Ji</strong>. His passing was a deeply personal loss. The values, dedication, and hard work he had brought to the family business, however, remained an enduring source of inspiration.
        </p>

        <div className="p-6 sm:p-8 bg-white border border-[#E8DDD0] rounded-2xl max-w-3xl shadow-sm relative overflow-hidden">
          <div className="w-2 h-full bg-[#8D1B1C] absolute top-0 left-0" />
          <p className="text-base sm:text-lg text-[#8D1B1C] italic font-serif leading-relaxed pl-2">
            &ldquo;His memory and his enduring work ethic remain the foundation upon which our renewed journey stands.&rdquo;
          </p>
        </div>
      </div>
    ),
  },
  {
    title: "APR 2021",
    content: (
      <div className="space-y-4">
        <div className="inline-flex items-center gap-2 px-3.5 py-1 bg-[#8D1B1C]/8 text-[#8D1B1C] text-[11px] font-bold rounded-full border border-[#8D1B1C]/20 uppercase tracking-wider">
          <span className="w-1.5 h-1.5 rounded-full bg-[#8D1B1C]" />
          A New Firm &amp; Brand • Modern Era
        </div>
        <h4 className="text-2xl sm:text-3xl font-serif font-bold text-[#2D0B0C] leading-snug">
          Dharmendra Kumar &amp; Sons and Shree Prabhukul Hing
        </h4>
        <p className="text-[14px] sm:text-[15px] text-[#5C534E] leading-relaxed max-w-3xl">
          In April 2021, <strong>Nakul Singhal</strong> established a new firm, <strong>Dharmendra Kumar &amp; Sons</strong>, in memory of his father and to carry the family legacy forward. Alongside this new chapter, the brand <strong>Shree Prabhukul Hing</strong> was established as the family’s brand identity. It represents a renewed commitment to take the experience and values of the previous generations to more customers and markets.
        </p>

        <MobileTimelineCarousel
          cards={[
            {
              img: ingredientsComposite,
              alt: 'Structured Trading Network',
              title: 'Structured Trading Network',
              desc: 'Expanded relationships across regional mandis and merchants',
            },
            {
              img: compoundBenefits,
              alt: 'Compounding Perfection',
              title: 'Compounding Perfection',
              desc: 'Standardized natural blend ratios for authentic Indian aroma',
            },
          ]}
        />
        <div className="hidden sm:grid sm:grid-cols-2 gap-5 max-w-4xl pt-2">
          <div className="rounded-2xl overflow-hidden border border-[#E8DDD0] bg-white p-3 shadow-[0_4px_20px_rgba(45,11,12,0.04)] hover:shadow-lg transition-all duration-300">
            <div className="relative aspect-[4/3] w-full overflow-hidden rounded-xl bg-stone-100">
              <img
                src={aboutHing1}
                alt="Shree Prabhukul Brand Identity"
                loading="lazy"
                decoding="async"
                className="w-full h-full object-cover hover:scale-103 transition-transform duration-500"
              />
            </div>
            <div className="pt-3">
              <p className="text-[13px] text-[#2D0B0C] font-bold">Brand Identity Established</p>
              <p className="text-[11.5px] text-[#7A6F68] mt-0.5">Food-grade sealed packaging and GI/ODOP accreditation</p>
            </div>
          </div>

          <div className="rounded-2xl overflow-hidden border border-[#E8DDD0] bg-white p-3 shadow-[0_4px_20px_rgba(45,11,12,0.04)] hover:shadow-lg transition-all duration-300">
            <div className="relative aspect-[4/3] w-full overflow-hidden rounded-xl bg-stone-100">
              <img
                src={aboutTea}
                alt="Assam Teas and Spices"
                loading="lazy"
                decoding="async"
                className="w-full h-full object-cover hover:scale-103 transition-transform duration-500"
              />
            </div>
            <div className="pt-3">
              <p className="text-[13px] text-[#2D0B0C] font-bold">Portfolio Expansion</p>
              <p className="text-[11.5px] text-[#7A6F68] mt-0.5">Premium Assam teas and authentic digestive confections</p>
            </div>
          </div>
        </div>
      </div>
    ),
  },
  {
    title: "Today",
    content: (
      <div className="space-y-4">
        <div className="inline-flex items-center gap-2 px-3.5 py-1 bg-[#8D1B1C]/8 text-[#8D1B1C] text-[11px] font-bold rounded-full border border-[#8D1B1C]/20 uppercase tracking-wider">
          <span className="w-1.5 h-1.5 rounded-full bg-[#8D1B1C]" />
          Carrying The Legacy Forward
        </div>
        <h4 className="text-2xl sm:text-3xl font-serif font-bold text-[#2D0B0C] leading-snug">
          Today — Carrying the Legacy Forward
        </h4>
        <p className="text-[14px] sm:text-[15px] text-[#5C534E] leading-relaxed max-w-3xl">
          Today, <strong>Shree Prabhukul Hing</strong> continues a journey that began with Gopal Hing Store in 1965. With the experience of three generations behind us, we look ahead to building our brand, strengthening our manufacturing and business capabilities, and expanding our reach across India and international markets. As we grow, our guiding values remain the same: <strong>quality, trust, commitment, and relationships</strong>.
        </p>

        {/* 4 Guiding Values Cards */}
        <div className="p-4 sm:p-7 bg-white border border-[#E8DDD0] rounded-2xl max-w-3xl shadow-sm">
          <p className="text-xs font-bold uppercase tracking-widest text-[#8D1B1C] mb-3.5 sm:mb-4">Our Guiding Values</p>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4 text-left">
            {[
              { title: 'Quality', desc: 'Pure Ferula resin without fillers' },
              { title: 'Trust', desc: '60 years of customer honesty' },
              { title: 'Commitment', desc: 'Upholding family standards' },
              { title: 'Relationships', desc: 'Long-term customer care' },
            ].map((val, idx) => (
              <div
                key={val.title}
                className="bg-[#FAF6F0] p-3.5 sm:p-4 rounded-xl border border-[#E8DDD0]/90 border-t-2 border-t-[#8D1B1C]/75 hover:shadow-xs transition-shadow flex flex-col justify-between min-w-0"
              >
                <div>
                  <span className="text-[10px] font-bold text-[#8D1B1C]/70 tracking-wider block mb-1">
                    0{idx + 1}
                  </span>
                  <span className="block text-[13px] sm:text-sm font-extrabold text-[#2D0B0C] break-words leading-snug">
                    {val.title}
                  </span>
                </div>
                <span className="text-[11px] text-[#5C534E] mt-1.5 block leading-relaxed">
                  {val.desc}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="pt-2 flex flex-wrap gap-4">
          <Link
            to="/shop"
            className="inline-flex items-center gap-2 px-7 py-3 rounded-xl bg-[#8D1B1C] hover:bg-[#6f1516] text-white text-xs font-bold uppercase tracking-wider transition-colors shadow-sm"
          >
            <span>Explore Catalog</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
          <Link
            to="/contact"
            className="inline-flex items-center gap-2 px-7 py-3 rounded-xl border border-[#8D1B1C] text-[#8D1B1C] hover:bg-[#8D1B1C]/5 text-xs font-bold uppercase tracking-wider transition-colors"
          >
            <span>Contact Family Team</span>
          </Link>
        </div>
      </div>
    ),
  },
];

export default function About() {
  return (
    <>
      <SEO 
        title="Three Generations. One Legacy. | Shree Prabhukul Hing" 
        description="A journey of trust, dedication and a passion for Hing — since 1965. Read our story and milestones from Gopal Hing Store to Shree Prabhukul Hing." 
      />

      <div className="relative w-full min-h-screen bg-[#FAF6F0] text-[#2D0B0C] font-sans antialiased overflow-x-hidden">
        
        {/* Heritage Sunlight Leaves Backdrop (Landscape orientation) */}
        <div 
          className="fixed inset-0 pointer-events-none z-0 opacity-40 bg-cover bg-center bg-no-repeat mix-blend-multiply"
          style={{ backgroundImage: "url('/assets/about-sunlight-leaves-bg.jpg')" }}
        />

        {/* Natural Architectural Daylight & Window Shadow Backdrop */}
        <div className="sunlight-window-effect z-0">
          <div className="real-window-shadow" />
          <div className="real-window-dapple" />
        </div>

        {/* ─────────────────────────────────────────────────────────────
            RICH EDITORIAL HERO SECTION (Fills laptop screen handsomely)
        ───────────────────────────────────────────────────────────── */}
        <section className="relative z-10 border-b border-[#EBE3D5]/80 pt-16 pb-16 sm:pt-20 sm:pb-20 px-4 sm:px-6 lg:px-12">
          <div className="max-w-7xl mx-auto">
            
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
              
              {/* Left Column: Heading, Subtitle & Family Quote Card */}
              <motion.div 
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: false, amount: 0.2 }}
                transition={{ duration: 0.7, ease: [0.25, 0.1, 0.25, 1] }}
                className="hidden lg:block lg:col-span-7 space-y-6 text-left order-2 lg:order-1"
              >
                
                <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#8D1B1C]/8 border border-[#D4A64A]/35 text-[#8D1B1C] text-[11px] font-bold uppercase tracking-[0.22em] shadow-2xs">
                  <Sparkles className="w-3.5 h-3.5 text-[#E6B747]" />
                  <span>Est. 1965 • Hathras Asafoetida Heritage</span>
                </div>

                <h1 className="text-4xl sm:text-5xl lg:text-6xl font-serif font-extrabold text-[#2D0B0C] tracking-tight leading-[1.12]">
                  Three Generations. <br className="hidden sm:inline" />
                  <span className="text-[#8D1B1C]">One Legacy.</span>
                </h1>

                <p className="text-base sm:text-lg text-[#5C534E] font-medium max-w-xl leading-relaxed">
                  A journey of trust, dedication and an enduring passion for pure Hathras Hing — across six decades.
                </p>

                {/* Legacy Quote Callout Box */}
                <div className="relative bg-white/95 backdrop-blur-md border border-[#E8DDD0] rounded-2xl p-6 sm:p-7 shadow-[0_8px_30px_rgba(45,11,12,0.05)] max-w-xl overflow-hidden">
                  <div className="w-1.5 h-full bg-[#8D1B1C] absolute top-0 left-0" />
                  <p className="text-sm sm:text-[15px] text-[#3E0F12] italic leading-relaxed font-serif pl-2">
                    &ldquo;Some businesses are built in a day. A legacy is built over generations. Our story began with a small family venture and grew through years of hard work, industry experience and an enduring commitment to quality.&rdquo;
                  </p>
                  <p className="text-[11px] uppercase tracking-wider text-[#C8922A] font-bold mt-3 pl-2">
                    — Shree Prabhukul Hing Family
                  </p>
                </div>

                {/* 3 Quick Pillar Badges */}
                <div className="grid grid-cols-3 gap-3 pt-2 max-w-xl">
                  <div className="bg-white/80 p-3 rounded-xl border border-[#E8DDD0] text-center">
                    <span className="block text-xl font-bold font-serif text-[#8D1B1C]">1965</span>
                    <span className="text-[10.5px] text-[#5C534E] font-medium">Foundation Year</span>
                  </div>
                  <div className="bg-white/80 p-3 rounded-xl border border-[#E8DDD0] text-center">
                    <span className="block text-xl font-bold font-serif text-[#8D1B1C]">3 Gen</span>
                    <span className="text-[10.5px] text-[#5C534E] font-medium">Of Family Trust</span>
                  </div>
                  <div className="bg-white/80 p-3 rounded-xl border border-[#E8DDD0] text-center">
                    <span className="block text-xl font-bold font-serif text-[#8D1B1C]">100%</span>
                    <span className="text-[10.5px] text-[#5C534E] font-medium">Hathras Pure</span>
                  </div>
                </div>

              </motion.div>

              {/* Right Column: High-Impact Visual Showcase filling the laptop screen */}
              <motion.div 
                initial={{ opacity: 0, scale: 0.94 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: false, amount: 0.2 }}
                transition={{ duration: 0.8, ease: [0.25, 0.1, 0.25, 1], delay: 0.15 }}
                className="lg:col-span-5 relative order-1 lg:order-2"
              >
                <div className="relative rounded-3xl overflow-hidden border-2 border-[#D4A64A]/60 bg-gradient-to-b from-[#FAF6F0] to-white p-2.5 sm:p-3.5 shadow-[0_20px_50px_rgba(141,27,28,0.16)]">
                  <div className="relative aspect-[4/5] w-full overflow-hidden rounded-2xl bg-stone-100">
                    <img 
                      src="/assets/images/about-hero-legacy.jpg" 
                      alt="Three Generations. One Legacy. - Shree Prabhukul Hing" 
                      className="w-full h-full object-cover"
                    />
                  </div>
                </div>
              </motion.div>

            </div>

          </div>
        </section>

        {/* ─────────────────────────────────────────────────────────────
            ACETERNITY SCROLL-DRIVEN TIMELINE (Expanded & Polished)
        ───────────────────────────────────────────────────────────── */}
        <section className="relative z-10 w-full overflow-clip">
          <Timeline 
            data={timelineData} 
            headerCategory="Chronological Milestones"
            headerTitle="Six Decades of Heritage"
            headerSubtitle="Follow our journey from Gopal Hing Store in 1965 to modern manufacturing and national expansion with Shree Prabhukul Hing."
          />
        </section>

        {/* ─────────────────────────────────────────────────────────────
            HERITAGE FOOTER BANNER
        ───────────────────────────────────────────────────────────── */}
        <section className="relative z-10 bg-[#2D0B0C] text-white py-16 px-4 sm:px-6 lg:px-8 text-center border-t border-[#E8DDD0]">
          <div className="max-w-3xl mx-auto space-y-5">
            <span className="text-[#E6B747] text-xs font-bold uppercase tracking-[0.25em] block">
              Shree Prabhukul Hing
            </span>
            <h2 className="text-3xl sm:text-4xl font-serif font-bold leading-snug">
              Three Generations of Trust. <br className="hidden sm:inline" />One Legacy of Excellence.
            </h2>
            <p className="text-sm text-[#E0D5C7] max-w-xl mx-auto leading-relaxed">
              Experience the genuine aroma and culinary purity of authentic Hathras hing crafted with generational dedication.
            </p>
            <div className="pt-2 flex flex-wrap justify-center gap-4">
              <Link
                to="/shop"
                className="px-8 py-3 rounded-lg bg-[#E6B747] hover:bg-[#d8a836] text-[#2D0B0C] text-xs font-bold uppercase tracking-wider transition-colors shadow-xs"
              >
                Browse Products
              </Link>
              <Link
                to="/contact"
                className="px-8 py-3 rounded-lg border border-white/30 hover:bg-white/10 text-white text-xs font-bold uppercase tracking-wider transition-colors"
              >
                Contact Us
              </Link>
            </div>
          </div>
        </section>

      </div>
    </>
  );
}
