import React, { useState, useEffect } from 'react';
import SEO from '../../components/common/SEO';
import ScrollReveal from '../../components/common/ScrollReveal';
import Hero from '../../components/sections/Hero';
import TrustStatsStrip from '../../components/sections/TrustStatsStrip';
import ShopByCategory from '../../components/sections/ShopByCategory';
import PopularHings from '../../components/sections/PopularHings';
import BestSellers from '../../components/sections/BestSellers';
import BrandStory from '../../components/sections/BrandStory';
import WhyChoose from '../../components/sections/WhyChoose';
import ProductReviews from '../../components/sections/ProductReviews';
import HingBenefits from '../../components/sections/HingBenefits';
import IngredientsQuality from '../../components/sections/IngredientsQuality';
import ManufacturingProcess from '../../components/sections/ManufacturingProcess';
import Testimonials from '../../components/sections/Testimonials';
import Certifications from '../../components/sections/Certifications';
import FAQPreview from '../../components/sections/FAQPreview';
import BlogSection from '../../components/sections/BlogSection';
import FinalCTA from '../../components/sections/FinalCTA';
import ContactPreview from '../../components/sections/ContactPreview';
import Newsletter from '../../components/sections/Newsletter';
import SocialFeed from '../../components/sections/SocialFeed';
import { getBlocks, getAdminSettings } from '../../services/db';

export default function Home() {
  const [blocks, setBlocks] = useState(null);
  const [settings, setSettings] = useState(null);

  useEffect(() => {
    setBlocks(getBlocks());
    setSettings(getAdminSettings());
  }, []);

  if (!blocks) return null;

  return (
    <>
      <SEO
        title={settings?.siteTitle || "Pure Taste, Timeless Tradition"}
        description="Experience premium and authentic asafoetida and spices from Prabhukul — rooted in Hathras, trusted across India."
      />

      {/* 1. Hero — APPROVED, DO NOT MODIFY */}
      {blocks.hero?.enabled && <Hero />}

      {/* 2. Trust Statistics Strip */}
      {blocks.trustStatsStrip?.enabled && (
        <ScrollReveal delay={0.2}><TrustStatsStrip /></ScrollReveal>
      )}

      {/* 3. Shop by Category */}
      {blocks.shopByCategory?.enabled && (
        <ScrollReveal><ShopByCategory /></ScrollReveal>
      )}

      {/* Popular Hings */}
      <div className="overflow-hidden">
        <ScrollReveal><PopularHings /></ScrollReveal>
      </div>

      {/* 4. Best Sellers */}
      {blocks.bestSellers?.enabled && (
        <div className="overflow-hidden">
          <ScrollReveal><BestSellers /></ScrollReveal>
        </div>
      )}

      {/* 6. Brand Story */}
      {blocks.brandStory?.enabled && (
        <ScrollReveal><BrandStory /></ScrollReveal>
      )}

      {/* 7. Why Choose Prabhukul */}
      {blocks.whyChoose?.enabled && (
        <ScrollReveal><WhyChoose /></ScrollReveal>
      )}

      {/* Product Reviews */}
      <div className="overflow-hidden">
        <ScrollReveal><ProductReviews /></ScrollReveal>
      </div>

      {/* 8. Benefits of Hing */}
      {blocks.hingBenefits?.enabled && (
        <ScrollReveal><HingBenefits /></ScrollReveal>
      )}

      {/* 9. Ingredients & Quality */}
      {blocks.ingredientsQuality?.enabled && (
        <ScrollReveal><IngredientsQuality /></ScrollReveal>
      )}

      {/* 10. Manufacturing Process */}
      {blocks.manufacturingProcess?.enabled && (
        <ScrollReveal><ManufacturingProcess /></ScrollReveal>
      )}

      {/* 12. Customer Testimonials */}
      {blocks.testimonials?.enabled && (
        <ScrollReveal><Testimonials /></ScrollReveal>
      )}

      {/* 13. Certifications & Trust */}
      {blocks.certifications?.enabled && (
        <ScrollReveal><Certifications /></ScrollReveal>
      )}

      {/* 14. FAQ Preview */}
      {blocks.faqs?.enabled && (
        <ScrollReveal><FAQPreview /></ScrollReveal>
      )}

      {/* 15. Blog / Knowledge */}
      {blocks.blogs?.enabled && (
        <ScrollReveal><BlogSection /></ScrollReveal>
      )}

      {/* 16. Final CTA */}
      <ScrollReveal><FinalCTA /></ScrollReveal>

      {/* 17. Contact Preview */}
      {blocks.contactPreview?.enabled && (
        <ScrollReveal><ContactPreview /></ScrollReveal>
      )}

      {/* 18. Newsletter */}
      {/* Social Feed */}
      <ScrollReveal><SocialFeed /></ScrollReveal>

      {blocks.newsletter?.enabled && (
        <ScrollReveal><Newsletter /></ScrollReveal>
      )}
    </>
  );
}
