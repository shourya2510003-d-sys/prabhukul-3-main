import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Layers } from 'lucide-react';

const VARIETIES = [
  {
    num: '01',
    title: 'Paste Hing',
    desc: 'Semi-solid raw asafoetida available in different grades and origin-based varieties.',
    image: '/assets/images/about-hing-1.jpg',
    link: '/bulk-enquiry',
  },
  {
    num: '02',
    title: 'Dana Hing',
    desc: 'Grain-like or granular raw hing supplied for industrial processing and formulation.',
    image: '/assets/images/cat-hing-dana.jpg',
    link: '/bulk-enquiry',
  },
  {
    num: '03',
    title: 'Kabuli Hing',
    desc: 'A traditional commercial variety associated with pale or milky-white asafoetida.',
    image: '/assets/images/about-hing-2.jpg',
    link: '/bulk-enquiry',
  },
  {
    num: '04',
    title: 'Sirkus Hing',
    desc: 'A specialised trade variety, supplied according to its commercial grade and raw material specifications.',
    image: '/assets/images/cat-hing.jpg',
    link: '/bulk-enquiry',
  },
];

export default function RawHingVarietiesSection() {
  return (
    <section
      id="raw-hing-varieties"
      className="py-14 sm:py-18 px-4 sm:px-6 lg:px-8 bg-white border-t border-[#D4A64A]/20"
    >
      <div className="max-w-6xl mx-auto space-y-10">
        <div className="text-center space-y-2">
          <span className="inline-flex items-center gap-1.5 text-[10px] sm:text-xs font-bold uppercase tracking-[0.2em] text-[#8D1B1C]">
            <Layers className="w-4 h-4 text-[#C8922A]" />
            Commercial &amp; Trade Grades
          </span>
          <h2 className="font-serif text-2xl sm:text-4xl font-bold text-[#2D0B0C]">
            Our Raw Hing Varieties
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {VARIETIES.map((v) => (
            <Link
              key={v.num}
              to={v.link}
              className="group bg-[#FAF6F0]/60 rounded-2xl border border-[#D4A64A]/30 hover:border-[#8D1B1C] hover:shadow-lg transition-all duration-300 overflow-hidden flex flex-col justify-between"
            >
              <div>
                <div className="relative aspect-[16/10] w-full bg-[#FAF6F0] overflow-hidden">
                  <img
                    loading="lazy"
                    decoding="async"
                    src={v.image}
                    alt={`${v.num}. ${v.title}`}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <span className="absolute top-3 left-3 px-2.5 py-0.5 rounded-full bg-[#2D0B0C]/90 text-[#F6DF9C] text-[10px] font-bold tracking-widest">
                    {v.num}
                  </span>
                </div>
                <div className="p-4 sm:p-5 space-y-1.5 text-left">
                  <h3 className="font-serif text-lg font-bold text-[#2D0B0C] group-hover:text-[#8D1B1C] transition-colors">
                    {v.num}. {v.title}
                  </h3>
                  <p className="text-xs text-[#5C534E] leading-relaxed">
                    {v.desc}
                  </p>
                </div>
              </div>

              <div className="px-4 sm:px-5 pb-4 pt-2 flex items-center justify-between text-xs font-bold text-[#8D1B1C]">
                <span>Request Quote</span>
                <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
