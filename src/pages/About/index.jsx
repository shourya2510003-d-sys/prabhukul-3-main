import React from 'react';
import SEO from '../../components/common/SEO';
import { Link } from 'react-router-dom';
import { ArrowRight, Check, ShieldCheck, Mail, MapPin, Phone } from 'lucide-react';
import brandStoryImg from '../../assets/images/about-hing-2.jpg';
import ingredientsImg from '../../assets/images/uploaded-ingredients-composite.png';

const timelineMilestones = [
  { 
    year: '1965', 
    phase: 'The Foundation',
    firm: 'Gopal Hing Store', 
    desc: 'Our journey began in 1965 when our grandfather, Late Shri Ram Gopal Ji, laid the foundation of the family business with Gopal Hing Store. His hard work, values, and deep understanding of the trade created the bedrock on which the next generations would build.' 
  },
  { 
    year: '1985', 
    phase: 'The Trading Chapter',
    firm: 'Ram Gopal & Sons', 
    desc: 'In 1985, the family took the next step by establishing Ram Gopal & Sons. This chapter marked the beginning of a more structured journey in Hing trading. With growing experience and strong business relationships, the family continued to strengthen its presence in the industry.' 
  },
  { 
    year: '2000', 
    phase: 'Manufacturing Begins',
    firm: 'Dedicated Manufacturing Unit', 
    desc: 'In 2000, the family entered a new phase by setting up its own manufacturing unit in Hathras. This pivotal step was led by Shri Bhagwan Agrawal Ji and Late Shri Dharmendra Kumar Agrawal Ji, moving from trading into full-scale manufacturing to guarantee uncompromised quality.' 
  },
  { 
    year: '2020', 
    phase: 'A New Resolve',
    firm: 'Honoring An Enduring Inspiration', 
    desc: 'In 2020, during the COVID-19 pandemic, the family lost Late Shri Dharmendra Kumar Agrawal Ji. His passing was a deeply personal loss. The values, dedication, and work ethic he instilled remain an enduring source of inspiration.' 
  },
  { 
    year: 'APR 2021', 
    phase: 'A New Firm & Brand',
    firm: 'Dharmendra Kumar & Sons & Shree Prabhukul Hing', 
    desc: 'In April 2021, Nakul Singhal established Dharmendra Kumar & Sons in memory of his father and introduced Shree Prabhukul Hing as the family’s brand identity, taking the values and craftsmanship of previous generations to modern households.' 
  },
  { 
    year: 'TODAY', 
    phase: 'The Next Chapter',
    firm: 'Carrying The Legacy Forward', 
    desc: 'With the experience of three generations behind us, Shree Prabhukul Hing looks ahead to strengthening our manufacturing, expanding distribution across India and international markets, guided by quality, trust, commitment, and relationships.' 
  },
];

const guidingValues = [
  {
    title: 'Quality',
    desc: 'Pure, authentic ingredients sourced directly and compounded using traditional time-honored methods without synthetic shortcuts or additives.'
  },
  {
    title: 'Trust',
    desc: 'Built through three generations of honesty, transparency, and unwavering consistency in every pinch of hing delivered.'
  },
  {
    title: 'Commitment',
    desc: 'A permanent dedication to preserving Hathras asafoetida heritage and upholding the standards set by our founders.'
  },
  {
    title: 'Relationships',
    desc: 'Long-term bonds with spice merchants, home cooks, and partner distributors who trust our family name as their own.'
  }
];

export default function About() {
  return (
    <>
      <SEO 
        title="Our Story – Three Generations. One Legacy. | Shree Prabhukul Hing" 
        description="A journey of trust, dedication and a passion for Hing since 1965. Learn about Shree Prabhukul Hing, founded in Hathras across three generations." 
      />

      <div className="w-full min-h-screen bg-[#FCFAF6] text-[#2D0B0C] font-sans antialiased">
        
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

        {/* Narrative & Origin Section */}
        <section className="py-16 sm:py-24 px-4 sm:px-6 lg:px-8 max-w-5xl mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-10 items-center">
            
            <div className="md:col-span-5">
              <div className="rounded-xl overflow-hidden border border-[#E8DDD0] bg-white p-2 shadow-xs">
                <img 
                  src={brandStoryImg} 
                  alt="Hathras Hing Heritage" 
                  className="w-full h-auto aspect-[4/5] object-cover rounded-lg"
                />
              </div>
            </div>

            <div className="md:col-span-7 space-y-6 text-[#4A423D] text-[15px] sm:text-base leading-relaxed">
              <div className="border-l-2 border-[#8D1B1C] pl-4">
                <h2 className="text-2xl sm:text-3xl font-serif font-bold text-[#2D0B0C]">
                  Rooted in Hathras Tradition
                </h2>
                <p className="text-xs uppercase tracking-wider text-[#8D1B1C] font-semibold mt-1">
                  Three Generations of Trust • One Legacy of Excellence
                </p>
              </div>

              <p>
                <strong>Shree Prabhukul Hing</strong> carries forward a family journey that began in 1965. Across three generations, our family has remained connected by one shared purpose: to build a trusted name in the Hing industry through dedication, experience and lasting relationships.
              </p>

              <p>
                Hathras has historically stood as the undisputed capital of India’s asafoetida trade. Preserving the exact aroma, slow natural curing, and proprietary balance handed down through decades, our family ensures that every single household experiences pure authenticity.
              </p>

              <p>
                More than a commercial business, it is our family&apos;s living heritage—crafted with pride and delivered with integrity.
              </p>
            </div>

          </div>
        </section>

        {/* Chronological Heritage Timeline (Clean Structured Cards) */}
        <section className="py-16 sm:py-20 bg-white border-y border-[#EBE3D5] px-4 sm:px-6 lg:px-8">
          <div className="max-w-5xl mx-auto">
            
            <div className="text-center max-w-2xl mx-auto mb-16">
              <span className="text-xs font-bold uppercase tracking-[0.25em] text-[#8D1B1C] block mb-2">
                Timeline
              </span>
              <h2 className="text-3xl sm:text-4xl font-serif font-bold text-[#2D0B0C]">
                Milestones of Our Family Legacy
              </h2>
              <p className="text-sm text-[#5C534E] mt-2">
                From a small family venture in 1965 to an established national brand today.
              </p>
            </div>

            <div className="space-y-6">
              {timelineMilestones.map((m, idx) => (
                <div 
                  key={m.year}
                  className="bg-[#FCFAF6] border border-[#E8DDD0] rounded-xl p-6 sm:p-8 flex flex-col md:flex-row md:items-start gap-5 hover:border-[#8D1B1C]/40 transition-colors"
                >
                  <div className="md:w-36 shrink-0">
                    <span className="inline-block px-3 py-1 bg-[#8D1B1C] text-white text-xs font-bold rounded">
                      {m.year}
                    </span>
                    <span className="block text-xs font-bold uppercase tracking-wider text-[#7A6F68] mt-2">
                      {m.phase}
                    </span>
                  </div>

                  <div className="flex-1 space-y-2">
                    <h3 className="text-lg sm:text-xl font-bold text-[#2D0B0C]">
                      {m.firm}
                    </h3>
                    <p className="text-sm sm:text-[15px] text-[#4A423D] leading-relaxed">
                      {m.desc}
                    </p>
                  </div>
                </div>
              ))}
            </div>

          </div>
        </section>

        {/* Guiding Principles Section */}
        <section className="py-16 sm:py-24 px-4 sm:px-6 lg:px-8 max-w-5xl mx-auto">
          <div className="text-center max-w-2xl mx-auto mb-14">
            <span className="text-xs font-bold uppercase tracking-[0.25em] text-[#8D1B1C] block mb-2">
              Our Core Compass
            </span>
            <h2 className="text-3xl sm:text-4xl font-serif font-bold text-[#2D0B0C]">
              Guiding Values
            </h2>
            <p className="text-sm text-[#5C534E] mt-2">
              As we grow, our four principles remain permanent.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {guidingValues.map((v) => (
              <div 
                key={v.title}
                className="bg-white border border-[#E8DDD0] rounded-xl p-6 text-left flex flex-col justify-between"
              >
                <div>
                  <h3 className="text-lg font-bold text-[#2D0B0C] border-b border-[#F0E8DD] pb-2">
                    {v.title}
                  </h3>
                  <p className="text-sm text-[#5C534E] mt-3 leading-relaxed">
                    {v.desc}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Clean Editorial Footer Banner */}
        <section className="bg-[#2D0B0C] text-white py-16 px-4 sm:px-6 lg:px-8 text-center">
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
