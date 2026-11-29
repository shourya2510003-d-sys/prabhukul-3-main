import React from 'react';
import SEO from '../../components/common/SEO';
import { Link } from 'react-router-dom';
import { Timeline } from '../../components/ui/timeline';
import { ArrowRight, Sparkles, ShieldCheck, HeartHandshake } from 'lucide-react';

// Verified images for story showcase
import aboutHing1 from '../../assets/images/about-hing-1.jpg';
import aboutHing2 from '../../assets/images/about-hing-2.jpg';
import aboutDigestives from '../../assets/images/about-digestives.jpg';
import aboutTea from '../../assets/images/about-tea.jpg';
import ingredientsComposite from '../../assets/images/uploaded-ingredients-composite.png';
import compoundBenefits from '../../assets/images/uploaded-hing-compound-benefits.jpg';

const timelineData = [
  {
    title: "1965",
    content: (
      <div className="space-y-4">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-[#8D1B1C]/8 text-[#8D1B1C] text-[11px] font-bold rounded-full border border-[#8D1B1C]/15 uppercase tracking-wider">
          <span className="w-1.5 h-1.5 rounded-full bg-[#8D1B1C]" />
          The Foundation • Gopal Hing Store
        </div>
        <h4 className="text-xl sm:text-2xl font-serif font-bold text-[#2D0B0C] leading-snug">
          The Beginning: Gopal Hing Store
        </h4>
        <p className="text-[14px] sm:text-[15px] text-[#5C534E] leading-relaxed max-w-2xl">
          Our journey began in 1965, when our grandfather, <strong>Late Shri Ram Gopal Ji</strong>, laid the foundation of the family business with <strong>Gopal Hing Store</strong> in Hathras. His hard work, core values, and understanding of the raw asafoetida trade created the foundation on which the next generations would build.
        </p>

        {/* Responsive Image Showcase */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 max-w-2xl pt-2">
          <div className="rounded-xl overflow-hidden border border-[#E8DDD0] bg-white p-2.5 shadow-xs transition-shadow hover:shadow-md">
            <img
              src={aboutHing1}
              alt="Hathras Traditional Hing Sourcing"
              loading="lazy"
              decoding="async"
              className="h-44 sm:h-52 w-full rounded-lg object-cover"
            />
            <p className="text-[12px] text-[#2D0B0C] font-semibold pt-2">Raw Resin Selection</p>
            <p className="text-[11px] text-[#7A6F68]">Authentic organic sourcing from cold arid mountain valleys</p>
          </div>
          <div className="rounded-xl overflow-hidden border border-[#E8DDD0] bg-white p-2.5 shadow-xs transition-shadow hover:shadow-md">
            <img
              src={aboutHing2}
              alt="Traditional Mortar Craft"
              loading="lazy"
              decoding="async"
              className="h-44 sm:h-52 w-full rounded-lg object-cover"
            />
            <p className="text-[12px] text-[#2D0B0C] font-semibold pt-2">Traditional Mortar Craft</p>
            <p className="text-[11px] text-[#7A6F68]">Time-honored hand-compounding preserves volatile oils</p>
          </div>
        </div>
      </div>
    ),
  },
  {
    title: "1985",
    content: (
      <div className="space-y-4">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-[#8D1B1C]/8 text-[#8D1B1C] text-[11px] font-bold rounded-full border border-[#8D1B1C]/15 uppercase tracking-wider">
          <span className="w-1.5 h-1.5 rounded-full bg-[#8D1B1C]" />
          The Trading Chapter • Ram Gopal &amp; Sons
        </div>
        <h4 className="text-xl sm:text-2xl font-serif font-bold text-[#2D0B0C] leading-snug">
          Ram Gopal &amp; Sons: Taking the Legacy Forward
        </h4>
        <p className="text-[14px] sm:text-[15px] text-[#5C534E] leading-relaxed max-w-2xl">
          In 1985, the family took the next step by establishing <strong>Ram Gopal &amp; Sons</strong>. This chapter marked the beginning of a more structured journey in Hing trading. With growing experience and strong business relationships, the family continued to strengthen its presence in the industry.
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 max-w-2xl pt-2">
          <div className="rounded-xl overflow-hidden border border-[#E8DDD0] bg-white p-2.5 shadow-xs transition-shadow hover:shadow-md">
            <img
              src={ingredientsComposite}
              alt="Hathras Spices Trading"
              loading="lazy"
              decoding="async"
              className="h-44 sm:h-52 w-full rounded-lg object-cover"
            />
            <p className="text-[12px] text-[#2D0B0C] font-semibold pt-2">Structured Trading Network</p>
            <p className="text-[11px] text-[#7A6F68]">Expanded relationships across regional mandis and merchants</p>
          </div>
          <div className="rounded-xl overflow-hidden border border-[#E8DDD0] bg-white p-2.5 shadow-xs transition-shadow hover:shadow-md">
            <img
              src={compoundBenefits}
              alt="Pure Spices Portfolio"
              loading="lazy"
              decoding="async"
              className="h-44 sm:h-52 w-full rounded-lg object-cover"
            />
            <p className="text-[12px] text-[#2D0B0C] font-semibold pt-2">Compounding Perfection</p>
            <p className="text-[11px] text-[#7A6F68]">Standardized natural blend ratios for authentic Indian aroma</p>
          </div>
        </div>
      </div>
    ),
  },
  {
    title: "2000",
    content: (
      <div className="space-y-4">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-[#8D1B1C]/8 text-[#8D1B1C] text-[11px] font-bold rounded-full border border-[#8D1B1C]/15 uppercase tracking-wider">
          <span className="w-1.5 h-1.5 rounded-full bg-[#8D1B1C]" />
          Manufacturing Begins • In-House Facility
        </div>
        <h4 className="text-xl sm:text-2xl font-serif font-bold text-[#2D0B0C] leading-snug">
          From Trading to Manufacturing
        </h4>
        <p className="text-[14px] sm:text-[15px] text-[#5C534E] leading-relaxed max-w-2xl">
          In 2000, the family entered a new phase by setting up its own manufacturing unit in Hathras. This important step was led by <strong>Shri Bhagwan Agrawal Ji</strong> and <strong>Late Shri Dharmendra Kumar Agrawal Ji</strong>. Moving from trading into manufacturing gave the business a stronger role in the making and quality of its products, while building on the knowledge and experience accumulated over the years.
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 max-w-2xl pt-2">
          <div className="rounded-xl overflow-hidden border border-[#E8DDD0] bg-white p-2.5 shadow-xs transition-shadow hover:shadow-md">
            <img
              src={aboutHing2}
              alt="Manufacturing Facility"
              loading="lazy"
              decoding="async"
              className="h-44 sm:h-52 w-full rounded-lg object-cover"
            />
            <p className="text-[12px] text-[#2D0B0C] font-semibold pt-2">In-House Production Unit</p>
            <p className="text-[11px] text-[#7A6F68]">Modernized hygienic chambers with traditional Hathras methods</p>
          </div>
          <div className="rounded-xl overflow-hidden border border-[#E8DDD0] bg-white p-2.5 shadow-xs transition-shadow hover:shadow-md">
            <img
              src={aboutDigestives}
              alt="Digestives Extension"
              loading="lazy"
              decoding="async"
              className="h-44 sm:h-52 w-full rounded-lg object-cover"
            />
            <p className="text-[12px] text-[#2D0B0C] font-semibold pt-2">Digestives Extension</p>
            <p className="text-[11px] text-[#7A6F68]">Authentic Hing Goli, Peda, and Churan formulations</p>
          </div>
        </div>
      </div>
    ),
  },
  {
    title: "2020",
    content: (
      <div className="space-y-4">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-[#8D1B1C]/8 text-[#8D1B1C] text-[11px] font-bold rounded-full border border-[#8D1B1C]/15 uppercase tracking-wider">
          <span className="w-1.5 h-1.5 rounded-full bg-[#8D1B1C]" />
          A Personal Loss • Enduring Inspiration
        </div>
        <h4 className="text-xl sm:text-2xl font-serif font-bold text-[#2D0B0C] leading-snug">
          A Personal Loss, and the Resolve to Continue
        </h4>
        <p className="text-[14px] sm:text-[15px] text-[#5C534E] leading-relaxed max-w-2xl">
          In 2020, during the COVID-19 pandemic, the family lost <strong>Late Shri Dharmendra Kumar Agrawal Ji</strong>. His passing was a deeply personal loss. The values, dedication, and hard work he had brought to the family business, however, remained an enduring source of inspiration.
        </p>

        <div className="p-6 bg-white border border-[#E8DDD0] rounded-xl max-w-2xl shadow-xs">
          <p className="text-sm sm:text-base text-[#8D1B1C] italic font-serif leading-relaxed">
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
        <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-[#8D1B1C]/8 text-[#8D1B1C] text-[11px] font-bold rounded-full border border-[#8D1B1C]/15 uppercase tracking-wider">
          <span className="w-1.5 h-1.5 rounded-full bg-[#8D1B1C]" />
          A New Firm &amp; Brand • Modern Era
        </div>
        <h4 className="text-xl sm:text-2xl font-serif font-bold text-[#2D0B0C] leading-snug">
          Dharmendra Kumar &amp; Sons and Shree Prabhukul Hing
        </h4>
        <p className="text-[14px] sm:text-[15px] text-[#5C534E] leading-relaxed max-w-2xl">
          In April 2021, <strong>Nakul Singhal</strong> established a new firm, <strong>Dharmendra Kumar &amp; Sons</strong>, in memory of his father and to carry the family legacy forward. Alongside this new chapter, the brand <strong>Shree Prabhukul Hing</strong> was established as the family’s brand identity. It represents a renewed commitment to take the experience and values of the previous generations to more customers and markets.
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 max-w-2xl pt-2">
          <div className="rounded-xl overflow-hidden border border-[#E8DDD0] bg-white p-2.5 shadow-xs transition-shadow hover:shadow-md">
            <img
              src={aboutHing1}
              alt="Shree Prabhukul Brand Identity"
              loading="lazy"
              decoding="async"
              className="h-44 sm:h-52 w-full rounded-lg object-cover"
            />
            <p className="text-[12px] text-[#2D0B0C] font-semibold pt-2">Brand Identity Established</p>
            <p className="text-[11px] text-[#7A6F68]">Food-grade sealed packaging and GI/ODOP accreditation</p>
          </div>
          <div className="rounded-xl overflow-hidden border border-[#E8DDD0] bg-white p-2.5 shadow-xs transition-shadow hover:shadow-md">
            <img
              src={aboutTea}
              alt="Assam Teas and Spices"
              loading="lazy"
              decoding="async"
              className="h-44 sm:h-52 w-full rounded-lg object-cover"
            />
            <p className="text-[12px] text-[#2D0B0C] font-semibold pt-2">Portfolio Expansion</p>
            <p className="text-[11px] text-[#7A6F68]">Premium Assam teas and authentic digestive confections</p>
          </div>
        </div>
      </div>
    ),
  },
  {
    title: "Today",
    content: (
      <div className="space-y-4">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-[#8D1B1C]/8 text-[#8D1B1C] text-[11px] font-bold rounded-full border border-[#8D1B1C]/15 uppercase tracking-wider">
          <span className="w-1.5 h-1.5 rounded-full bg-[#8D1B1C]" />
          Carrying The Legacy Forward
        </div>
        <h4 className="text-xl sm:text-2xl font-serif font-bold text-[#2D0B0C] leading-snug">
          Today — Carrying the Legacy Forward
        </h4>
        <p className="text-[14px] sm:text-[15px] text-[#5C534E] leading-relaxed max-w-2xl">
          Today, <strong>Shree Prabhukul Hing</strong> continues a journey that began with Gopal Hing Store in 1965. With the experience of three generations behind us, we look ahead to building our brand, strengthening our manufacturing and business capabilities, and expanding our reach across India and international markets. As we grow, our guiding values remain the same: <strong>quality, trust, commitment, and relationships</strong>.
        </p>

        {/* 4 Guiding Values Cards */}
        <div className="p-6 bg-white border border-[#E8DDD0] rounded-xl max-w-2xl shadow-xs">
          <p className="text-xs font-bold uppercase tracking-widest text-[#8D1B1C] mb-3">Our Guiding Values</p>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-left">
            <div className="bg-[#FAF6F0] p-3 rounded-lg border border-[#E8DDD0]">
              <span className="block text-sm font-bold text-[#2D0B0C]">Quality</span>
              <span className="text-[11px] text-[#5C534E] mt-0.5 block">Pure Ferula resin without fillers</span>
            </div>
            <div className="bg-[#FAF6F0] p-3 rounded-lg border border-[#E8DDD0]">
              <span className="block text-sm font-bold text-[#2D0B0C]">Trust</span>
              <span className="text-[11px] text-[#5C534E] mt-0.5 block">60 years of customer honesty</span>
            </div>
            <div className="bg-[#FAF6F0] p-3 rounded-lg border border-[#E8DDD0]">
              <span className="block text-sm font-bold text-[#2D0B0C]">Commitment</span>
              <span className="text-[11px] text-[#5C534E] mt-0.5 block">Upholding family standards</span>
            </div>
            <div className="bg-[#FAF6F0] p-3 rounded-lg border border-[#E8DDD0]">
              <span className="block text-sm font-bold text-[#2D0B0C]">Relationships</span>
              <span className="text-[11px] text-[#5C534E] mt-0.5 block">Long-term customer care</span>
            </div>
          </div>
        </div>

        <div className="pt-2 flex flex-wrap gap-4">
          <Link
            to="/shop"
            className="inline-flex items-center gap-2 px-6 py-2.5 rounded-lg bg-[#8D1B1C] hover:bg-[#6f1516] text-white text-xs font-bold uppercase tracking-wider transition-colors shadow-xs"
          >
            <span>Explore Catalog</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
          <Link
            to="/contact"
            className="inline-flex items-center gap-2 px-6 py-2.5 rounded-lg border border-[#8D1B1C] text-[#8D1B1C] hover:bg-[#8D1B1C]/5 text-xs font-bold uppercase tracking-wider transition-colors"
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
        title="Our Story – Three Generations. One Legacy. | Shree Prabhukul Hing" 
        description="A journey of trust, dedication and a passion for Hing — since 1965. Learn about Shree Prabhukul Hing, founded in Hathras across three generations." 
      />

      <div className="w-full min-h-screen bg-[#FAF6F0] text-[#2D0B0C] font-sans antialiased">
        
        {/* Editorial Top Hero Header */}
        <section className="border-b border-[#EBE3D5] bg-[#FAF6F0] pt-20 pb-16 px-4 sm:px-6 lg:px-8">
          <div className="max-w-4xl mx-auto text-center space-y-4">
            <span className="text-[12px] font-bold uppercase tracking-[0.25em] text-[#8D1B1C] block">
              Our Story
            </span>
            <h1 className="text-4xl sm:text-5xl md:text-6xl font-serif font-bold text-[#2D0B0C] tracking-tight leading-[1.15]">
              Three Generations. <br className="hidden sm:inline" />One Legacy.
            </h1>
            <p className="text-base sm:text-lg text-[#5C534E] font-medium max-w-xl mx-auto leading-relaxed">
              A journey of trust, dedication and a passion for Hing — since 1965.
            </p>

            <div className="pt-4 max-w-2xl mx-auto p-6 sm:p-7 bg-white border border-[#E8DDD0] rounded-xl text-left shadow-xs">
              <p className="text-sm sm:text-base text-[#3E0F12] italic leading-relaxed font-serif">
                &ldquo;Some businesses are built in a day. A legacy is built over generations. Our story began with a small family venture and grew through years of hard work, industry experience and an enduring commitment to quality.&rdquo;
              </p>
            </div>
          </div>
        </section>

        {/* Aceternity Interactive Scroll-Driven Timeline */}
        <section className="relative w-full overflow-clip">
          <Timeline 
            data={timelineData} 
            headerCategory="Chronological Milestones"
            headerTitle="Six Decades of Heritage"
            headerSubtitle="Follow our journey from Gopal Hing Store in 1965 to modern manufacturing and national expansion with Shree Prabhukul Hing."
          />
        </section>

        {/* Heritage Call to Action Banner */}
        <section className="bg-[#2D0B0C] text-white py-16 px-4 sm:px-6 lg:px-8 text-center border-t border-[#E8DDD0]">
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
