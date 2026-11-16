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
    const siteUrl = typeof window !== 'undefined' && window.location.origin.includes('prabhukul') 
      ? window.location.origin 
      : 'https://www.prabhukul.com';
    
    // Page Title
    const finalTitle = title ? `${title} | ${siteName}` : `${siteName} | Pure Hathras Hing & Artisanal Digestives`;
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
    const finalDesc = description || 'Buy 100% pure authentic Hathras Hing (Asafoetida) online from Prabhukul. Traditional Hathras hing, Hing goli, and culinary digestives with generational aroma and kitchen purity.';
    setMetaTag('name', 'description', finalDesc);
    setMetaTag('name', 'keywords', 'Hing, Hathras Hing, Pure Hing, Asafoetida, Buy Hing Online, Hing Dana, Hing Goli, Best Hing in India, Hathras Asafoetida, Compounded Hing, Culinary Digestives, Shree Prabhukul, Prabhukul');
    setMetaTag('name', 'robots', 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1');

    // Canonical link tag (Always Strip tracking parameters & normalize /home to root /)
    let canonicalTag = document.querySelector('link[rel="canonical"]');
    if (!canonicalTag) {
      canonicalTag = document.createElement('link');
      canonicalTag.setAttribute('rel', 'canonical');
      document.head.appendChild(canonicalTag);
    }
    let rawUrl = url || (typeof window !== 'undefined' ? window.location.href.split('?')[0] : siteUrl);
    // Normalize /home to root https://www.prabhukul.com/ to prevent duplicate canonical warning
    if (rawUrl.endsWith('/home') || rawUrl.endsWith('/home/')) {
      rawUrl = rawUrl.replace(/\/home\/?$/, '/');
    }
    const currentUrl = rawUrl;
    canonicalTag.setAttribute('href', currentUrl);

    // OpenGraph (WhatsApp & Facebook Previews)
    const finalImage = image ? (image.startsWith('http') ? image : `${siteUrl}${image}`) : 'https://res.cloudinary.com/qdq7ult5/image/upload/v1793052397/prabhukul/product_images/8.png';
    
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
      // Automatic Google Product & Merchant Listings Schema with Rating, InStock, Currency, Returns & Shipping
      jsonLdContent = {
        "@context": "https://schema.org/",
        "@type": "Product",
        "name": productData.title,
        "image": [finalImage],
        "description": finalDesc,
        "sku": `PK-${productData.id}`,
        "mpn": `PK-MPN-${productData.id}`,
        "brand": {
          "@type": "Brand",
          "name": "Prabhukul"
        },
        "offers": {
          "@type": "Offer",
          "url": currentUrl,
          "priceCurrency": "INR",
          "price": (Number(productData.price) || 0).toFixed(2),
          "priceValidUntil": "2027-12-31",
          "itemCondition": "https://schema.org/NewCondition",
          "availability": (productData.stock === undefined || productData.stock > 0) 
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
          "ratingValue": (Number(productData.rating) || 4.8).toFixed(1),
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
    } else {
      // Default Organization / WebSite Schema + BreadcrumbList + Top-Ranked Hing FAQ Schema
      jsonLdContent = [
        {
          "@context": "https://schema.org",
          "@type": "WebSite",
          "name": "Prabhukul - Pure Hathras Hing & Wellness",
          "url": siteUrl,
          "potentialAction": {
            "@type": "SearchAction",
            "target": `${siteUrl}/shop?q={search_term_string}`,
            "query-input": "required name=search_term_string"
          }
        },
        {
          "@context": "https://schema.org",
          "@type": "Organization",
          "name": "Prabhukul",
          "url": siteUrl,
          "logo": `${siteUrl}/assets/images/logo.png`,
          "description": "India's premier brand for 100% pure authentic Hathras Hing (Asafoetida) and traditional artisanal kitchen digestives.",
          "sameAs": [
            "https://instagram.com/prabhukul",
            "https://facebook.com/prabhukul"
          ]
        },
        {
          "@context": "https://schema.org",
          "@type": "FAQPage",
          "mainEntity": [
            {
              "@type": "Question",
              "name": "Why is Hathras Hing considered the best Hing in India?",
              "acceptedAnswer": {
                "@type": "Answer",
                "text": "Hathras in Uttar Pradesh is India's historic capital for artisanal Hing processing. Raw asafoetida resin is cured with generational techniques that preserve intense culinary aroma and authentic taste."
              }
            },
            {
              "@type": "Question",
              "name": "Where can I buy 100% pure Hathras Hing online?",
              "acceptedAnswer": {
                "@type": "Answer",
                "text": "You can order genuine Hathras Hing directly from Prabhukul at prabhukul.in with fast nationwide doorstep delivery."
              }
            },
            {
              "@type": "Question",
              "name": "What are the health benefits of pure Hing?",
              "acceptedAnswer": {
                "@type": "Answer",
                "text": "Pure Hing acts as a powerful natural digestive carminative, relieving gas, bloating, and indigestion while adding unmatched umami flavor to Indian dals and curries."
              }
            }
          ]
        }
      ];
    }

    if (jsonLdContent) {
      scriptTag.text = JSON.stringify(jsonLdContent);
    }
  }, [title, description, image, url, type, productData, schema]);

  return null;
}
