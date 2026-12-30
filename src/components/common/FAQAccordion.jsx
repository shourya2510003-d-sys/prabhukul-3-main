import React, { useState } from 'react';
import { ChevronDown, Link as LinkIcon } from 'lucide-react';
import { safeJsonLd } from '../../services/faqService';

export default function FAQAccordion({
  faqs = [],
  title = 'Frequently Asked Questions',
  subtitle = '',
  includeSchema = true,
  defaultOpenFirst = true,
  showAnchors = false,
}) {
  const [openId, setOpenId] = useState(
    defaultOpenFirst && faqs.length > 0 ? faqs[0].id : null
  );

  if (!faqs || faqs.length === 0) return null;

  const faqSchema = includeSchema
    ? {
        '@context': 'https://schema.org',
        '@type': 'FAQPage',
        mainEntity: faqs.map((f) => ({
          '@type': 'Question',
          name: f.question,
          acceptedAnswer: {
            '@type': 'Answer',
            text: f.answer,
          },
        })),
      }
    : null;

  return (
    <section
      className="w-full space-y-5"
      aria-label={title}
    >
      {faqSchema && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: safeJsonLd(faqSchema) }}
        />
      )}

      {(title || subtitle) && (
        <div className="space-y-1.5">
          {title && (
            <h2 className="font-serif text-2xl sm:text-3xl font-bold text-[#2D0B0C]">
              {title}
            </h2>
          )}
          {subtitle && (
            <p className="font-sans text-xs sm:text-sm text-[#5C534E]">
              {subtitle}
            </p>
          )}
        </div>
      )}

      <div className="space-y-3">
        {faqs.map((faq) => {
          const isOpen = openId === faq.id;
          const anchorId = faq.slug || faq.id;
          const panelId = `faq-panel-${anchorId}`;

          return (
            <article
              key={faq.id}
              id={anchorId}
              className="border border-[#D4A64A]/30 rounded-xl bg-white/95 hover:border-[#8D1B1C]/40 transition-colors overflow-hidden"
            >
              <h3 className="m-0">
                <button
                  type="button"
                  onClick={() => setOpenId(isOpen ? null : faq.id)}
                  aria-expanded={isOpen}
                  aria-controls={panelId}
                  className="w-full flex items-center justify-between gap-4 px-5 py-4 text-left cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#8D1B1C]"
                >
                  <span className="font-sans text-sm sm:text-[15px] font-semibold text-[#2D0B0C]">
                    {faq.question}
                  </span>
                  <span className="flex items-center gap-2 shrink-0">
                    {showAnchors && (
                      <a
                        href={`#${anchorId}`}
                        onClick={(e) => e.stopPropagation()}
                        title="Direct link to this question"
                        className="text-[#9E9087] hover:text-[#8D1B1C] p-1"
                        aria-label={`Anchor link for ${faq.question}`}
                      >
                        <LinkIcon className="w-3.5 h-3.5" />
                      </a>
                    )}
                    <ChevronDown
                      className={`w-4 h-4 text-[#8D1B1C] transition-transform duration-200 ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </span>
                </button>
              </h3>

              {/* Answer is ALWAYS rendered in DOM for SSR & AI/search crawlers */}
              <div
                id={panelId}
                role="region"
                className={`px-5 border-t border-[#D4A64A]/10 bg-[#FAF6F0]/40 transition-all duration-200 ${
                  isOpen ? 'py-4 block' : 'hidden'
                }`}
              >
                <p className="font-sans text-xs sm:text-sm text-[#443833] leading-relaxed">
                  {faq.answer}
                </p>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
