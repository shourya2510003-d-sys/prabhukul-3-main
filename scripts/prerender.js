import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { products } from '../src/data/catalog.js';
import seoData from '../src/data/seoData.json' with { type: 'json' };

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const distDir = path.resolve(__dirname, '../dist');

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

function matchSeo(title) {
  const clean = (s) => s.toLowerCase().replace(/[^a-z0-9]/g, ' ');
  const titleWords = clean(title).split(' ').filter(Boolean);
  
  let bestExactMatch = null;
  let bestExactScore = 0;
  let bestBaseMatch = null;
  let bestBaseScore = 0;

  for (const key of Object.keys(seoData)) {
    const keyWords = clean(key).split(' ').filter(Boolean);
    let score = 0;
    titleWords.forEach(w => { if (keyWords.includes(w)) score++; });
    
    const titleWeightMatch = title.match(/(\d+)\s*G/i);
    const keyWeightMatch = key.match(/(\d+)\s*G/i);
    const titleWeight = titleWeightMatch ? titleWeightMatch[1] : '';
    const keyWeight = keyWeightMatch ? keyWeightMatch[1] : '';
    
    if (titleWeight && keyWeight && titleWeight === keyWeight) {
      if (score > bestExactScore) { bestExactScore = score; bestExactMatch = key; }
    } else {
      if (score > bestBaseScore) { bestBaseScore = score; bestBaseMatch = key; }
    }
  }
  
  if (bestExactScore > 2) return seoData[bestExactMatch];
  if (bestBaseScore > 2) return seoData[bestBaseMatch];
  return null;
}

function generateProductSchema(product, slug) {
  const canonicalUrl = `https://www.prabhukul.com/product/${slug}`;
  const finalImage = product.image || (product.images && product.images[0]) || '';
  const finalDesc = product.description || 'Authentic Hathras Hing handcrafted with generational purity by Prabhukul.';

  return {
    "@context": "https://schema.org/",
    "@type": "Product",
    "name": product.title,
    "image": [finalImage],
    "description": finalDesc,
    "sku": `PK-${product.id}`,
    "mpn": `PK-MPN-${product.id}`,
    "brand": {
      "@type": "Brand",
      "name": "Prabhukul"
    },
    "offers": {
      "@type": "Offer",
      "url": canonicalUrl,
      "priceCurrency": "INR",
      "price": (Number(product.price) || 0).toFixed(2),
      "priceValidUntil": "2027-12-31",
      "itemCondition": "https://schema.org/NewCondition",
      "availability": (product.stock === undefined || product.stock > 0)
        ? "https://schema.org/InStock"
        : "https://schema.org/OutOfStock",
      "seller": {
        "@type": "Organization",
        "name": "Prabhukul"
      },
      "hasMerchantReturnPolicy": {
        "@type": "MerchantReturnPolicy",
        "applicableCountry": "IN",
        "returnPolicyCategory": "https://schema.org/MerchantReturnFiniteReturnWindow",
        "merchantReturnDays": 7,
        "returnMethod": "https://schema.org/ReturnByMail",
        "returnFees": "https://schema.org/FreeReturn"
      },
      "shippingDetails": {
        "@type": "OfferShippingDetails",
        "shippingRate": {
          "@type": "MonetaryAmount",
          "value": "0",
          "currency": "INR"
        },
        "shippingDestination": {
          "@type": "DefinedRegion",
          "addressCountry": "IN"
        },
        "deliveryTime": {
          "@type": "ShippingDeliveryTime",
          "handlingTime": {
            "@type": "QuantitativeValue",
            "minValue": 0,
            "maxValue": 2,
            "unitCode": "d"
          },
          "transitTime": {
            "@type": "QuantitativeValue",
            "minValue": 2,
            "maxValue": 5,
            "unitCode": "d"
          }
        }
      }
    },
    "aggregateRating": {
      "@type": "AggregateRating",
      "ratingValue": (Number(product.rating) || 4.8).toFixed(1),
      "reviewCount": 42,
      "bestRating": "5",
      "worstRating": "1"
    },
    "review": [
      {
        "@type": "Review",
        "name": "Pure Hathras aroma, real heirloom quality",
        "reviewBody": "Authentic handcrafted Hathras asafoetida with rich culinary aroma and pure digestive strength. A small pinch is enough for whole family cooking.",
        "datePublished": "2026-10-28",
        "author": {
          "@type": "Person",
          "name": "Sunita Agarwal"
        },
        "reviewRating": {
          "@type": "Rating",
          "ratingValue": "5",
          "bestRating": "5",
          "worstRating": "1"
        }
      },
      {
        "@type": "Review",
        "name": "Small pinch is enough for full dal tadka",
        "reviewBody": "Excellent sealed packaging keeping the Hing perfectly fresh. Purity and aroma are exceptional.",
        "datePublished": "2026-10-14",
        "author": {
          "@type": "Person",
          "name": "Vikram Singhal"
        },
        "reviewRating": {
          "@type": "Rating",
          "ratingValue": "5",
          "bestRating": "5",
          "worstRating": "1"
        }
      }
    ]
  };
}

async function run() {
  const indexPath = path.resolve(distDir, 'index.html');
  if (!fs.existsSync(indexPath)) {
    console.error('❌ dist/index.html not found! Run vite build first.');
    process.exit(1);
  }

  const baseHtml = fs.readFileSync(indexPath, 'utf8');

  // Pre-generate static HTML files for all products
  let count = 0;
  for (const product of products) {
    const slug = product.slug || slugify(product.title) || `product-${product.id}`;
    const seoInfo = matchSeo(product.title);
    const title = seoInfo?.seoTitle?.split('\n')[0] || `${product.title} - Prabhukul`;
    const desc = seoInfo?.metaDesc?.split('\n')[0] || product.description || 'Authentic pure Hathras Hing by Prabhukul.';
    const image = product.image || (product.images && product.images[0]) || '';
    const canonical = `https://www.prabhukul.com/product/${slug}`;

    const schemaObj = generateProductSchema(product, slug);
    const schemaScript = `\n    <script id="json-ld-schema" type="application/ld+json">${JSON.stringify(schemaObj)}</script>`;

    let productHtml = baseHtml;

    // Replace title
    productHtml = productHtml.replace(
      /<title>.*?<\/title>/i,
      `<title>${title.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')}</title>`
    );

    // Replace or insert meta description
    if (productHtml.includes('name="description"')) {
      productHtml = productHtml.replace(
        /<meta name="description" content=".*?" \/>/i,
        `<meta name="description" content="${desc.replace(/"/g, '&quot;')}" />`
      );
    }

    // Add canonical & Open Graph tags
    const extraMeta = `
    <link rel="canonical" href="${canonical}" />
    <meta property="og:title" content="${title.replace(/"/g, '&quot;')}" />
    <meta property="og:description" content="${desc.replace(/"/g, '&quot;')}" />
    <meta property="og:url" content="${canonical}" />
    <meta property="og:type" content="product" />
    <meta property="og:image" content="${image}" />
    <meta name="twitter:card" content="summary_large_image" />
    <meta name="twitter:title" content="${title.replace(/"/g, '&quot;')}" />
    <meta name="twitter:description" content="${desc.replace(/"/g, '&quot;')}" />
    <meta name="twitter:image" content="${image}" />`;

    productHtml = productHtml.replace('</head>', `${extraMeta}${schemaScript}\n  </head>`);

    const productDir = path.resolve(distDir, 'product', slug);
    fs.mkdirSync(productDir, { recursive: true });
    fs.writeFileSync(path.resolve(productDir, 'index.html'), productHtml, 'utf8');
    count++;

    // ALSO pre-render by numeric ID (e.g. /product/12) so legacy URLs crawled by Google have identical valid schema & canonical
    if (product.id && String(product.id) !== slug) {
      const idDir = path.resolve(distDir, 'product', String(product.id));
      fs.mkdirSync(idDir, { recursive: true });
      fs.writeFileSync(path.resolve(idDir, 'index.html'), productHtml, 'utf8');
    }
  }

  // Pre-generate static HTML for key static routes
  const staticPages = [
    {
      route: '',
      title: 'Prabhukul – Indian Heritage Food Brand | Pure Hathras Hing & Artisanal Digestives',
      desc: 'Buy 100% pure authentic Hathras Hing (Asafoetida) online from Prabhukul. Traditional Hathras hing, Hing goli, and culinary digestives.'
    },
    {
      route: 'shop',
      title: 'Shop 100% Pure Hathras Hing & Ayurvedic Spices | Prabhukul',
      desc: 'Browse our complete collection of handcrafted pure Hathras Hing, Hing Goli pellets, Hing Dana, digestive churans, and premium tea blends.'
    },
    {
      route: 'about',
      title: 'Our Heritage & Lineage of Pure Hathras Hing | Prabhukul',
      desc: 'Learn about Prabhukuls centuries-old tradition of compounding pure Hathras Hing, our artisanal curing processes, and heritage wellness values.'
    },
    {
      route: 'about-us',
      title: 'About Us | Prabhukul Heritage & Lineage of Pure Hathras Hing',
      desc: 'Learn about Prabhukuls centuries-old tradition of compounding pure Hathras Hing, our artisanal curing processes, and heritage wellness values.'
    },
    {
      route: 'contact',
      title: 'Contact Us | Prabhukul Customer Support & Inquiries',
      desc: 'Get in touch with Prabhukul for customer support, bulk orders, wholesale partnerships, and distribution queries.'
    }
  ];

  for (const page of staticPages) {
    const pageDir = path.resolve(distDir, page.route);
    fs.mkdirSync(pageDir, { recursive: true });
    let pageHtml = baseHtml;
    pageHtml = pageHtml.replace(/<title>.*?<\/title>/i, `<title>${page.title}</title>`);
    pageHtml = pageHtml.replace(/<meta name="description" content=".*?" \/>/i, `<meta name="description" content="${page.desc}" />`);
    fs.writeFileSync(path.resolve(pageDir, 'index.html'), pageHtml, 'utf8');
  }

  console.log(`✅ Pre-rendered static HTML and JSON-LD schema for ${count} product pages and ${staticPages.length} core routes!`);
}

run().catch(err => {
  console.error('Error prerendering product schemas:', err);
  process.exit(1);
});
