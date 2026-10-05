const fs = require('fs');

// 1. Fix db.js
let dbContent = fs.readFileSync('src/services/db.js', 'utf8');

const oldDefaultOrder = `  const defaultOrder = [
    'hero', 'trustStatsStrip', 'shopByCategory', 'bestSellers', 
    'brandStory', 'whyChoose', 'hingBenefits', 'ingredientsQuality',
    'manufacturingProcess', 'testimonials', 'certifications',
    'faqs', 'blogs', 'contactPreview', 'socialFeed', 'newsletter'
  ];`;

const newDefaultOrder = `  const defaultOrder = [
    'hero', 'trustStatsStrip', 'shopByCategory', 'popularHings', 'bestSellers', 
    'brandStory', 'whyChoose', 'productReviews', 'hingBenefits', 'ingredientsQuality',
    'manufacturingProcess', 'testimonials', 'certifications',
    'faqs', 'blogs', 'finalCTA', 'contactPreview', 'socialFeed', 'newsletter'
  ];
  
  if (!blocks.popularHings) blocks.popularHings = { enabled: true };
  if (!blocks.productReviews) blocks.productReviews = { enabled: true };
  if (!blocks.finalCTA) blocks.finalCTA = { enabled: true };`;

dbContent = dbContent.replace(oldDefaultOrder, newDefaultOrder);
fs.writeFileSync('src/services/db.js', dbContent);

// 2. Fix AdminHomepage.jsx
let adminContent = fs.readFileSync('src/pages/Admin/Homepage.jsx', 'utf8');

const addSections = `{ key: 'shopByCategory', name: 'Shop by Category Carousel', fields: [{ name: 'heading', label: 'Header Title', type: 'text' }] },
    { key: 'popularHings', name: 'Popular Hings Section', fields: [] },`;
    
adminContent = adminContent.replace("{ key: 'shopByCategory', name: 'Shop by Category Carousel', fields: [{ name: 'heading', label: 'Header Title', type: 'text' }] },", addSections);

const addSections2 = `{ key: 'whyChoose', name: 'Why Choose Us', fields: [{ name: 'heading', label: 'Header Title', type: 'text' }, { name: 'subtitle', label: 'Header Subtitle', type: 'text' }, { name: 'image', label: 'Side Image', type: 'image' }] },
    { key: 'productReviews', name: 'Product Reviews Slider', fields: [] },`;
    
adminContent = adminContent.replace("{ key: 'whyChoose', name: 'Why Choose Us', fields: [{ name: 'heading', label: 'Header Title', type: 'text' }, { name: 'subtitle', label: 'Header Subtitle', type: 'text' }, { name: 'image', label: 'Side Image', type: 'image' }] },", addSections2);

const addSections3 = `{ key: 'blogs', name: 'Latest Blogs Feed', fields: [{ name: 'heading', label: 'Header Title', type: 'text' }, { name: 'subtitle', label: 'Header Subtitle', type: 'text' }] },
    { key: 'finalCTA', name: 'Final Call to Action', fields: [] },`;
    
adminContent = adminContent.replace("{ key: 'blogs', name: 'Latest Blogs Feed', fields: [{ name: 'heading', label: 'Header Title', type: 'text' }, { name: 'subtitle', label: 'Header Subtitle', type: 'text' }] },", addSections3);

fs.writeFileSync('src/pages/Admin/Homepage.jsx', adminContent);

// 3. Fix Home/index.jsx
let homeContent = fs.readFileSync('src/pages/Home/index.jsx', 'utf8');

const missingCases = `
          case 'shopByCategory': return <ScrollReveal key={blockKey}><ShopByCategory /></ScrollReveal>;
          case 'popularHings': return <div key={blockKey} className="overflow-hidden"><ScrollReveal><PopularHings /></ScrollReveal></div>;
          case 'bestSellers': return <div key={blockKey} className="overflow-hidden"><ScrollReveal><BestSellers /></ScrollReveal></div>;
          case 'brandStory': return <ScrollReveal key={blockKey}><BrandStory /></ScrollReveal>;
          case 'whyChoose': return <ScrollReveal key={blockKey}><WhyChoose /></ScrollReveal>;
          case 'productReviews': return <div key={blockKey} className="overflow-hidden"><ScrollReveal><ProductReviews /></ScrollReveal></div>;
          case 'hingBenefits': return <ScrollReveal key={blockKey}><HingBenefits /></ScrollReveal>;`;
          
homeContent = homeContent.replace(`          case 'shopByCategory': return <ScrollReveal key={blockKey}><ShopByCategory /></ScrollReveal>;
          case 'bestSellers': return <div key={blockKey} className="overflow-hidden"><ScrollReveal><BestSellers /></ScrollReveal></div>;
          case 'brandStory': return <ScrollReveal key={blockKey}><BrandStory /></ScrollReveal>;
          case 'whyChoose': return <ScrollReveal key={blockKey}><WhyChoose /></ScrollReveal>;
          case 'hingBenefits': return <ScrollReveal key={blockKey}><HingBenefits /></ScrollReveal>;`, missingCases);
          
const ctaCase = `          case 'blogs': return <ScrollReveal key={blockKey}><BlogSection /></ScrollReveal>;
          case 'finalCTA': return <ScrollReveal key={blockKey}><FinalCTA /></ScrollReveal>;`;
          
homeContent = homeContent.replace("          case 'blogs': return <ScrollReveal key={blockKey}><BlogSection /></ScrollReveal>;", ctaCase);

fs.writeFileSync('src/pages/Home/index.jsx', homeContent);
