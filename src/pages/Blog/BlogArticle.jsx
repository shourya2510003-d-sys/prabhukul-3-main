import React, { useEffect, useState } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import SEO from '../../components/common/SEO';
import { hingKnowledgeBlogs } from '../../data/hingKnowledgeBlogs';
import bgImg from '../../assets/images/WhatsApp Image 2026-07-14 at 03.25.12.jpeg';
import { ArrowLeft, ArrowRight, BookOpen, ChevronDown, Clock, HelpCircle, Tag } from 'lucide-react';

export default function BlogArticle({ slug: propSlug }) {
  const { slug: paramSlug } = useParams();
  const location = useLocation();

  const cleanPath = location.pathname.replace(/^\/+|\/+$/g, '');
  const activeSlug = propSlug || paramSlug || cleanPath;

  const article =
    hingKnowledgeBlogs.find((b) => b.slug === activeSlug) || hingKnowledgeBlogs[0];

  const relatedArticles = hingKnowledgeBlogs.filter(
    (b) => b.slug !== article.slug
  );

  const [openFaqIndex, setOpenFaqIndex] = useState(0);

  useEffect(() => {
    window.scrollTo(0, 0);
    setOpenFaqIndex(0);
  }, [article.slug]);

  const articleSchema = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: article.title,
    description: article.metaDescription,
    image: `https://prabhukul.com${article.image}`,
    author: {
      '@type': 'Organization',
      name: 'Shree Prabhukul Hing',
      url: 'https://prabhukul.com',
    },
    publisher: {
      '@type': 'Organization',
      name: 'Shree Prabhukul Hing',
      url: 'https://prabhukul.com',
    },
    mainEntityOfPage: {
      '@type': 'WebPage',
      '@id': `https://prabhukul.com/${article.slug}/`,
    },
    articleSection: article.category || 'Hing Knowledge',
  };

  const faqSchema =
    article.faqs && article.faqs.length > 0
      ? {
          '@context': 'https://schema.org',
          '@type': 'FAQPage',
          mainEntity: article.faqs.map((faq) => ({
            '@type': 'Question',
            name: faq.q,
            acceptedAnswer: {
              '@type': 'Answer',
              text: faq.a,
            },
          })),
        }
      : null;

  return (
    <>
      <SEO title={article.seoTitle} description={article.metaDescription} />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(articleSchema) }}
      />
      {faqSchema && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
        />
      )}

      <div
        className="w-full min-h-screen py-10 px-4 sm:px-6 lg:px-8 bg-[#FAF6F0]"
        style={{
          backgroundImage: `url(${bgImg})`,
          backgroundSize: 'cover',
          backgroundPosition: 'center',
        }}
      >
        <article className="max-w-4xl mx-auto bg-white/95 border border-[#D4A64A]/30 rounded-2xl shadow-lg overflow-hidden">
          {/* Breadcrumb & Category */}
          <div className="px-6 sm:px-10 pt-6 pb-4 border-b border-[#F0E6D8] flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-xs text-[#5C534E]">
              <Link to="/" className="hover:text-[#8D1B1C] font-medium">
                Home
              </Link>
              <span>/</span>
              <Link to="/blog" className="hover:text-[#8D1B1C] font-medium">
                Blog
              </Link>
              <span>/</span>
              <span className="text-[#8D1B1C] font-semibold">
                {article.category}
              </span>
            </div>
            <Link
              to="/blog"
              className="inline-flex items-center gap-1.5 text-xs font-bold text-[#8D1B1C] hover:underline"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              All Hing Knowledge Articles
            </Link>
          </div>

          {/* Hero */}
          <div className="px-6 sm:px-10 pt-6 pb-4 space-y-4">
            <div className="flex flex-wrap items-center gap-3 text-xs text-[#5C534E]">
              <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-[#8D1B1C] text-white font-bold uppercase tracking-wider text-[10px]">
                <Tag className="w-3 h-3" />
                {article.category}
              </span>
              <span>{article.date}</span>
              <span className="inline-flex items-center gap-1">
                <Clock className="w-3.5 h-3.5" />
                {article.readTime}
              </span>
            </div>

            <h1 className="font-serif text-3xl sm:text-4xl font-bold text-[#2D0B0C] leading-tight">
              {article.title}
            </h1>

            <p className="font-sans text-sm sm:text-base text-[#5C534E] leading-relaxed">
              {article.excerpt}
            </p>

            <div className="w-full rounded-xl overflow-hidden bg-[#FAF6F0] border border-[#D4A64A]/20 mt-4">
              <img
                src={article.image}
                alt={article.title}
                className="w-full h-auto object-contain"
              />
            </div>
          </div>

          {/* Article Body */}
          <div className="px-6 sm:px-10 py-6 space-y-8 text-left">
            {article.sections.map((section, idx) => (
              <section key={idx} className="space-y-3">
                <h2 className="font-serif text-xl sm:text-2xl font-bold text-[#2D0B0C]">
                  {section.heading}
                </h2>

                {section.paragraphs &&
                  section.paragraphs.map((p, pIdx) => (
                    <p
                      key={pIdx}
                      className="font-sans text-sm sm:text-[15px] text-[#443833] leading-relaxed"
                    >
                      {p}
                    </p>
                  ))}

                {section.bullets && (
                  <ul className="list-disc pl-5 space-y-1.5 font-sans text-sm sm:text-[15px] text-[#443833]">
                    {section.bullets.map((item, bIdx) => (
                      <li key={bIdx}>{item}</li>
                    ))}
                  </ul>
                )}

                {section.table && (
                  <div className="overflow-x-auto rounded-xl border border-[#D4A64A]/30 my-3">
                    <table className="w-full text-left border-collapse text-xs sm:text-sm">
                      <thead className="bg-[#FAF4EB] text-[#2D0B0C]">
                        <tr>
                          {section.table.headers.map((h, hIdx) => (
                            <th
                              key={hIdx}
                              className="px-4 py-3 font-bold border-b border-[#D4A64A]/20"
                            >
                              {h}
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {section.table.rows.map((row, rIdx) => (
                          <tr
                            key={rIdx}
                            className="border-b border-[#F0E6D8] last:border-0"
                          >
                            {row.map((cell, cIdx) => (
                              <td
                                key={cIdx}
                                className={`px-4 py-2.5 text-[#443833] ${
                                  cIdx === 0 ? 'font-semibold text-[#2D0B0C]' : ''
                                }`}
                              >
                                {cell}
                              </td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}

                {section.note && (
                  <div className="bg-[#FAF6F0] border-l-4 border-[#8D1B1C] p-3.5 rounded-r-lg text-xs sm:text-sm text-[#443833] font-medium">
                    {section.note}
                  </div>
                )}
              </section>
            ))}

            {/* Contextual Internal Links */}
            {article.internalLinks && article.internalLinks.length > 0 && (
              <div className="bg-[#FAF4EB] border border-[#D4A64A]/30 rounded-xl p-5 space-y-3">
                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#8D1B1C]">
                  <BookOpen className="w-4 h-4" />
                  <span>Explore More in Hing Knowledge & Shop</span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {article.internalLinks.map((lnk, idx) => (
                    <Link
                      key={idx}
                      to={lnk.to}
                      className="flex items-center justify-between px-3.5 py-2.5 bg-white border border-[#E2CEB1] rounded-lg text-xs font-semibold text-[#2D0B0C] hover:border-[#8D1B1C] hover:text-[#8D1B1C] transition-colors"
                    >
                      <span>{lnk.label}</span>
                      <ArrowRight className="w-3.5 h-3.5 text-[#D4A64A]" />
                    </Link>
                  ))}
                </div>
              </div>
            )}

            {/* FAQs */}
            {article.faqs && article.faqs.length > 0 && (
              <section className="space-y-4 pt-4 border-t border-[#F0E6D8]">
                <div className="flex items-center gap-2">
                  <HelpCircle className="w-5 h-5 text-[#8D1B1C]" />
                  <h2 className="font-serif text-xl sm:text-2xl font-bold text-[#2D0B0C]">
                    Frequently Asked Questions
                  </h2>
                </div>
                <div className="space-y-3">
                  {article.faqs.map((faq, idx) => {
                    const isOpen = openFaqIndex === idx;
                    return (
                      <div
                        key={idx}
                        className="bg-[#FAF6F0] border border-[#D4A64A]/25 rounded-xl overflow-hidden transition-all"
                      >
                        <button
                          type="button"
                          onClick={() => setOpenFaqIndex(isOpen ? null : idx)}
                          className="w-full flex items-center justify-between gap-3 p-4 text-left cursor-pointer hover:bg-[#FAF4EB] transition-colors"
                          aria-expanded={isOpen}
                        >
                          <h3 className="font-sans text-sm font-bold text-[#2D0B0C]">
                            Q{idx + 1}. {faq.q}
                          </h3>
                          <ChevronDown
                            className={`w-4 h-4 text-[#8D1B1C] shrink-0 transition-transform duration-200 ${
                              isOpen ? 'rotate-180' : ''
                            }`}
                          />
                        </button>
                        {isOpen && (
                          <div className="px-4 pb-4 pt-0">
                            <p className="font-sans text-xs sm:text-sm text-[#5C534E] leading-relaxed">
                              {faq.a}
                            </p>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </section>
            )}

            {/* Related Articles */}
            <section className="space-y-4 pt-6 border-t border-[#F0E6D8]">
              <h2 className="font-serif text-xl font-bold text-[#2D0B0C]">
                More from Hing Knowledge
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {relatedArticles.map((rel) => (
                  <Link
                    key={rel.id}
                    to={`/${rel.slug}/`}
                    className="p-4 rounded-xl border border-[#D4A64A]/25 bg-white hover:border-[#8D1B1C] hover:shadow-sm transition-all flex flex-col justify-between gap-2"
                  >
                    <span className="text-[10px] font-bold uppercase tracking-wider text-[#8D1B1C]">
                      {rel.category}
                    </span>
                    <h3 className="font-serif text-base font-bold text-[#2D0B0C]">
                      {rel.title}
                    </h3>
                    <span className="text-xs font-semibold text-[#C8922A] inline-flex items-center gap-1">
                      Read Article <ArrowRight className="w-3 h-3" />
                    </span>
                  </Link>
                ))}
              </div>
            </section>
          </div>
        </article>
      </div>
    </>
  );
}
