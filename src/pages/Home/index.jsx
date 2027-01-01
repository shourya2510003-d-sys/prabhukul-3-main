import React, { useState, useEffect, Suspense, lazy } from 'react';
import { useLocation } from 'react-router-dom';
import SEO from '../../components/common/SEO';
import { getBlocks } from '../../services/db';
import Hero from '../../components/sections/Hero';
import TrustStatsStrip from '../../components/sections/TrustStatsStrip';
import PremiumProducts from '../../components/sections/PremiumProducts';
import NewArrivals from '../../components/sections/NewArrivals';
import { BudgetCombosSection, PremiumCombosSection } from '../../components/sections/ValueCombosSection';
import ShopWithRecipeSection from '../../components/sections/ShopWithRecipeSection';
import NewYearWinterBanner from '../../components/sections/NewYearWinterBanner';
import ShopBestsellersCarousel from '../../components/sections/ShopBestsellersCarousel';
import RawHingByCountrySection from '../../components/sections/RawHingByCountrySection';
import RawHingVarietiesSection from '../../components/sections/RawHingVarietiesSection';
import ZigZagTrustStrip from '../../components/sections/ZigZagTrustStrip';

// Lazy-load below-the-fold sections for fast initial page speed
const BrandStory = lazy(() => import('../../components/sections/BrandStory'));
const Testimonials = lazy(() => import('../../components/sections/Testimonials'));
const Certifications = lazy(() => import('../../components/sections/Certifications'));
const PartnerPortalHighlights = lazy(() => import('../../components/sections/PartnerPortalHighlights'));
const SocialFeed = lazy(() => import('../../components/sections/SocialFeed'));

export default function Home() {
  const [blocks, setBlocks] = useState(null);
  const location = useLocation();
  const isPreviewDraft = new URLSearchParams(location.search).get('preview') === 'draft';

  useEffect(() => {
    const loadContent = () => {
      setBlocks(getBlocks(isPreviewDraft));
    };

    loadContent();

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

      {/* 0. New Year 2027 & Winter Sale Banner (Immediate on open) */}
      <NewYearWinterBanner />

      {/* 1. Hero & Trust Stats */}
      <Hero />
      <TrustStatsStrip />

      {/* 2. Premium Products */}
      <PremiumProducts />

      {/* 3. Budget & Family Combos (White Background) */}
      <BudgetCombosSection />

      {/* 4. New Arrivals */}
      <NewArrivals />

      {/* 5. Premium Hathras Combos */}
      <PremiumCombosSection />

      {/* 6b. Shop With Recipe Section */}
      <ShopWithRecipeSection />

      {/* 5. Best Sellers */}
      <ShopBestsellersCarousel />

      {/* Explore Raw Hing by Country */}
      <RawHingByCountrySection />

      {/* 6. Zig-Zag Trust Design (Prabhukul Maroon & Gold) */}
      <ZigZagTrustStrip />

      {/* 7. Remaining Below-the-Fold Sections (Lazy Loaded for Speed) */}
      <Suspense fallback={null}>
        <BrandStory />

      {/* Our Raw Hing Varieties */}
      <RawHingVarietiesSection />
        <Testimonials />
        <Certifications />
        <PartnerPortalHighlights />
        <SocialFeed />
      </Suspense>
    </>
  );
}
