import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Leaf, ShieldCheck, Wind, Users } from 'lucide-react';
import productImg from '../../assets/images/about-hing-2.jpg';
import { getBlocks, getAboutContent } from '../../services/db';
import ScrollReveal from '../common/ScrollReveal';

const trustPillars = [
  { icon: Leaf,        label: '100% Pure + Best Compounded Hing', sub: 'No Additives' },
  { icon: Users,       label: 'Trusted by',        sub: 'Millions' },
  { icon: Wind,        label: 'Strong Aroma',      sub: 'Great Taste' },
  { icon: ShieldCheck, label: 'Quality You Can',   sub: 'Trust Every Time' },
];

export default function BrandStory() {
  const [config, setConfig] = useState(null);
  const [aboutContent, setAboutContent] = useState(null);

  useEffect(() => {
    const load = () => {
      setConfig(getBlocks().brandStory || { enabled: true, heading: 'Rooted in Tradition. Committed to Purity.', subtitle: 'About Prabhukul' });
      setAboutContent(getAboutContent());
    };
    load();
    const handleUpdate = () => load();
    window.addEventListener('pk_draft_updated', handleUpdate);
    window.addEventListener('pk_data_updated', handleUpdate);
    return () => {
      window.removeEventListener('pk_draft_updated', handleUpdate);
      window.removeEventListener('pk_data_updated', handleUpdate);
    };
  }, []);

  if (!config || !config.enabled) return null;

  return (
    <section className="w-full bg-[#F5EDE0] pt-2 sm:pt-4 pb-14 sm:pb-16" id="brand-story">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 items-center">

          {/* Left Text Block */}
          <ScrollReveal delay={0.1} className="space-y-6 order-1 lg:order-2">
            <div className="flex items-center gap-2">
              <span className="text-[#C8922A] text-sm">✦</span>
              <p className="text-[11px] uppercase tracking-[0.3em] text-[#C8922A] font-semibold">{config.subtitle || 'About Prabhukul'}</p>
              <span className="text-[#C8922A] text-sm">✦</span>
            </div>

            <h2 className="font-serif text-3xl sm:text-5xl font-black leading-[1.12] tracking-tight text-[#2D0B0C]">
              {config.heading && config.heading !== 'Rooted in Tradition. Committed to Purity.' ? (
                config.heading
              ) : (
                <>
                  Rooted in{' '}
                  <span className="italic text-[#8D1B1C] underline decoration-[#E6B747]/70 decoration-2 underline-offset-4">
                    Tradition.
                  </span>
                  <br className="hidden sm:block" />{' '}
                  Committed to{' '}
                  <span className="text-[#163728]">Purity.</span>
                </>
              )}
            </h2>
            <div className="flex items-center gap-2">
              <div className="w-8 h-[1px] bg-[#D4A64A]" />
              <span className="text-[#D4A64A]">❖</span>
              <div className="w-8 h-[1px] bg-[#D4A64A]" />
            </div>

            <p className="font-sans text-[13px] text-[#5C534E] leading-relaxed max-w-md">
              {aboutContent?.storyBody ? (
                aboutContent.storyBody.split('\n\n')[0]
              ) : (
                <>
                  <strong>Three Generations. One Legacy.</strong> Shree Prabhukul Hing carries forward a journey that began in 1965 with Gopal Hing Store. From trading to established manufacturing in 2000, and the launch of Shree Prabhukul Hing in 2021 by Nakul Singhal, our family delivers uncompromised quality, aroma, and trust in every pack.
                </>
              )}
            </p>

            {/* Trust pillars cards */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 sm:gap-3">
              {trustPillars.map(({ icon: Icon, label, sub }) => (
                <div
                  key={label}
                  className="bg-white border border-[#E8DDD0] hover:border-[#D4A64A] rounded-xl p-3 flex flex-col items-center text-center gap-1.5 shadow-xs hover:shadow-md transition-all duration-200"
                >
                  <div className="w-9 h-9 rounded-full bg-[#FAF6F0] border border-[#E6B747]/40 flex items-center justify-center">
                    <Icon className="w-4 h-4 text-[#8D1B1C]" strokeWidth={1.75} />
                  </div>
                  <p className="text-[11px] font-bold text-[#2D0B0C] leading-snug">{label}</p>
                  <p className="text-[9.5px] text-[#5C534E] leading-tight">{sub}</p>
                </div>
              ))}
            </div>

            <div className="pt-2">
              <Link
                to="/about-us"
                className="inline-flex items-center gap-2 border border-[#3E0F12] text-[#3E0F12] text-[11px] font-semibold tracking-widest uppercase px-6 py-3 rounded-md hover:bg-[#3E0F12] hover:text-white transition-all shadow-sm active:scale-95"
              >
                Read More <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </ScrollReveal>

          {/* Right image with Soft Depth */}
          <ScrollReveal delay={0.2} className="relative flex justify-center w-full h-[300px] md:h-[420px] rounded-2xl overflow-hidden shadow-[0_12px_36px_rgba(45,11,12,0.12)] border border-[#D4A64A]/30 order-2 lg:order-1 mt-6 lg:mt-0 group">
            <img loading="lazy" decoding="async"
              src={config.image || productImg}
              alt="Prabhukul Hing Products"
              className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/25 via-transparent to-transparent pointer-events-none" />
          </ScrollReveal>

        </div>
      </div>
    </section>
  );
}
