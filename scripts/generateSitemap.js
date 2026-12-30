import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { products } from '../src/data/catalog.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const BASE_URL = 'https://www.prabhukul.com';
const TODAY = new Date().toISOString().split('T')[0];

function slugify(text) {
  if (!text) return '';
  return text
    .toString()
    .toLowerCase()
    .trim()
    .replace(/\s+/g, '-')
    .replace(/&/g, '-and-')
    .replace(/[^\w\-]+/g, '')
    .replace(/\-\-+/g, '-')
    .replace(/^-+/, '')
    .replace(/-+$/, '');
}

// Core pages (Clean canonical URLs only; category filters belong to /shop)
const staticRoutes = [
  { url: '/', priority: '1.0', changefreq: 'daily' },
  { url: '/shop', priority: '0.95', changefreq: 'daily' },
  { url: '/best-sellers', priority: '0.85', changefreq: 'weekly' },
  { url: '/about-us', priority: '0.8', changefreq: 'monthly' },
  { url: '/ingredients-quality', priority: '0.8', changefreq: 'monthly' },
  { url: '/why-choose-us', priority: '0.8', changefreq: 'monthly' },
  { url: '/connect', priority: '0.8', changefreq: 'weekly' },
  { url: '/blog', priority: '0.7', changefreq: 'weekly' },
  { url: '/what-is-hing-asafoetida/', priority: '0.85', changefreq: 'weekly' },
  { url: '/types-of-hing-available-in-india/', priority: '0.85', changefreq: 'weekly' },
  { url: '/how-is-hing-manufactured/', priority: '0.85', changefreq: 'weekly' },
  { url: '/pure-hing-vs-adulterated-hing/', priority: '0.85', changefreq: 'weekly' },
  { url: '/why-is-hing-used-in-indian-cooking/', priority: '0.85', changefreq: 'weekly' },
  { url: '/recipes', priority: '0.7', changefreq: 'weekly' },
  { url: '/faq', priority: '0.6', changefreq: 'monthly' },
  { url: '/contact', priority: '0.6', changefreq: 'monthly' },
  { url: '/bulk-enquiry', priority: '0.7', changefreq: 'monthly' }
];

// Product pages (SEO Slug URLs)
const productRoutes = products.map((p) => {
  const slug = p.slug || slugify(p.title) || p.id;
  return {
    url: `/product/${slug}`,
    priority: '0.95',
    changefreq: 'weekly',
    images: [p.image || (p.images && p.images[0])].filter(Boolean),
    title: p.title
  };
});

// Build XML
let xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
        xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
`;

for (const route of staticRoutes) {
  xml += `  <url>
    <loc>${BASE_URL}${route.url}</loc>
    <lastmod>${TODAY}</lastmod>
    <changefreq>${route.changefreq}</changefreq>
    <priority>${route.priority}</priority>
  </url>\n`;
}

for (const p of productRoutes) {
  xml += `  <url>
    <loc>${BASE_URL}${p.url}</loc>
    <lastmod>${TODAY}</lastmod>
    <changefreq>${p.changefreq}</changefreq>
    <priority>${p.priority}</priority>`;
  if (p.images.length > 0) {
    for (const img of p.images) {
      const fullImg = img.startsWith('http') ? img : `${BASE_URL}${img}`;
      xml += `\n    <image:image>
      <image:loc>${fullImg}</image:loc>
      <image:title>${p.title.replace(/[&<>"']/g, '')}</image:title>
    </image:image>`;
    }
  }
  xml += `\n  </url>\n`;
}

xml += `</urlset>`;

// Write to public/sitemap.xml
const targetPath = path.resolve(__dirname, '../public/sitemap.xml');
fs.writeFileSync(targetPath, xml, 'utf8');
console.log(`✅ sitemap.xml generated with ${staticRoutes.length + productRoutes.length} URLs at ${targetPath}`);
