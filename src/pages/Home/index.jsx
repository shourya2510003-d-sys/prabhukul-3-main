import React, { useState, useEffect } from 'react';
import SEO from '../../components/common/SEO';
import ScrollReveal from '../../components/common/ScrollReveal';
import Hero from '../../components/sections/Hero';
import TrustStatsStrip from '../../components/sections/TrustStatsStrip';
import ExploreTopPicks from '../../components/sections/ExploreTopPicks';
import ShopBestsellersCarousel from '../../components/sections/ShopBestsellersCarousel';
import ShopByCategory from '../../components/sections/ShopByCategory';
import PopularHings from '../../components/sections/PopularHings';
import BestSellers from '../../components/sections/BestSellers';
import BrandStory from '../../components/sections/BrandStory';
import WhyChoose from '../../components/sections/WhyChoose';
import PartnerPortalHighlights from '../../components/sections/PartnerPortalHighlights';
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
import ValueCombosSection from '../../components/sections/ValueCombosSection';
import { useSearchParams } from 'react-router-dom';
import { getBlocks, getAdminSettings, getHomeData } from '../../services/db';

export default function Home() {
  const [searchParams] = useSearchParams();
  const isPreviewDraft = searchParams.get('preview') === 'draft';
  const [blocks, setBlocks] = useState(() => getBlocks(isPreviewDraft));
  const [settings, setSettings] = useState(() => getAdminSettings());

  // Proactive sync is handled during browser idle time in db.js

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
        title="Pure Hathras Hing | Buy 100% Pure Hing Online"
        description="Buy authentic 100% pure Hathras Hing (Asafoetida), Hing Goli and artisanal kitchen digestives online from Prabhukul. Generational purity and unmatched aroma."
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
          case 'trustStatsStrip': return <ScrollReveal key={blockKey} variant="scale-up" delay={0.1}><TrustStatsStrip /></ScrollReveal>;
          case 'exploreTopPicks': return (
            <React.Fragment key={blockKey}>
              <div className="overflow-hidden"><ScrollReveal variant="fade-up"><ExploreTopPicks /></ScrollReveal></div>
              {!(blocks._order || []).includes('valueCombos') && (
                <div className="overflow-hidden"><ScrollReveal variant="fade-up"><ValueCombosSection /></ScrollReveal></div>
              )}
            </React.Fragment>
          );
          case 'valueCombos': return <div key={blockKey} className="overflow-hidden"><ScrollReveal variant="fade-up"><ValueCombosSection /></ScrollReveal></div>;
          case 'shopBestsellersCarousel': return <div key={blockKey} className="overflow-hidden"><ScrollReveal variant="fade-up"><ShopBestsellersCarousel /></ScrollReveal></div>;

          case 'shopByCategory': return <ScrollReveal key={blockKey} variant="fade-up"><ShopByCategory /></ScrollReveal>;
          case 'popularHings': return <div key={blockKey} className="overflow-hidden"><ScrollReveal variant="fade-up"><PopularHings /></ScrollReveal></div>;
          case 'bestSellers': return <div key={blockKey} className="overflow-hidden"><ScrollReveal variant="fade-up"><BestSellers /></ScrollReveal></div>;
          case 'brandStory': return <ScrollReveal key={blockKey} variant="slide-right"><BrandStory /></ScrollReveal>;
          case 'whyChoose': 
            return (
              <React.Fragment key={blockKey}>
                <ScrollReveal variant="fade-up"><WhyChoose /></ScrollReveal>
                <ScrollReveal variant="fade-up"><PartnerPortalHighlights /></ScrollReveal>
              </React.Fragment>
            );
          case 'productReviews': return <div key={blockKey} className="overflow-hidden"><ScrollReveal variant="fade-up"><ProductReviews /></ScrollReveal></div>;
          case 'hingBenefits': return <ScrollReveal key={blockKey} variant="slide-left"><HingBenefits /></ScrollReveal>;
          case 'ingredientsQuality': return <ScrollReveal key={blockKey} variant="fade-up"><IngredientsQuality /></ScrollReveal>;
          case 'manufacturingProcess': return <ScrollReveal key={blockKey} variant="fade-up"><ManufacturingProcess /></ScrollReveal>;
          case 'testimonials': return <ScrollReveal key={blockKey} variant="scale-up"><Testimonials /></ScrollReveal>;
          case 'certifications': return <ScrollReveal key={blockKey} variant="fade-up"><Certifications /></ScrollReveal>;
          case 'faqs': return <ScrollReveal key={blockKey} variant="fade-up"><FAQPreview /></ScrollReveal>;
          case 'blogs': return <ScrollReveal key={blockKey} variant="fade-up"><BlogSection /></ScrollReveal>;
          case 'finalCTA': return <ScrollReveal key={blockKey} variant="scale-up"><FinalCTA /></ScrollReveal>;
          case 'contactPreview': return <ScrollReveal key={blockKey} variant="fade-up"><ContactPreview /></ScrollReveal>;
          case 'socialFeed': return <ScrollReveal key={blockKey} variant="fade-up"><SocialFeed /></ScrollReveal>;
          case 'newsletter': return null;
          default: return null;
        }
      })}

    </>
  );
}
