const fs = require('fs');
let content = fs.readFileSync('src/pages/Home/index.jsx', 'utf8');

// The file has a hardcoded layout right now.
// We want to replace everything inside <SEO /> ... </SEO> and the end of the file with a dynamic mapper.

const dynamicMapper = `
      {blocks.layoutOrder?.map((blockKey) => {
        const block = blocks[blockKey];
        if (!block || !block.enabled) return null;

        switch (blockKey) {
          case 'hero': return <Hero key={blockKey} />;
          case 'trustStatsStrip': return <ScrollReveal key={blockKey} delay={0.2}><TrustStatsStrip /></ScrollReveal>;
          case 'shopByCategory': return <ScrollReveal key={blockKey}><ShopByCategory /></ScrollReveal>;
          case 'bestSellers': return <div key={blockKey} className="overflow-hidden"><ScrollReveal><BestSellers /></ScrollReveal></div>;
          case 'brandStory': return <ScrollReveal key={blockKey}><BrandStory /></ScrollReveal>;
          case 'whyChoose': return <ScrollReveal key={blockKey}><WhyChoose /></ScrollReveal>;
          case 'hingBenefits': return <ScrollReveal key={blockKey}><HingBenefits /></ScrollReveal>;
          case 'ingredientsQuality': return <ScrollReveal key={blockKey}><IngredientsQuality /></ScrollReveal>;
          case 'manufacturingProcess': return <ScrollReveal key={blockKey}><ManufacturingProcess /></ScrollReveal>;
          case 'testimonials': return <ScrollReveal key={blockKey}><Testimonials /></ScrollReveal>;
          case 'certifications': return <ScrollReveal key={blockKey}><Certifications /></ScrollReveal>;
          case 'faqs': return <ScrollReveal key={blockKey}><FAQPreview /></ScrollReveal>;
          case 'blogs': return <ScrollReveal key={blockKey}><BlogSection /></ScrollReveal>;
          case 'contactPreview': return <ScrollReveal key={blockKey}><ContactPreview /></ScrollReveal>;
          case 'socialFeed': return <ScrollReveal key={blockKey}><SocialFeed /></ScrollReveal>;
          case 'newsletter': return <ScrollReveal key={blockKey}><Newsletter /></ScrollReveal>;
          default: return null;
        }
      })}
`;

// Now find where to replace. 
// We will replace from {blocks.hero?.enabled && <Hero />} to {blocks.newsletter?.enabled && ( ... )}

const startTag = "{/* 1. Hero — APPROVED, DO NOT MODIFY */}";
const endTag = "</>";

const idxStart = content.indexOf(startTag);
const idxEnd = content.lastIndexOf(endTag);

if (idxStart !== -1 && idxEnd !== -1) {
  content = content.substring(0, idxStart) + dynamicMapper + "\n    " + endTag;
  fs.writeFileSync('src/pages/Home/index.jsx', content);
  console.log('Home/index.jsx patched for dynamic order');
} else {
  console.log('Could not find boundaries');
}
