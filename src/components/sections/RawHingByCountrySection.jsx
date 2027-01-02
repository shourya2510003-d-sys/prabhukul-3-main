import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Globe } from 'lucide-react';

const ORIGINS = [
  {
    id: 'afghanistan',
    country: 'Afghanistan',
    title: 'Afghan Raw Hing',
    image: '/assets/images/origins/afghani-hing.jpg',
    grades: 'Paste • Dana • Kabuli • Sirkus',
    desc: 'Directly imported Afghan-origin asafoetida, available in selected commercial grades and forms.',
    link: '/bulk-enquiry',
  },
  {
    id: 'iran',
    country: 'Iran',
    title: 'Irani Raw Hing',
    image: '/assets/images/origins/irani-hing.jpg',
    grades: 'Paste • Dana • Khada / Ras',
    desc: 'Iranian-origin raw asafoetida sourced for commercial spice manufacturing and processing.',
    link: '/bulk-enquiry',
  },
  {
    id: 'uzbekistan',
    country: 'Uzbekistan',
    title: 'Uzbeki Raw Hing',
    image: '/assets/images/origins/uzbeki-hing.jpg',
    grades: 'Dana • Nukra',
    desc: 'Central Asian raw asafoetida varieties available in different traditional commercial grades.',
    link: '/bulk-enquiry',
  },
  {
    id: 'tajikistan',
    country: 'Tajikistan',
    title: 'Tajiki Raw Hing',
    image: '/assets/images/origins/tajiki-hing.jpg',
    grades: 'Paste • Dana • Sarkash',
    desc: 'Raw asafoetida from Central Asian sourcing networks, available in selected trade forms.',
    link: '/bulk-enquiry',
  },
];

export default function RawHingByCountrySection() {
  return (
    <section
      id="raw-hing-by-country"
      className="py-14 sm:py-20 px-4 sm:px-6 lg:px-8 bg-[#FAF6F0] border-t border-[#D4A64A]/20"
    >
      <div className="max-w-6xl mx-auto space-y-12">
        <div className="text-center space-y-2">
          <span className="inline-flex items-center gap-1.5 text-[10px] sm:text-xs font-bold uppercase tracking-[0.2em] text-[#8D1B1C]">
            <Globe className="w-4 h-4 text-[#C8922A]" />
            International Sourcing
          </span>
          <h2 className="font-serif text-2xl sm:text-4xl font-bold text-[#2D0B0C]">
            Explore Raw Hing by Country
          </h2>
          <p className="font-sans text-xs sm:text-sm text-[#5C534E] max-w-2xl mx-auto">
            Explore our international raw hing collection and discover the variety that suits your manufacturing requirements.
          </p>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-8 sm:gap-10">
          {ORIGINS.map((item) => (
            <Link
              key={item.id}
              to={`/raw-hing/${item.id}`}
              className="group flex flex-col items-center text-center space-y-3.5"
            >
              <div className="w-36 h-36 sm:w-44 sm:h-44 rounded-full ring-4 ring-[#D4A64A]/45 group-hover:ring-[#8D1B1C] shadow-lg group-hover:shadow-2xl overflow-hidden bg-white transition-all duration-300 group-hover:-translate-y-1.5">
                <img
                  loading="lazy"
                  decoding="async"
                  src={item.image}
                  alt={`${item.country} – ${item.title}`}
                  className="w-full h-full object-cover object-center transition-transform duration-500 group-hover:scale-110"
                />
              </div>

              <div className="space-y-1.5 flex-1 flex flex-col justify-between items-center w-full">
                <div className="space-y-1">
                  <span className="text-[10px] font-bold uppercase tracking-widest text-[#C8922A] block">
                    Origin: {item.country}
                  </span>
                  <h3 className="font-serif text-base sm:text-lg font-bold text-[#2D0B0C] group-hover:text-[#8D1B1C] transition-colors">
                    {item.title}
                  </h3>
                  <p className="text-[11px] font-semibold text-[#5C534E] min-h-[2.25rem] flex items-center justify-center">
                    {item.grades}
                  </p>
                </div>
                <span className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-white border border-[#D4A64A]/40 group-hover:bg-[#8D1B1C] group-hover:text-white group-hover:border-[#8D1B1C] text-[#8D1B1C] text-[10px] sm:text-xs font-bold whitespace-nowrap transition-colors shadow-xs">
                  <span>Enquire Now</span>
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
