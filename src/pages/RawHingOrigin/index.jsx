import React, { useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import SEO from '../../components/common/SEO';
import { ArrowLeft, ArrowRight, Globe, CheckCircle2, Package } from 'lucide-react';

const ORIGIN_DETAILS = {
  afghanistan: {
    country: 'Afghanistan',
    title: 'Afghan Raw Hing',
    image: '/assets/images/origins/afghani-hing.jpg',
    tagline: 'Directly imported Afghan-origin asafoetida in selected commercial grades and forms.',
    overview:
      'Afghan Raw Hing is sourced from Ferula plants grown in the arid highlands of Afghanistan. Prized by Indian spice compounders and manufacturers for its potent, lingering aroma and consistent resin quality.',
    grades: [
      {
        name: 'Paste Hing',
        desc: 'Semi-solid raw asafoetida paste suited for traditional compounding and high-aroma blends.',
      },
      {
        name: 'Dana Hing',
        desc: 'Granular/crystal resin pieces ideal for grinding, sorting, and pure hing packaging.',
      },
      {
        name: 'Kabuli Hing',
        desc: 'Traditional pale/milky-white commercial grade valued for clean appearance and strong aroma.',
      },
      {
        name: 'Sirkus Hing',
        desc: 'Specialised trade variety supplied according to commercial grade and raw material specifications.',
      },
    ],
  },
  iran: {
    country: 'Iran',
    title: 'Irani Raw Hing',
    image: '/assets/images/origins/irani-hing.jpg',
    tagline: 'Iranian-origin raw asafoetida sourced for commercial spice manufacturing and processing.',
    overview:
      'Irani Raw Hing is harvested from desert Ferula species in Iran. Known for its deep, earthy pungency and reliable oil/resin content for industrial compounding.',
    grades: [
      {
        name: 'Paste Hing',
        desc: 'Rich semi-solid resin paste formulated for commercial spice processing.',
      },
      {
        name: 'Dana Hing',
        desc: 'Natural dried resin granules for direct grinding and pure hing applications.',
      },
      {
        name: 'Khada / Ras',
        desc: 'Traditional lump and resinous forms used in authentic Hathras-style compounding.',
      },
    ],
  },
  uzbekistan: {
    country: 'Uzbekistan',
    title: 'Uzbeki Raw Hing',
    image: '/assets/images/origins/uzbeki-hing.jpg',
    tagline: 'Central Asian raw asafoetida varieties available in traditional commercial grades.',
    overview:
      'Uzbeki Raw Hing is sourced from Central Asian steppe regions, offering balanced aroma profiles and clean resin consistency for spice manufacturers.',
    grades: [
      {
        name: 'Dana Hing',
        desc: 'Clean granular raw hing suited for industrial milling and blending.',
      },
      {
        name: 'Nukra Hing',
        desc: 'Premium pale-toned commercial grade prized for purity and bright aroma.',
      },
    ],
  },
  tajikistan: {
    country: 'Tajikistan',
    title: 'Tajiki Raw Hing',
    image: '/assets/images/origins/tajiki-hing.jpg',
    tagline: 'Raw asafoetida from Central Asian sourcing networks in selected trade forms.',
    overview:
      'Tajiki Raw Hing comes from mountainous Central Asian sourcing networks, delivering concentrated oleo-gum-resin for specialized compounding and B2B supply.',
    grades: [
      {
        name: 'Paste Hing',
        desc: 'Semi-solid raw resin paste for high-strength spice formulations.',
      },
      {
        name: 'Dana Hing',
        desc: 'Granular resin form for commercial processing.',
      },
      {
        name: 'Sarkash Hing',
        desc: 'Traditional trade grade supplied to specification for bulk buyers.',
      },
    ],
  },
};

export default function RawHingOrigin() {
  const { country } = useParams();
  const key = (country || 'afghanistan').toLowerCase();
  const data = ORIGIN_DETAILS[key] || ORIGIN_DETAILS.afghanistan;

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [key]);

  return (
    <>
      <SEO
        title={`${data.country} – ${data.title} | Prabhukul Raw Hing Collection`}
        description={data.tagline}
      />
      <div className="min-h-screen bg-[#FAF6F0] py-10 px-4 sm:px-6 lg:px-8">
        <div className="max-w-5xl mx-auto space-y-8">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <nav className="text-xs text-[#5C534E] flex items-center gap-2">
              <Link to="/" className="hover:text-[#8D1B1C] font-medium">Home</Link>
              <span>/</span>
              <span className="text-[#8D1B1C] font-semibold">{data.country} – {data.title}</span>
            </nav>
            <Link
              to="/home#raw-hing-by-country"
              className="inline-flex items-center gap-1.5 text-xs font-bold text-[#8D1B1C] hover:underline"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              Back to All Origins
            </Link>
          </div>

          <div className="bg-white rounded-3xl border border-[#D4A64A]/30 shadow-lg overflow-hidden grid grid-cols-1 md:grid-cols-2">
            <div className="bg-[#FAF6F0] p-6 flex items-center justify-center">
              <img
                src={data.image}
                alt={`${data.country} – ${data.title}`}
                className="w-full max-h-80 object-cover rounded-2xl shadow-md"
              />
            </div>
            <div className="p-6 sm:p-8 flex flex-col justify-between space-y-5">
              <div className="space-y-3">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#FAF4EB] border border-[#E2CEB1] text-[#8D1B1C] text-[10px] font-bold uppercase tracking-widest">
                  <Globe className="w-3.5 h-3.5" />
                  Origin: {data.country}
                </span>
                <h1 className="font-serif text-3xl sm:text-4xl font-bold text-[#2D0B0C]">
                  {data.title}
                </h1>
                <p className="text-sm text-[#5C534E] leading-relaxed">
                  {data.overview}
                </p>
              </div>

              <div className="pt-2">
                <Link
                  to="/bulk-enquiry"
                  className="w-full sm:w-auto px-6 py-3 rounded-xl bg-[#8D1B1C] hover:bg-[#6c1415] text-white text-xs sm:text-sm font-bold inline-flex items-center justify-center gap-2 transition-colors shadow-sm"
                >
                  <Package className="w-4 h-4" />
                  <span>Request Bulk Quote / Sample</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </div>
          </div>

          <div className="space-y-4">
            <h2 className="font-serif text-2xl font-bold text-[#2D0B0C]">
              Available Grades &amp; Commercial Forms
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {data.grades.map((g) => (
                <div
                  key={g.name}
                  className="bg-white rounded-2xl border border-[#D4A64A]/30 p-5 space-y-2 shadow-xs"
                >
                  <div className="flex items-center gap-2 text-[#8D1B1C]">
                    <CheckCircle2 className="w-4 h-4 shrink-0" />
                    <h3 className="font-serif text-lg font-bold text-[#2D0B0C]">
                      {g.name}
                    </h3>
                  </div>
                  <p className="text-xs sm:text-sm text-[#5C534E] leading-relaxed">
                    {g.desc}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
