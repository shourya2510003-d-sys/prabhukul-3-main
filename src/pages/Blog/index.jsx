import React, { useState, useEffect } from 'react';
import SEO from '../../components/common/SEO';
import { getBlogs } from '../../services/db';
import { hingKnowledgeBlogs } from '../../data/hingKnowledgeBlogs';
import bgImg from '../../assets/images/WhatsApp Image 2026-07-14 at 03.25.12.jpeg';
import { Clock, BookOpen, ExternalLink, Sparkles, ArrowRight, X } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function Blog() {
  const [blogs, setBlogs] = useState([]);
  const [selectedArticle, setSelectedArticle] = useState(null);

  useEffect(() => {
    const dbBlogs = getBlogs().filter(b => b.published !== false);
    const existingSlugs = new Set(dbBlogs.map(b => b.slug).filter(Boolean));
    const missingKnowledgeBlogs = hingKnowledgeBlogs.filter(b => !existingSlugs.has(b.slug));
    setBlogs([...missingKnowledgeBlogs, ...dbBlogs]);
  }, []);

  return (
    <>
      <SEO 
        title="Hing Knowledge Journal & Scientific Research | Prabhukul" 
        description="Explore the culinary history, Hathras GI Tag heritage, and PubMed clinical studies on the digestive wellness of pure Ferula asafoetida." 
      />
      <div 
        className="w-full min-h-screen py-12 px-4 sm:px-6 lg:px-8 bg-[#FAF6F0]"
        style={{ backgroundImage: `url(${bgImg})`, backgroundSize: 'cover', backgroundPosition: 'center' }}
      >
        <div className="max-w-6xl mx-auto space-y-10">
          
          {/* Header */}
          <div className="text-center space-y-4">
            <div className="flex justify-center text-[#3E0F12]">
              <BookOpen className="w-8 h-8" />
            </div>
            <h1 
              className="font-serif text-4xl sm:text-5xl font-bold text-[#3E0F12] uppercase tracking-wide"
            >
              Blogs & Journal
            </h1>
            <p className="font-sans text-[13px] text-[#5C534E] max-w-xl mx-auto leading-relaxed">
              Explore culinary guides, historical facts about Hathras, health advantages of asafoetida, and recipe suggestions.
            </p>
            <div className="flex justify-center mt-2">
              <span className="text-[#D4A64A] text-lg">✦ ❖ ✦</span>
            </div>
          </div>

          {/* Authoritative Resource References Pill Banner */}
          <div className="max-w-4xl mx-auto bg-white/90 border border-[#D4A64A]/30 rounded-xl p-4 sm:p-5 shadow-xs flex flex-wrap items-center justify-between gap-3 text-left">
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-[#8D1B1C]" />
              <span className="text-xs font-bold text-[#2D0B0C] uppercase tracking-wide">
                Trusted Reference Sources:
              </span>
            </div>
            <div className="flex flex-wrap gap-2 text-[11px]">
              <a 
                href="https://pubmed.ncbi.nlm.nih.gov/?term=Ferula+asafoetida" 
                target="_blank" 
                rel="noopener noreferrer" 
                className="px-2.5 py-1 bg-[#FAF4EB] border border-[#E2CEB1] rounded-full text-[#8D1B1C] hover:bg-[#8D1B1C] hover:text-white transition-colors inline-flex items-center gap-1 font-medium"
              >
                PubMed Studies <ExternalLink className="w-2.5 h-2.5" />
              </a>
              <a 
                href="https://ipindia.gov.in/" 
                target="_blank" 
                rel="noopener noreferrer" 
                className="px-2.5 py-1 bg-[#FAF4EB] border border-[#E2CEB1] rounded-full text-[#8D1B1C] hover:bg-[#8D1B1C] hover:text-white transition-colors inline-flex items-center gap-1 font-medium"
              >
                GI Registry India <ExternalLink className="w-2.5 h-2.5" />
              </a>
              <a 
                href="https://odopup.in/" 
                target="_blank" 
                rel="noopener noreferrer" 
                className="px-2.5 py-1 bg-[#FAF4EB] border border-[#E2CEB1] rounded-full text-[#8D1B1C] hover:bg-[#8D1B1C] hover:text-white transition-colors inline-flex items-center gap-1 font-medium"
              >
                ODOP Hathras <ExternalLink className="w-2.5 h-2.5" />
              </a>
              <a 
                href="https://www.indianspices.com/" 
                target="_blank" 
                rel="noopener noreferrer" 
                className="px-2.5 py-1 bg-[#FAF4EB] border border-[#E2CEB1] rounded-full text-[#8D1B1C] hover:bg-[#8D1B1C] hover:text-white transition-colors inline-flex items-center gap-1 font-medium"
              >
                Spices Board India <ExternalLink className="w-2.5 h-2.5" />
              </a>
            </div>
          </div>

          {/* Hing Knowledge & Information Overview Infographics */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-white/95 border border-[#D4A64A]/30 rounded-2xl p-3 shadow-sm overflow-hidden">
              <img
                src="/assets/images/blog/hing-overview-2.jpg"
                alt="Hing Knowledge & Information - Everything About Hing (Asafoetida)"
                className="w-full h-auto object-contain rounded-xl"
              />
            </div>
            <div className="bg-white/95 border border-[#D4A64A]/30 rounded-2xl p-3 shadow-sm overflow-hidden">
              <img
                src="/assets/images/blog/hing-overview-1.jpg"
                alt="Hing (Asafoetida) Small Spice Big Benefits - Prabhukul Hing"
                className="w-full h-auto object-contain rounded-xl"
              />
            </div>
          </div>

          {/* Blog Cards Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 text-left">
            {blogs.map((blog) => (
              <div key={blog.id} className="group flex flex-col bg-white border border-[#D4A64A]/25 overflow-hidden hover:shadow-lg transition-all duration-300 rounded-lg">
                <div className="w-full overflow-hidden bg-[#FAF6F0] relative">
                  <img loading="lazy" decoding="async" 
                    src={blog.image} 
                    alt={blog.title} 
                    className="w-full h-auto object-contain group-hover:scale-102 transition-transform duration-500" 
                  />
                  <div className="absolute top-3 left-3 px-2.5 py-0.5 rounded-full bg-[#8D1B1C]/90 text-white text-[10px] font-bold uppercase tracking-wider backdrop-blur-xs">
                    Editorial Guide
                  </div>
                </div>
                <div className="p-6 flex flex-col flex-1 gap-3 justify-between">
                  <div className="space-y-2">
                    <div className="flex justify-between items-center text-[10px] text-[#9E9087]">
                      <span>{blog.date}</span>
                      <span className="flex items-center gap-1"><Clock className="w-3.5 h-3.5" />{blog.readTime}</span>
                    </div>
                    <h2 className="font-serif text-xl font-bold text-[#2D0B0C] leading-snug group-hover:text-[#3E0F12] transition-colors">
                      {blog.title}
                    </h2>
                    <p className="font-sans text-[12px] text-[#5C534E] leading-relaxed line-clamp-3">
                      {blog.excerpt}
                    </p>
                  </div>
                  <div className="pt-3 border-t border-[#D4A64A]/10 flex items-center justify-between">
                    {blog.slug ? (
                      <Link
                        to={`/${blog.slug}/`}
                        className="text-[11px] font-bold uppercase tracking-wider text-[#C8922A] hover:text-[#3E0F12] transition-colors inline-flex items-center gap-1"
                      >
                        Read Full Article →
                      </Link>
                    ) : (
                      <button 
                        onClick={() => setSelectedArticle(blog)}
                        className="text-[11px] font-bold uppercase tracking-wider text-[#C8922A] hover:text-[#3E0F12] transition-colors cursor-pointer inline-flex items-center gap-1"
                      >
                        Read Full Article →
                      </button>
                    )}
                    <Link 
                      to="/shop?category=Hing"
                      className="text-[10px] font-semibold text-[#8D1B1C] hover:underline"
                    >
                      Shop Hathras Hing
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>

        </div>

        {/* Article Reader Modal */}
        {selectedArticle && (
          <div 
            className="fixed inset-0 z-50 bg-[#2D0B0C]/80 backdrop-blur-sm flex items-center justify-center p-4 transition-all duration-300"
            onClick={() => setSelectedArticle(null)}
          >
            <div 
              className="max-w-2xl w-full max-h-[90vh] overflow-y-auto bg-white p-6 sm:p-8 rounded-2xl border-2 border-[#D4A64A] shadow-2xl text-left space-y-5"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between border-b border-[#F0E6D8] pb-3">
                <span className="text-[10px] font-bold uppercase tracking-widest px-3 py-1 bg-[#FAF4EB] text-[#8D1B1C] rounded-full border border-[#D4A64A]/30">
                  Prabhukul Heritage Journal
                </span>
                <button 
                  onClick={() => setSelectedArticle(null)}
                  className="p-1.5 rounded-full hover:bg-stone-100 text-stone-600 transition-colors"
                  aria-label="Close"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="aspect-[16/9] w-full rounded-xl overflow-hidden bg-stone-100">
                <img 
                  src={selectedArticle.image} 
                  alt={selectedArticle.title}
                  className="w-full h-full object-cover"
                />
              </div>

              <h2 className="font-serif text-2xl sm:text-3xl font-bold text-[#2D0B0C]">
                {selectedArticle.title}
              </h2>

              <p className="font-sans text-sm text-[#443833] leading-relaxed">
                {selectedArticle.excerpt}
              </p>

              <div className="bg-[#FAF6F0] p-4 rounded-xl border border-[#D4A64A]/30 space-y-2">
                <p className="text-xs font-bold text-[#8D1B1C] uppercase tracking-wide">
                  Did You Know?
                </p>
                <p className="text-xs text-[#5C534E] leading-relaxed">
                  Asafoetida (<em>Ferula foetida</em>) has been catalogued in Ayurvedic pharmacopoeia for over 2,500 years for stimulating stomach digestive enzymes and balancing Vata dosha. Hathras in Uttar Pradesh holds the official <strong>Geographical Indication (GI Tag)</strong> as India's preeminent hing compounding epicenter.
                </p>
              </div>

              {/* Verified Authoritative External Links */}
              <div className="border-t border-[#F0E6D8] pt-4 space-y-2">
                <p className="text-[11px] font-bold text-[#2D0B0C] uppercase tracking-wider">
                  Further Reading & Academic References:
                </p>
                <div className="flex flex-col sm:flex-row gap-2 text-xs">
                  <a 
                    href="https://pubmed.ncbi.nlm.nih.gov/?term=Ferula+asafoetida" 
                    target="_blank" 
                    rel="noopener noreferrer" 
                    className="p-2.5 bg-stone-50 border border-stone-200 rounded-lg hover:border-[#8D1B1C] text-[#8D1B1C] font-semibold flex items-center justify-between flex-1"
                  >
                    <span>PubMed Clinical Literature</span>
                    <ExternalLink className="w-3.5 h-3.5 text-[#D4A64A]" />
                  </a>
                  <a 
                    href="https://ipindia.gov.in/" 
                    target="_blank" 
                    rel="noopener noreferrer" 
                    className="p-2.5 bg-stone-50 border border-stone-200 rounded-lg hover:border-[#8D1B1C] text-[#8D1B1C] font-semibold flex items-center justify-between flex-1"
                  >
                    <span>IP India GI Registry</span>
                    <ExternalLink className="w-3.5 h-3.5 text-[#D4A64A]" />
                  </a>
                </div>
              </div>

              <div className="pt-2 flex justify-end">
                <Link
                  to="/shop?category=Hing"
                  onClick={() => setSelectedArticle(null)}
                  className="px-5 py-2.5 bg-[#8D1B1C] hover:bg-[#6c1415] text-white text-xs font-bold rounded-xl transition-all shadow-sm flex items-center gap-1.5"
                >
                  <span>Explore Hathras Hing Products</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
          </div>
        )}
      </div>
    </>
  );
}
