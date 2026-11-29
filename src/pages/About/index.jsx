import React from 'react';
import SEO from '../../components/common/SEO';
import { Link } from 'react-router-dom';
import { Timeline } from '../../components/ui/timeline';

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
      <div>
        <div className="inline-block px-3 py-1 bg-[#8D1B1C]/10 text-[#8D1B1C] text-xs font-bold rounded-md mb-3 border border-[#8D1B1C]/20 uppercase tracking-wider">
          The Foundation • Gopal Hing Store
        </div>
        <h4 className="text-xl md:text-2xl font-serif font-bold text-[#2D0B0C] mb-3">
          The Beginning of Our Family Journey
        </h4>
        <p className="mb-6 text-sm text-[#5C534E] leading-relaxed font-sans max-w-2xl">
          Our journey began in 1965, when our grandfather, <strong>Late Shri Ram Gopal Ji</strong>, laid the foundation of the family business with <strong>Gopal Hing Store</strong> in Hathras. His hard work, traditional values, and deep understanding of the raw asafoetida trade created the enduring foundation on which the next generations would build.
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 max-w-2xl">
          <div className="rounded-xl overflow-hidden border border-[#E8DDD0] bg-white p-2 shadow-xs group">
            <img
              src={aboutHing1}
              alt="Hathras Traditional Hing Sourcing"
              className="h-36 sm:h-48 w-full rounded-lg object-cover group-hover:scale-102 transition-transform duration-300"
            />
            <p className="text-[11px] text-[#7A6F68] font-medium pt-2 px-1">Raw Asafoetida Selection &amp; Heritage Heritage Sourcing</p>
          </div>
          <div className="rounded-xl overflow-hidden border border-[#E8DDD0] bg-white p-2 shadow-xs group">
            <img
              src={aboutHing2}
              alt="Traditional Mortar Craft"
              className="h-36 sm:h-48 w-full rounded-lg object-cover group-hover:scale-102 transition-transform duration-300"
            />
            <p className="text-[11px] text-[#7A6F68] font-medium pt-2 px-1">Original Hathras Hand-Compounding Methods</p>
          </div>
        </div>
      </div>
    ),
  },
  {
    title: "1985",
    content: (
      <div>
        <div className="inline-block px-3 py-1 bg-[#8D1B1C]/10 text-[#8D1B1C] text-xs font-bold rounded-md mb-3 border border-[#8D1B1C]/20 uppercase tracking-wider">
          The Trading Chapter • Ram Gopal &amp; Sons
        </div>
        <h4 className="text-xl md:text-2xl font-serif font-bold text-[#2D0B0C] mb-3">
          Taking the Legacy Forward
        </h4>
        <p className="mb-6 text-sm text-[#5C534E] leading-relaxed font-sans max-w-2xl">
          In 1985, the family took the next step by establishing <strong>Ram Gopal &amp; Sons</strong>. This chapter marked the beginning of a more structured journey in Hing trading. With growing experience, deep integrity, and strong business relationships with spice merchants across North India, the family continued to strengthen its presence in the industry.
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 max-w-2xl">
          <div className="rounded-xl overflow-hidden border border-[#E8DDD0] bg-white p-2 shadow-xs group">
            <img
              src={ingredientsComposite}
              alt="Hathras Spices Trading"
              className="h-36 sm:h-48 w-full rounded-lg object-cover group-hover:scale-102 transition-transform duration-300"
            />
            <p className="text-[11px] text-[#7A6F68] font-medium pt-2 px-1">Multi-market trading network across India</p>
          </div>
          <div className="rounded-xl overflow-hidden border border-[#E8DDD0] bg-white p-2 shadow-xs group">
            <img
              src={compoundBenefits}
              alt="Pure Spices Portfolio"
              className="h-36 sm:h-48 w-full rounded-lg object-cover group-hover:scale-102 transition-transform duration-300"
            />
            <p className="text-[11px] text-[#7A6F68] font-medium pt-2 px-1">Pure Compounding and Quality Verification</p>
          </div>
        </div>
      </div>
    ),
  },
  {
    title: "2000",
    content: (
      <div>
        <div className="inline-block px-3 py-1 bg-[#8D1B1C]/10 text-[#8D1B1C] text-xs font-bold rounded-md mb-3 border border-[#8D1B1C]/20 uppercase tracking-wider">
          Manufacturing Begins • In-House Facility
        </div>
        <h4 className="text-xl md:text-2xl font-serif font-bold text-[#2D0B0C] mb-3">
          From Trading to Direct Manufacturing
        </h4>
        <p className="mb-6 text-sm text-[#5C534E] leading-relaxed font-sans max-w-2xl">
          In 2000, the family entered a new era by setting up its own dedicated manufacturing unit in Hathras. This decisive step was led by <strong>Shri Bhagwan Agrawal Ji</strong> and <strong>Late Shri Dharmendra Kumar Agrawal Ji</strong>. Moving from trading into manufacturing gave the family complete control over the making, pure aroma preservation, and uncompromised quality of its products.
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 max-w-2xl">
          <div className="rounded-xl overflow-hidden border border-[#E8DDD0] bg-white p-2 shadow-xs group">
            <img
              src={aboutHing2}
              alt="Manufacturing Facility"
              className="h-36 sm:h-48 w-full rounded-lg object-cover group-hover:scale-102 transition-transform duration-300"
            />
            <p className="text-[11px] text-[#7A6F68] font-medium pt-2 px-1">Climate-calibrated curing and compounding</p>
          </div>
          <div className="rounded-xl overflow-hidden border border-[#E8DDD0] bg-white p-2 shadow-xs group">
            <img
              src={aboutDigestives}
              alt="Hing Goli and Digestives"
              className="h-36 sm:h-48 w-full rounded-lg object-cover group-hover:scale-102 transition-transform duration-300"
            />
            <p className="text-[11px] text-[#7A6F68] font-medium pt-2 px-1">Digestive product line &amp; authentic formulation</p>
          </div>
        </div>
      </div>
    ),
  },
  {
    title: "2020",
    content: (
      <div>
        <div className="inline-block px-3 py-1 bg-[#8D1B1C]/10 text-[#8D1B1C] text-xs font-bold rounded-md mb-3 border border-[#8D1B1C]/20 uppercase tracking-wider">
          A Personal Loss • Enduring Inspiration
        </div>
        <h4 className="text-xl md:text-2xl font-serif font-bold text-[#2D0B0C] mb-3">
          A Personal Loss, and the Resolve to Continue
        </h4>
        <p className="mb-6 text-sm text-[#5C534E] leading-relaxed font-sans max-w-2xl">
          In 2020, during the COVID-19 pandemic, the family lost <strong>Late Shri Dharmendra Kumar Agrawal Ji</strong>. His passing was a deeply personal loss. The values, tireless dedication, and honest hard work he had poured into the family business, however, remained an enduring source of inspiration and strength for the future.
        </p>
        <div className="p-5 bg-white border border-[#E8DDD0] rounded-xl max-w-2xl">
          <p className="text-xs sm:text-sm text-[#8D1B1C] italic font-serif leading-relaxed">
            &ldquo;His lifelong dedication to purity and his bond with our customers remain our guiding moral compass in every single batch we produce.&rdquo;
          </p>
        </div>
      </div>
    ),
  },
  {
    title: "APR 2021",
    content: (
      <div>
        <div className="inline-block px-3 py-1 bg-[#8D1B1C]/10 text-[#8D1B1C] text-xs font-bold rounded-md mb-3 border border-[#8D1B1C]/20 uppercase tracking-wider">
          A New Firm &amp; Brand • Modern Era
        </div>
        <h4 className="text-xl md:text-2xl font-serif font-bold text-[#2D0B0C] mb-3">
          Dharmendra Kumar &amp; Sons and Shree Prabhukul Hing
        </h4>
        <p className="mb-6 text-sm text-[#5C534E] leading-relaxed font-sans max-w-2xl">
          In April 2021, <strong>Nakul Singhal</strong> established a new firm, <strong>Dharmendra Kumar &amp; Sons</strong>, in sacred memory of his father and to carry the family legacy forward. Alongside this new chapter, the brand <strong>Shree Prabhukul Hing</strong> was established as the family’s brand identity. It represents a renewed commitment to take the experience and values of the previous generations to more customers and modern markets.
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 max-w-2xl">
          <div className="rounded-xl overflow-hidden border border-[#E8DDD0] bg-white p-2 shadow-xs group">
            <img
              src={aboutHing1}
              alt="Shree Prabhukul Hing Packaging"
              className="h-36 sm:h-48 w-full rounded-lg object-cover group-hover:scale-102 transition-transform duration-300"
            />
            <p className="text-[11px] text-[#7A6F68] font-medium pt-2 px-1">Modernized Food-Grade Vacuum Packaging</p>
          </div>
          <div className="rounded-xl overflow-hidden border border-[#E8DDD0] bg-white p-2 shadow-xs group">
            <img
              src={aboutTea}
              alt="Premium Spices & Tea Line"
              className="h-36 sm:h-48 w-full rounded-lg object-cover group-hover:scale-102 transition-transform duration-300"
            />
            <p className="text-[11px] text-[#7A6F68] font-medium pt-2 px-1">Direct garden Assam teas and digestive extensions</p>
          </div>
        </div>
      </div>
    ),
  },
  {
    title: "Today",
    content: (
      <div>
        <div className="inline-block px-3 py-1 bg-[#8D1B1C]/10 text-[#8D1B1C] text-xs font-bold rounded-md mb-3 border border-[#8D1B1C]/20 uppercase tracking-wider">
          The Next Chapter • Pan-India &amp; Global
        </div>
        <h4 className="text-xl md:text-2xl font-serif font-bold text-[#2D0B0C] mb-3">
          Carrying The Legacy Forward
        </h4>
        <p className="mb-6 text-sm text-[#5C534E] leading-relaxed font-sans max-w-2xl">
          Today, <strong>Shree Prabhukul Hing</strong> continues a journey that began with Gopal Hing Store in 1965. With the experience of three generations behind us, we look ahead to building our brand, strengthening our manufacturing and business capabilities, and expanding our reach across India and international markets. As we grow, our guiding values remain the same: <strong>quality, trust, commitment, and relationships</strong>.
        </p>
        <div className="mb-6 p-5 bg-white border border-[#E8DDD0] rounded-xl max-w-2xl">
          <p className="text-xs font-bold uppercase tracking-widest text-[#8D1B1C] mb-2">Our Guiding Values</p>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-left">
            <div className="bg-[#FAF6F0] p-2.5 rounded border border-[#E8DDD0]">
              <span className="block text-xs font-bold text-[#2D0B0C]">Quality</span>
              <span className="text-[10px] text-[#5C534E]">Unadulterated Purity</span>
            </div>
            <div className="bg-[#FAF6F0] p-2.5 rounded border border-[#E8DDD0]">
              <span className="block text-xs font-bold text-[#2D0B0C]">Trust</span>
              <span className="text-[10px] text-[#5C534E]">Since 1965</span>
            </div>
            <div className="bg-[#FAF6F0] p-2.5 rounded border border-[#E8DDD0]">
              <span className="block text-xs font-bold text-[#2D0B0C]">Commitment</span>
              <span className="text-[10px] text-[#5C534E]">Forefathers&apos; Standard</span>
            </div>
            <div className="bg-[#FAF6F0] p-2.5 rounded border border-[#E8DDD0]">
              <span className="block text-xs font-bold text-[#2D0B0C]">Relationships</span>
              <span className="text-[10px] text-[#5C534E]">Customer First</span>
            </div>
          </div>
        </div>
        <div className="flex gap-4">
          <Link
            to="/shop"
            className="px-6 py-2.5 rounded-md bg-[#8D1B1C] text-white text-xs font-bold uppercase tracking-wider hover:bg-[#6f1516] transition-colors"
          >
            Explore Catalog
          </Link>
          <Link
            to="/contact"
            className="px-6 py-2.5 rounded-md border border-[#8D1B1C] text-[#8D1B1C] text-xs font-bold uppercase tracking-wider hover:bg-[#8D1B1C]/5 transition-colors"
          >
            Contact Family Team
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

      <div className="w-full min-h-screen bg-[#FAF6F0] text-[#2D0B0C] font-sans antialiased">
        
        {/* Top Minimal Editorial Hero Header */}
        <section className="border-b border-[#EBE3D5] bg-[#FAF6F0] pt-20 pb-16 px-4 sm:px-6 lg:px-8">
          <div className="max-w-4xl mx-auto text-center">
            <span className="text-[12px] font-bold uppercase tracking-[0.25em] text-[#8D1B1C] block mb-3">
              Our Story
            </span>
            <h1 className="text-4xl sm:text-5xl md:text-6xl font-serif font-bold text-[#2D0B0C] tracking-tight leading-[1.15]">
              Three Generations. <br className="hidden sm:inline" />One Legacy.
            </h1>
            <p className="mt-4 text-base sm:text-lg text-[#5C534E] font-medium max-w-xl mx-auto leading-relaxed">
              A journey of trust, dedication and a passion for Hing — since 1965.
            </p>

            <div className="mt-8 max-w-2xl mx-auto p-6 sm:p-8 bg-white border border-[#E8DDD0] rounded-xl text-left shadow-xs">
              <p className="text-sm sm:text-base text-[#3E0F12] italic leading-relaxed">
                &ldquo;Some businesses are built in a day. A legacy is built over generations. Our story began with a small family venture and grew through years of hard work, industry experience and an enduring commitment to quality.&rdquo;
              </p>
            </div>
          </div>
        </section>

        {/* Aceternity Style Interactive Scroll Timeline */}
        <section className="relative w-full overflow-clip">
          <Timeline data={timelineData} />
        </section>

        {/* Clean Heritage Footer Banner */}
        <section className="bg-[#2D0B0C] text-white py-16 px-4 sm:px-6 lg:px-8 text-center border-t border-[#E8DDD0]">
          <div className="max-w-3xl mx-auto space-y-6">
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
                className="px-8 py-3 rounded-md bg-[#E6B747] text-[#2D0B0C] text-xs font-bold uppercase tracking-wider hover:bg-[#d8a836] transition-colors"
              >
                Browse Products
              </Link>
              <Link
                to="/contact"
                className="px-8 py-3 rounded-md border border-white/30 text-white text-xs font-bold uppercase tracking-wider hover:bg-white/10 transition-colors"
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
