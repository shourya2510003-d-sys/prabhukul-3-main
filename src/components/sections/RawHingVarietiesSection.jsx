import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Layers } from 'lucide-react';

const VARIETIES = [
  {
    num: '01',
    title: 'Paste Hing',
    image: '/assets/images/about-hing-1.jpg',
    link: '/bulk-enquiry',
  },
  {
    num: '02',
    title: 'Dana Hing',
    image: '/assets/images/cat-hing-dana.jpg',
    link: '/bulk-enquiry',
  },
  {
    num: '03',
    title: 'Kabuli Hing',
    image: '/assets/images/about-hing-2.jpg',
    link: '/bulk-enquiry',
  },
  {
    num: '04',
    title: 'Sirkus Hing',
    image: '/assets/images/cat-hing.jpg',
    link: '/bulk-enquiry',
  },
];

export default function RawHingVarietiesSection() {
  return (
    <section
      id="raw-hing-varieties"
      className="py-14 sm:py-20 px-4 sm:px-6 lg:px-8 bg-[#FAF6F0] border-t border-[#D4A64A]/20"
    >
      <div className="max-w-6xl mx-auto space-y-12">
        <div className="text-center space-y-2">
          <span className="inline-flex items-center gap-1.5 text-[10px] sm:text-xs font-bold uppercase tracking-[0.2em] text-[#8D1B1C]">
            <Layers className="w-4 h-4 text-[#C8922A]" />
            Commercial &amp; Trade Grades
          </span>
          <h2 className="font-serif text-2xl sm:text-4xl font-bold text-[#2D0B0C]">
            Our Raw Hing Varieties
          </h2>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 sm:gap-10">
          {VARIETIES.map((v) => (
            <Link
              key={v.num}
              to={v.link}
              className="group flex flex-col items-center text-center space-y-4"
            >
              <div className="relative w-36 h-36 sm:w-44 sm:h-44 rounded-2xl ring-4 ring-[#D4A64A]/45 group-hover:ring-[#8D1B1C] shadow-lg group-hover:shadow-2xl overflow-hidden bg-white transition-all duration-300 group-hover:-translate-y-1.5">
                <img
                  loading="lazy"
                  decoding="async"
                  src={v.image}
                  alt={`${v.num}. ${v.title}`}
                  className="w-full h-full object-cover object-center transition-transform duration-500 group-hover:scale-110"
                />
                <span className="absolute top-2.5 left-2.5 px-2 py-0.5 rounded-md bg-[#2D0B0C]/90 text-[#F6DF9C] text-[10px] font-bold tracking-widest">
                  {v.num}
                </span>
              </div>

              <div className="space-y-1.5">
                <h3 className="font-serif text-base sm:text-lg font-bold text-[#2D0B0C] group-hover:text-[#8D1B1C] transition-colors">
                  {v.num}. {v.title}
                </h3>
                <span className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-white border border-[#D4A64A]/40 group-hover:bg-[#8D1B1C] group-hover:text-white group-hover:border-[#8D1B1C] text-[#8D1B1C] text-[10px] sm:text-xs font-bold whitespace-nowrap transition-colors shadow-xs">
                  <span>Request Quote</span>
                  <ArrowRight className="w-3 h-3 shrink-0" />
                </span>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
