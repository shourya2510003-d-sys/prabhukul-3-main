import React from 'react';
import SEO from '../../components/common/SEO';
import bgImg from '../../assets/images/WhatsApp Image 2026-07-14 at 03.25.12.jpeg';
import { qualityPoints, processSteps } from '../../data/homeData';
import { CheckCircle, ShieldCheck, Info, ArrowRight, ExternalLink, Sparkles, Award } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function IngredientsQualityPage() {
  return (
    <>
      <SEO 
        title="Ingredients & Quality – Hathras Asafoetida Sourcing & Scientific Standards" 
        description="Read about our sourcing of raw Ferula asafoetida resin, Spices Board of India standards, GI Tag credentials, PubMed clinical studies on hing, and ISO certified compounding." 
      />
      <div 
        className="w-full min-h-screen py-12 px-4 sm:px-6 lg:px-8 bg-[#FAF6F0]"
        style={{ backgroundImage: `url(${bgImg})`, backgroundSize: 'cover', backgroundPosition: 'center' }}
      >
        <div className="max-w-4xl mx-auto bg-white/95 border border-[#D4A64A]/30 p-8 sm:p-12 shadow-xl rounded-sm space-y-12">
          
          {/* Header */}
          <div className="text-center space-y-4">
            <div className="flex justify-center text-[#163728]">
              <ShieldCheck className="w-8 h-8" />
            </div>
            <h1 
              className="font-serif text-4xl sm:text-5xl font-bold text-[#3E0F12] uppercase tracking-wide"
            >
              Ingredients & Quality
            </h1>
            <p className="text-[#C8922A] text-xs uppercase tracking-[0.2em] font-semibold">ISO 9001:2015 Certified Sourcing & Compounding</p>
            <div className="flex justify-center mt-2">
              <span className="text-[#D4A64A] text-lg">✦ ❖ ✦</span>
            </div>
          </div>

          {/* Sourcing Introduction with Authority Links */}
          <div className="space-y-4 text-left">
            <h2 className="font-serif text-2xl font-bold text-[#163728]">How We Source Raw Resin</h2>
            <p className="font-sans text-[13px] text-[#5C534E] leading-relaxed">
              True asafoetida starts as a milky sap harvested from the root rhizomes of wild{' '}
              <a 
                href="https://en.wikipedia.org/wiki/Asafoetida" 
                target="_blank" 
                rel="noopener noreferrer" 
                className="text-[#8D1B1C] font-semibold underline decoration-[#D4A64A] hover:text-[#5C1113] inline-flex items-center gap-0.5"
              >
                <em>Ferula asafoetida</em> plants <ExternalLink className="w-3 h-3 text-[#D4A64A]" />
              </a>{' '}
              indigenous to the rugged, high-altitude arid regions. These raw crystals are extremely aromatic, rich in natural resin, gum, and therapeutic volatile sulfur oils (notably <em>sec</em>-butyl propenyl disulfide).
            </p>
            <p className="font-sans text-[13px] text-[#5C534E] leading-relaxed">
              At Prabhukul, we source our raw resin directly from generational agricultural growers adhering to{' '}
              <a 
                href="https://www.indianspices.com/" 
                target="_blank" 
                rel="noopener noreferrer" 
                className="text-[#8D1B1C] font-semibold underline decoration-[#D4A64A] hover:text-[#5C1113] inline-flex items-center gap-0.5"
              >
                Spices Board of India standards <ExternalLink className="w-3 h-3 text-[#D4A64A]" />
              </a>. Each incoming consignment undergoes strict physical inspection, moisture profiling, and purity testing to eliminate impurities before artisanal blending in Hathras, Uttar Pradesh — the Geographical Indication capital of Indian Hing.
            </p>
          </div>

          {/* Authoritative Credentials & Scientific Research References Banner */}
          <div className="bg-gradient-to-br from-[#FAF4EB] to-white border border-[#D4A64A]/40 rounded-xl p-5 shadow-xs text-left space-y-3">
            <div className="flex items-center gap-2">
              <Award className="w-4 h-4 text-[#8D1B1C]" />
              <h3 className="font-serif text-sm font-bold text-[#2D0B0C] uppercase tracking-wider">
                Recognized Credentials & Peer-Reviewed Science
              </h3>
            </div>
            <p className="text-[12px] text-[#5C534E] leading-relaxed font-sans">
              Prabhukul operates under full governmental compliance and rigorous third-party food standards:
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
              <a 
                href="https://ipindia.gov.in/" 
                target="_blank" 
                rel="noopener noreferrer"
                className="flex items-center justify-between p-2.5 bg-white rounded-lg border border-[#E8DDD0] hover:border-[#8D1B1C] hover:shadow-xs transition-all text-[11.5px] text-[#2D0B0C] group"
              >
                <span className="font-medium">🏛️ <strong>GI Registry India:</strong> Hathras Hing</span>
                <ExternalLink className="w-3.5 h-3.5 text-[#C8922A] group-hover:text-[#8D1B1C]" />
              </a>
              <a 
                href="https://odopup.in/" 
                target="_blank" 
                rel="noopener noreferrer"
                className="flex items-center justify-between p-2.5 bg-white rounded-lg border border-[#E8DDD0] hover:border-[#8D1B1C] hover:shadow-xs transition-all text-[11.5px] text-[#2D0B0C] group"
              >
                <span className="font-medium">🇮🇳 <strong>ODOP UP Portal:</strong> Hathras District</span>
                <ExternalLink className="w-3.5 h-3.5 text-[#C8922A] group-hover:text-[#8D1B1C]" />
              </a>
              <a 
                href="https://www.fssai.gov.in/" 
                target="_blank" 
                rel="noopener noreferrer"
                className="flex items-center justify-between p-2.5 bg-white rounded-lg border border-[#E8DDD0] hover:border-[#8D1B1C] hover:shadow-xs transition-all text-[11.5px] text-[#2D0B0C] group"
              >
                <span className="font-medium">🛡️ <strong>FSSAI:</strong> Food Safety Regulations</span>
                <ExternalLink className="w-3.5 h-3.5 text-[#C8922A] group-hover:text-[#8D1B1C]" />
              </a>
              <a 
                href="https://pubmed.ncbi.nlm.nih.gov/?term=Ferula+asafoetida+digestive" 
                target="_blank" 
                rel="noopener noreferrer"
                className="flex items-center justify-between p-2.5 bg-white rounded-lg border border-[#E8DDD0] hover:border-[#8D1B1C] hover:shadow-xs transition-all text-[11.5px] text-[#2D0B0C] group"
              >
                <span className="font-medium">🔬 <strong>PubMed / NCBI:</strong> Ferula Clinical Research</span>
                <ExternalLink className="w-3.5 h-3.5 text-[#C8922A] group-hover:text-[#8D1B1C]" />
              </a>
            </div>
          </div>

          {/* Quality Grid (4 key points) */}
          <div className="space-y-6 text-left">
            <h2 className="font-serif text-2xl font-bold text-[#3E0F12]">Our Quality Standards</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {qualityPoints.map((point) => (
                <div key={point.title} className="flex gap-3 p-4 border border-[#D4A64A]/25 bg-[#FAF6F0]/50 rounded-sm">
                  <CheckCircle className="w-5 h-5 text-[#163728] shrink-0 mt-0.5" strokeWidth={1.8} />
                  <div>
                    <h3 className="font-sans text-[13px] font-bold text-[#2D0B0C]">{point.title}</h3>
                    <p className="font-sans text-[12px] text-[#5C534E] leading-relaxed mt-1">{point.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Manufacturing Process */}
          <div className="space-y-8 text-left border-t border-[#D4A64A]/20 pt-8">
            <h2 className="font-serif text-2xl font-bold text-[#163728]">Our Processing Method</h2>
            <div className="space-y-6">
              {processSteps.map((step) => (
                <div key={step.step} className="flex gap-4 items-start bg-white p-4 border border-[#D4A64A]/20 shadow-sm">
                  <div className="w-8 h-8 rounded-full bg-[#163728] text-white flex items-center justify-center shrink-0 font-serif font-bold text-[14px]">
                    {step.step}
                  </div>
                  <div>
                    <h3 className="font-serif text-[15px] font-bold text-[#2D0B0C]">{step.title}</h3>
                    <p className="font-sans text-[12px] text-[#5C534E] leading-relaxed mt-1">{step.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Direct Product Discovery Banner */}
          <div className="bg-[#FAF4EB] p-6 border border-[#D4A64A]/40 rounded-xl text-center space-y-3">
            <h3 className="font-serif text-lg font-bold text-[#2D0B0C]">Experience Authentic Hathras Hing in Your Kitchen</h3>
            <p className="font-sans text-[12px] text-[#5C534E] max-w-lg mx-auto">
              Choose from 100% pure raw hing crystals (Hing Dana), aromatic everyday compounds, or our gut-friendly ayurvedic digestives.
            </p>
            <div className="flex flex-wrap justify-center gap-3 pt-2">
              <Link 
                to="/shop?category=Hing"
                className="px-5 py-2.5 bg-[#8D1B1C] hover:bg-[#6c1415] text-white text-xs font-bold rounded-lg transition-colors shadow-sm"
              >
                Shop Pure Hing Collection
              </Link>
              <Link 
                to="/shop?category=Digestive"
                className="px-5 py-2.5 bg-white border border-[#8D1B1C] text-[#8D1B1C] hover:bg-[#FAF4EB] text-xs font-bold rounded-lg transition-colors"
              >
                Explore Ayurvedic Digestives
              </Link>
            </div>
          </div>

          {/* FAQ Redirect */}
          <div className="bg-[#FAF6F0] p-6 border border-[#D4A64A]/30 text-center rounded-sm space-y-4">
            <div className="flex justify-center text-[#C8922A]">
              <Info className="w-6 h-6" />
            </div>
            <p className="font-sans text-[12px] text-[#5C534E] leading-relaxed">
              Have questions about how to store your hing, or whether our products contain gluten? Visit our FAQ section for complete storage and usage advice.
            </p>
            <Link 
              to="/faq"
              className="inline-flex items-center gap-1 text-[11px] font-bold uppercase tracking-wider text-[#3E0F12] hover:text-[#C8922A] transition-colors"
            >
              Go to FAQs <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

        </div>
      </div>
    </>
  );
}
