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
import { useSearchParams } from 'react-router-dom';
import { getBlocks, getAdminSettings, getHomeData } from '../../services/db';

export default function Home() {
  const [searchParams] = useSearchParams();
  const isPreviewDraft = searchParams.get('preview') === 'draft';
  const [blocks, setBlocks] = useState(null);
  const [settings, setSettings] = useState(null);

  useEffect(() => {
    const loadContent = () => {
      setBlocks(getBlocks(isPreviewDraft));
      setSettings(getAdminSettings());
    };

    loadContent();

    // Listen to real-time draft updates from the Admin editor
    const handleDraftEvent = (e) => {
      if (isPreviewDraft) {
        if (e.detail?.blocks) {
          setBlocks(e.detail.blocks);
        } else {
          loadContent();
        }
      }
    };

    const handleDataEvent = () => {
      if (!isPreviewDraft) {
        loadContent();
      }
    };

    window.addEventListener('pk_draft_updated', handleDraftEvent);
    window.addEventListener('pk_data_updated', handleDataEvent);
    return () => {
      window.removeEventListener('pk_draft_updated', handleDraftEvent);
      window.removeEventListener('pk_data_updated', handleDataEvent);
    };
  }, [isPreviewDraft]);

  if (!blocks) return null;

  return (
    <>
      <SEO
        title={settings?.siteTitle || "Pure Taste, Timeless Tradition"}
        description="Experience premium and authentic asafoetida and spices from Prabhukul — rooted in Hathras, trusted across India."
      />

      {isPreviewDraft && (
        <div className="sticky top-0 z-50 bg-[#8D1B1C] text-white py-2 px-4 text-xs font-bold flex items-center justify-between shadow-md">
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-amber-400 animate-pulse"></span>
            <span>HOMEPAGE DRAFT LIVE PREVIEW (Unpublished Changes)</span>
          </div>
          <span className="text-[10px] uppercase tracking-wider text-amber-200 bg-black/25 px-2 py-0.5 rounded">
            Only visible in Admin Preview
          </span>
        </div>
      )}
      
      {blocks.layoutOrder?.map((blockKey) => {
        const block = blocks[blockKey];
        if (!block || !block.enabled) return null;

        switch (blockKey) {
          case 'hero': return <Hero key={blockKey} />;
          case 'trustStatsStrip': return <ScrollReveal key={blockKey} delay={0.2}><TrustStatsStrip /></ScrollReveal>;

          case 'shopByCategory': return <ScrollReveal key={blockKey}><ShopByCategory /></ScrollReveal>;
          case 'popularHings': return <div key={blockKey} className="overflow-hidden"><ScrollReveal><PopularHings /></ScrollReveal></div>;
          case 'bestSellers': return <div key={blockKey} className="overflow-hidden"><ScrollReveal><BestSellers /></ScrollReveal></div>;
          case 'brandStory': return <ScrollReveal key={blockKey}><BrandStory /></ScrollReveal>;
          case 'whyChoose': return <ScrollReveal key={blockKey}><WhyChoose /></ScrollReveal>;
          case 'productReviews': return <div key={blockKey} className="overflow-hidden"><ScrollReveal><ProductReviews /></ScrollReveal></div>;
          case 'hingBenefits': return <ScrollReveal key={blockKey}><HingBenefits /></ScrollReveal>;
          case 'ingredientsQuality': return <ScrollReveal key={blockKey}><IngredientsQuality /></ScrollReveal>;
          case 'manufacturingProcess': return <ScrollReveal key={blockKey}><ManufacturingProcess /></ScrollReveal>;
          case 'testimonials': return <ScrollReveal key={blockKey}><Testimonials /></ScrollReveal>;
          case 'certifications': return <ScrollReveal key={blockKey}><Certifications /></ScrollReveal>;
          case 'faqs': return <ScrollReveal key={blockKey}><FAQPreview /></ScrollReveal>;
          case 'blogs': return <ScrollReveal key={blockKey}><BlogSection /></ScrollReveal>;
          case 'finalCTA': return <ScrollReveal key={blockKey}><FinalCTA /></ScrollReveal>;
          case 'contactPreview': return <ScrollReveal key={blockKey}><ContactPreview /></ScrollReveal>;
          case 'socialFeed': return <ScrollReveal key={blockKey}><SocialFeed /></ScrollReveal>;
          case 'newsletter': return <ScrollReveal key={blockKey}><Newsletter /></ScrollReveal>;
          default: return null;
        }
      })}

    </>
  );
}
