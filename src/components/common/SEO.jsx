import { useEffect } from 'react';
import { getAdminSettings } from '../../services/db';

/**
 * Enterprise SEO Component:
 * - Dynamic Title & Meta Description
 * - Open Graph (Facebook, WhatsApp, LinkedIn sharing cards)
 * - Twitter Card metadata
 * - Structured Data (JSON-LD Schema for Google Rich Snippets)
 */
export default function SEO({ 
  title, 
  description, 
  image, 
  url, 
  type = 'website',
  productData = null,
  schema = null 
}) {
  useEffect(() => {
    const settings = getAdminSettings();
    const siteName = settings.siteTitle || 'Prabhukul';
    const siteUrl = 'https://prabhukul.in';
    
    // Page Title
    const finalTitle = title ? `${title} | ${siteName}` : `${siteName} | Pure Hathras Hing, Digestives & Spices`;
    document.title = finalTitle;
    
    // Meta Helper
    const setMetaTag = (attrName, attrValue, content) => {
      if (!content) return;
      let el = document.querySelector(`meta[${attrName}="${attrValue}"]`);
      if (!el) {
        el = document.createElement('meta');
        el.setAttribute(attrName, attrValue);
        document.head.appendChild(el);
      }
      el.setAttribute('content', content);
    };

    // Standard Meta
    const finalDesc = description || 'Experience authentic Hathras Hing, traditional Ayurvedic digestives, and premium spices handcrafted by Prabhukul with generational purity.';
    setMetaTag('name', 'description', finalDesc);
    setMetaTag('name', 'keywords', 'Hathras Hing, Pure Hing, Hing Dana, Asafoetida Online, Digestive Churan, Prabhukul, Indian Spices, Best Hing in India');
    setMetaTag('name', 'robots', 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1');

    // OpenGraph (WhatsApp & Facebook Previews)
    const finalImage = image ? (image.startsWith('http') ? image : `${siteUrl}${image}`) : 'https://res.cloudinary.com/qdq7ult5/image/upload/v1793052397/prabhukul/product_images/8.png';
    const currentUrl = url || (typeof window !== 'undefined' ? window.location.href : siteUrl);
    
    setMetaTag('property', 'og:title', finalTitle);
    setMetaTag('property', 'og:description', finalDesc);
    setMetaTag('property', 'og:image', finalImage);
    setMetaTag('property', 'og:url', currentUrl);
    setMetaTag('property', 'og:type', type);
    setMetaTag('property', 'og:site_name', siteName);

    // Twitter Card
    setMetaTag('name', 'twitter:card', 'summary_large_image');
    setMetaTag('name', 'twitter:title', finalTitle);
    setMetaTag('name', 'twitter:description', finalDesc);
    setMetaTag('name', 'twitter:image', finalImage);

    // JSON-LD Structured Data Schema for Google Rich Snippets
    let scriptTag = document.getElementById('json-ld-schema');
    if (!scriptTag) {
      scriptTag = document.createElement('script');
      scriptTag.id = 'json-ld-schema';
      scriptTag.type = 'application/ld+json';
      document.head.appendChild(scriptTag);
    }

    let jsonLdContent = null;

    if (schema) {
      jsonLdContent = schema;
    } else if (productData) {
      // Automatic Google Product Schema with Rating, InStock, Currency
      jsonLdContent = {
        "@context": "https://schema.org/",
        "@type": "Product",
        "name": productData.title,
        "image": [finalImage],
        "description": finalDesc,
        "sku": `PK-${productData.id}`,
        "brand": {
          "@type": "Brand",
          "name": "Prabhukul"
        },
        "offers": {
          "@type": "Offer",
          "url": currentUrl,
          "priceCurrency": "INR",
          "price": Number(productData.price) || 0,
          "priceValidUntil": "2027-12-31",
          "itemCondition": "https://schema.org/NewCondition",
          "availability": (productData.stock === undefined || productData.stock > 0) 
            ? "https://schema.org/InStock" 
            : "https://schema.org/OutOfStock",
          "seller": {
            "@type": "Organization",
            "name": "Prabhukul"
          }
        },
        "aggregateRating": {
          "@type": "AggregateRating",
          "ratingValue": productData.rating || 4.8,
          "reviewCount": 42
        }
      };
    } else {
      // Default Organization / WebSite Schema
      jsonLdContent = {
        "@context": "https://schema.org",
        "@type": "Organization",
        "name": "Prabhukul",
        "url": siteUrl,
        "logo": `${siteUrl}/assets/images/logo.png`,
        "description": "Authentic Hathras Hing, traditional Ayurvedic digestives, and premium spices.",
        "sameAs": [
          "https://instagram.com/prabhukul",
          "https://facebook.com/prabhukul"
        ]
      };
    }

    if (jsonLdContent) {
      scriptTag.text = JSON.stringify(jsonLdContent);
    }
  }, [title, description, image, url, type, productData, schema]);

  return null;
}
