import React, { useState, useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import SEO from '../../components/common/SEO';
import FAQAccordion from '../../components/common/FAQAccordion';
import { getPublishedFAQs } from '../../services/faqService';
import { FAQ_CATEGORIES } from '../../data/faqBank';
import { hingKnowledgeBlogs } from '../../data/hingKnowledgeBlogs';
import { products as catalogProducts } from '../../data/catalog';
import { getProductUrl } from '../../utils/slugify';
import bgImg from '../../assets/images/WhatsApp Image 2026-07-14 at 03.25.12.jpeg';
import { HelpCircle, Search, BookOpen, ShoppingBag, ArrowRight } from 'lucide-react';

export default function FAQ() {
  const [faqs, setFaqs] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');

  useEffect(() => {
    setFaqs(getPublishedFAQs());
  }, []);

  const filteredFaqs = useMemo(() => {
    return faqs.filter((f) => {
      const matchesCat =
        selectedCategory === 'All' || f.category === selectedCategory;
      const q = searchQuery.trim().toLowerCase();
      const matchesSearch =
        !q ||
        f.question.toLowerCase().includes(q) ||
        f.answer.toLowerCase().includes(q) ||
        (f.category || '').toLowerCase().includes(q);
      return matchesCat && matchesSearch;
    });
  }, [faqs, selectedCategory, searchQuery]);

  const featuredProducts = useMemo(() => catalogProducts.slice(0, 4), []);

  return (
    <>
      <SEO
        title="FAQ Knowledge Centre – Pure Hing, Products & Ordering | Prabhukul"
        description="Search verified answers about Prabhukul Hathras Hing, ingredients, storage, shipping, orders, and traditional Indian spices."
      />
      <div
        className="w-full min-h-screen py-12 px-4 sm:px-6 lg:px-8 bg-[#FAF6F0]"
        style={{
          backgroundImage: `url(${bgImg})`,
          backgroundSize: 'cover',
          backgroundPosition: 'center',
        }}
      >
        <div className="max-w-5xl mx-auto bg-white/95 border border-[#D4A64A]/30 p-6 sm:p-10 shadow-xl rounded-2xl space-y-8">
          {/* Breadcrumbs */}
          <nav aria-label="Breadcrumb" className="text-xs text-[#5C534E] flex items-center gap-2">
            <Link to="/" className="hover:text-[#8D1B1C] font-medium">
              Home
            </Link>
            <span>/</span>
            <span className="text-[#8D1B1C] font-semibold">FAQ Knowledge Centre</span>
          </nav>

          {/* Header */}
          <header className="text-center space-y-3">
            <div className="flex justify-center text-[#3E0F12]">
              <HelpCircle className="w-8 h-8" />
            </div>
            <h1 className="font-serif text-3xl sm:text-5xl font-bold text-[#3E0F12] tracking-wide">
              Prabhukul FAQ Knowledge Centre
            </h1>
            <p className="font-sans text-xs sm:text-sm text-[#5C534E] max-w-2xl mx-auto leading-relaxed">
              Verified answers on Pure Hathras Hing, ingredients, storage, digestive products, shipping, and orders.
            </p>
          </header>

          {/* Search & Category Filters */}
          <div className="space-y-4">
            <div className="relative">
              <Search className="w-4 h-4 text-[#9E9087] absolute left-4 top-1/2 -translate-y-1/2" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search questions (e.g., Pure Hing, storage, tracking, Anardana)..."
                className="w-full pl-11 pr-4 py-3 rounded-xl border border-[#D4A64A]/40 bg-[#FAF6F0]/60 text-sm text-[#2D0B0C] focus:outline-none focus:ring-2 focus:ring-[#8D1B1C]"
                aria-label="Search FAQs"
              />
            </div>

            <div className="flex flex-wrap gap-2">
              {['All', ...FAQ_CATEGORIES].map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-colors cursor-pointer ${
                    selectedCategory === cat
                      ? 'bg-[#8D1B1C] text-white'
                      : 'bg-[#FAF4EB] text-[#2D0B0C] border border-[#E2CEB1] hover:border-[#8D1B1C]'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          {/* FAQ Accordion */}
          {filteredFaqs.length > 0 ? (
            <FAQAccordion
              faqs={filteredFaqs}
              title=""
              includeSchema={true}
              defaultOpenFirst={true}
              showAnchors={true}
            />
          ) : (
            <div className="text-center py-10 bg-[#FAF6F0] rounded-xl border border-[#D4A64A]/20">
              <p className="text-sm text-[#5C534E]">
                No published FAQs matched your search. Try another keyword or category.
              </p>
            </div>
          )}

          {/* Related Hing Knowledge Articles */}
          <section className="pt-6 border-t border-[#F0E6D8] space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-serif text-xl font-bold text-[#2D0B0C] flex items-center gap-2">
                <BookOpen className="w-5 h-5 text-[#8D1B1C]" />
                Related Hing Knowledge Guides
              </h2>
              <Link to="/blog" className="text-xs font-bold text-[#8D1B1C] hover:underline">
                View All Blogs →
              </Link>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {hingKnowledgeBlogs.slice(0, 3).map((b) => (
                <Link
                  key={b.id}
                  to={`/${b.slug}/`}
                  className="p-4 rounded-xl border border-[#D4A64A]/25 bg-[#FAF6F0]/50 hover:border-[#8D1B1C] transition-colors flex flex-col justify-between gap-2"
                >
                  <span className="text-[10px] font-bold uppercase text-[#8D1B1C]">
                    {b.category}
                  </span>
                  <h3 className="font-serif text-sm font-bold text-[#2D0B0C]">
                    {b.title}
                  </h3>
                  <span className="text-xs font-semibold text-[#C8922A] inline-flex items-center gap-1">
                    Read Guide <ArrowRight className="w-3 h-3" />
                  </span>
                </Link>
              ))}
            </div>
          </section>

          {/* Product-wise Quick Navigation */}
          <section className="pt-6 border-t border-[#F0E6D8] space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-serif text-xl font-bold text-[#2D0B0C] flex items-center gap-2">
                <ShoppingBag className="w-5 h-5 text-[#8D1B1C]" />
                Explore Products
              </h2>
              <Link to="/shop" className="text-xs font-bold text-[#8D1B1C] hover:underline">
                Shop All →
              </Link>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {featuredProducts.map((p) => (
                <Link
                  key={p.id}
                  to={getProductUrl(p)}
                  className="p-3 rounded-xl border border-[#D4A64A]/25 bg-white hover:border-[#8D1B1C] transition-colors text-center space-y-1"
                >
                  <p className="text-xs font-bold text-[#2D0B0C] line-clamp-2">
                    {p.name || p.title}
                  </p>
                  <span className="text-[11px] text-[#8D1B1C] font-semibold">
                    View Product →
                  </span>
                </Link>
              ))}
            </div>
          </section>
        </div>
      </div>
    </>
  );
}
