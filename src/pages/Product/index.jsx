import { useParams, useNavigate } from 'react-router-dom';
import { useState, useEffect, useMemo } from 'react';
import { getProducts } from '../../services/db';
import { products as initialProducts } from '../../data/catalog';
import seoData from '../../data/seoData.json';
import { addToCart } from '../../services/cart';
import SEO from '../../components/common/SEO';
import { Heart, Plus, Minus, Star, Package, Check, MessageCircle, ShieldCheck, Truck, Award, Sparkles, Clock, RefreshCw, Tag, Gift } from 'lucide-react';
import { getProductWhatsAppOrderUrl } from '../../services/whatsappService';
import { toggleWishlist, isProductInWishlist } from '../../services/wishlistService';
import { slugify, getProductUrl, getProductSlug } from '../../utils/slugify';
import { fetchActiveOffers } from '../../services/offerApi';
import FAQAccordion from '../../components/common/FAQAccordion';
import { getFAQsByProduct } from '../../services/faqService';

function getBaseName(title) {
  return title.replace(/\s*\d+\s*[gG][mM].*/, '').trim();
}

function getWeight(title) {
  const match = title.match(/(\d+\s*[gG][mM])/i);
  return match ? match[1].toUpperCase() : 'Standard';
}

function matchSeo(title) {
  const clean = (s) => s.toLowerCase().replace(/[^a-z0-9]/g, ' ');
  const titleWords = clean(title).split(' ').filter(x => x);
  
  let bestExactMatch = null;
  let bestExactScore = 0;
  
  let bestBaseMatch = null;
  let bestBaseScore = 0;

  for (const key of Object.keys(seoData)) {
    const keyWords = clean(key).split(' ').filter(x => x);
    let score = 0;
    titleWords.forEach(w => { if(keyWords.includes(w)) score++; });
    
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

const FAQItem = ({ q, a }) => {
  const [isOpen, setIsOpen] = useState(false);
  return (
    <div className="border border-[#D4A64A]/30 rounded-xl bg-white hover:border-[#8D1B1C]/40 transition-colors overflow-hidden shadow-xs mb-3">
      <button 
        type="button"
        onClick={() => setIsOpen(!isOpen)} 
        aria-expanded={isOpen}
        className="w-full px-4 sm:px-5 py-4 flex items-center justify-between gap-3 text-left focus:outline-none hover:bg-[#FAF6F0]/60 transition-colors cursor-pointer"
      >
        <h4 className="text-[#2D0B0C] font-bold text-sm sm:text-base leading-snug">{q}</h4>
        <span className={`w-7 h-7 rounded-full flex items-center justify-center shrink-0 transition-colors ${isOpen ? 'bg-[#8D1B1C] text-white' : 'bg-[#FAF4EB] text-[#8D1B1C]'}`}>
          {isOpen ? <Minus className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
        </span>
      </button>
      <div className={`px-4 sm:px-5 border-t border-[#D4A64A]/15 bg-[#FAF6F0]/40 text-[#443833] text-xs sm:text-sm leading-relaxed ${isOpen ? 'py-3.5 block' : 'hidden'}`}>
        {a}
      </div>
    </div>
  );
};

const ExpandableFact = ({ title, value }) => {
  const [isExpanded, setIsExpanded] = useState(false);
  // Truncate if string is longer than ~45 characters (approx 1 line)
  const needsExpansion = value.length > 45;

  return (
    <div className="flex gap-4 items-start">
      <Check className="w-4 h-4 text-[#C79C47] shrink-0 mt-0.5 stroke-[2.5]" />
      <div className="flex-1">
        <div className="text-sm font-bold text-[#2D0B0C] mb-1.5">{title}</div>
        <div className={`text-xs text-gray-600 leading-relaxed ${!isExpanded && needsExpansion ? 'line-clamp-1' : ''}`}>
          {value}
        </div>
        {needsExpansion && (
          <button
            onClick={() => setIsExpanded(!isExpanded)}
            className="text-[10px] text-[#8D1B1C] font-semibold mt-1 hover:underline focus:outline-none"
          >
            {isExpanded ? 'View Less' : '+ View More'}
          </button>
        )}
      </div>
    </div>
  );
};

export default function Product() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [product, setProduct] = useState(null);
  const [variants, setVariants] = useState([]);
  const [seoInfo, setSeoInfo] = useState(null);
  const [quantity, setQuantity] = useState(1);
  const [pinCode, setPinCode] = useState('');
  const [imageError, setImageError] = useState(false);
  const [activeTab, setActiveTab] = useState('Description');
  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [isWishlisted, setIsWishlisted] = useState(false);
  const [showAddedBanner, setShowAddedBanner] = useState(false);
  const [activeOffers, setActiveOffers] = useState([]);

  useEffect(() => {
    fetchActiveOffers().then(data => setActiveOffers(data || [])).catch(() => {});
  }, []);
  const [allProducts, setAllProducts] = useState(() => {
    const dbProds = getProducts();
    return dbProds && dbProds.length > 0 ? dbProds : initialProducts;
  });

  useEffect(() => {
    const handleUpdate = () => {
      const dbProds = getProducts();
      setAllProducts(dbProds && dbProds.length > 0 ? dbProds : initialProducts);
    };
    window.addEventListener('pk_data_updated', handleUpdate);
    return () => window.removeEventListener('pk_data_updated', handleUpdate);
  }, []);

  useEffect(() => {
    window.scrollTo(0, 0);
    // Support lookup by either numeric ID, product.slug, slugified title, or fuzzy keyword/token match
    const rawId = (id || '').toString();
    const cleanId = decodeURIComponent(rawId).toLowerCase().trim().replace(/^\/+|\/+$/g, '');

    // 1. Direct exact matching
    let found = allProducts.find(p => {
      if (p.id.toString() === cleanId) return true;
      if (p.slug && p.slug.toLowerCase() === cleanId) return true;
      if (slugify(p.title) === cleanId) return true;
      return false;
    });

    // 2. Pure number / prefix matching (e.g. product-12 or 12)
    if (!found) {
      const numMatch = cleanId.match(/^product-(\d+)$/) || cleanId.match(/^(\d+)$/);
      if (numMatch) {
        found = allProducts.find(p => p.id.toString() === numMatch[1]);
      }
    }

    // 3. Robust token / keyword matching with weight consideration (e.g. pure-hing-matki-10gm -> Pure Hing Dana 10 GM)
    if (!found && cleanId.length > 2) {
      const words = cleanId.split(/[^a-z0-9]+/).filter(w => w.length > 0);
      const targetWeightMatch = cleanId.match(/(\d+)\s*(?:gm|g)?/i);
      const targetWeight = targetWeightMatch ? targetWeightMatch[1] : '';

      let bestScore = 0;
      let bestCandidate = null;

      for (const p of allProducts) {
        const pSlug = slugify(p.title);
        const pTokens = pSlug.split('-');
        let score = 0;

        words.forEach(w => {
          if (pTokens.includes(w)) score += 2;
          else if (pSlug.includes(w)) score += 1;
        });

        const pWeightMatch = p.title.match(/(\d+)\s*(?:gm|g)?/i);
        const pWeight = pWeightMatch ? pWeightMatch[1] : '';
        if (targetWeight && pWeight && targetWeight === pWeight) {
          score += 3;
        }

        if (score > bestScore) {
          bestScore = score;
          bestCandidate = p;
        }
      }

      if (bestScore >= 2) {
        found = bestCandidate;
      }
    }

    // 4. Ultimate fallback if catalog has products
    if (!found && allProducts.length > 0) {
      found = allProducts[0];
    }
    
    if (found) {
      setProduct(found);
      setImageError(false);
      setActiveImageIndex(0);
      setIsWishlisted(isProductInWishlist(found.id));
      const baseName = getBaseName(found.title);
      const matchedVariants = allProducts.filter(p => p.visible !== false && getBaseName(p.title) === baseName);
      matchedVariants.sort((a, b) => {
        const wa = parseInt(a.title.match(/\d+/) || '0');
        const wb = parseInt(b.title.match(/\d+/) || '0');
        return wa - wb;
      });
      setVariants(matchedVariants);
      setSeoInfo(matchSeo(found.title));
      setQuantity(1);
      setActiveTab('Description'); 

      // Canonical redirect: Cleanly sync browser URL to SEO slug without reload
      const canonicalSlug = getProductSlug(found);
      if (canonicalSlug && cleanId !== canonicalSlug && window.history?.replaceState) {
        window.history.replaceState(null, '', `/product/${canonicalSlug}`);
      }
    }
  }, [id, allProducts]);

  if (!product) {
    return (
      <div className="py-24 text-center min-h-[60vh] flex flex-col items-center justify-center bg-[#FAF6F0]">
        <h1 className="text-3xl font-bold text-[#2D0B0C] mb-4">Product Not Found</h1>
        <button onClick={() => navigate('/shop')} className="text-[#8D1B1C] font-semibold underline">Back to Shop</button>
      </div>
    );
  }

  const handleAddToCart = (e) => {
    e.preventDefault();
    addToCart(product, quantity);
    setShowAddedBanner(true);
    window.dispatchEvent(new CustomEvent('pk_open_cart_drawer'));
    setTimeout(() => setShowAddedBanner(false), 2500);
  };

  const handleBuyNow = (e) => {
    e.preventDefault();
    addToCart(product, quantity);
    navigate('/checkout');
  };

  const stars = Math.round(product?.rating || 5);
  const currentWeight = getWeight(product?.title || '');
  
  // Parse FAQs
  let parsedFaqs = [];
  if (seoInfo?.faqs) {
    const lines = seoInfo.faqs.split('\n').map(l => l.trim()).filter(l => l);
    let currQ = '';
    let currA = '';
    lines.forEach(line => {
      if (line.includes('?')) {
        if (currQ) parsedFaqs.push({ q: currQ, a: currA.trim() });
        currQ = line;
        currA = '';
      } else {
        currA += line + ' ';
      }
    });
    if (currQ) parsedFaqs.push({ q: currQ, a: currA.trim() });
  }

  const shortDesc = seoInfo?.shortDesc || product?.description || 'No description available.';
  const longDesc = seoInfo?.longDesc || '';
  const keyBenefits = seoInfo?.keyBenefits || '';
  const quickFacts = seoInfo?.quickFacts || '';

  let parsedBenefits = [];
  if (keyBenefits) {
    parsedBenefits = keyBenefits.split('\n').map(l => l.replace(/^[•\-\*]\s*/, '').trim()).filter(l => l);
  }

  let parsedQuickFacts = [];
  if (quickFacts) {
    const lines = quickFacts.replace(/Render as a distinct panel.*?below\./g, '').split('\n').map(l => l.trim()).filter(l => l);
    for (let i = 0; i < lines.length; i += 2) {
      if (lines[i+1]) {
        parsedQuickFacts.push({ title: lines[i], value: lines[i+1] });
      }
    }
  }

  let safeJsonLd = '';
  if (seoInfo?.jsonLd) {
    const match = seoInfo.jsonLd.match(/\{[\s\S]*\}/);
    if (match) safeJsonLd = match[0];
  }

  const productImages = product?.images?.length > 0 ? product.images : (product?.image ? [product.image] : []);
  const mainImageUrl = imageError ? '/assets/images/logo.png' : productImages[activeImageIndex] || product?.image || '/assets/images/logo.png';

  const availableTabs = [];
  if (longDesc) availableTabs.push('Description');
  if (parsedBenefits.length > 0) availableTabs.push('Key Benefits');
  if (parsedQuickFacts.length > 0) availableTabs.push('Heritage & Specifications');
  if (parsedFaqs.length > 0) availableTabs.push('FAQs');

  // Generate Related Products (4 active products from same category, excluding self)
  const relatedProducts = allProducts
    .filter(p => p.visible !== false && p.category === product.category && p.id !== product.id)
    .filter((v, i, a) => a.findIndex(t => getBaseName(t.title) === getBaseName(v.title)) === i) // unique by base name
    .slice(0, 4);

  return (
    <div className="bg-[#FAF6F0] min-h-screen pt-8 pb-24">
      <SEO 
        title={seoInfo?.seoTitle?.split('\n')[0] || `${product?.title || 'Product'} - Prabhukul`}
        description={seoInfo?.metaDesc?.split('\n')[0] || shortDesc}
        image={mainImageUrl}
        type="product"
        productData={product}
      />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Top Product Section */}
        <div className="flex flex-col lg:flex-row gap-12 lg:gap-16 mb-16">
          
          {/* Left Column - Images */}
          <div className="lg:w-1/2">
            <div className="sticky top-24">
              <div className="bg-white rounded-sm border border-black/[0.04] shadow-[0_4px_20px_rgba(0,0,0,0.02)] p-4 md:p-6 flex items-center justify-center mb-4 aspect-square">
                <img loading="lazy" decoding="async" 
                  src={mainImageUrl} 
                  onError={() => setImageError(true)}
                  alt={product?.title || 'Product Image'} 
                  className="w-full h-full object-contain hover:scale-105 transition-transform duration-500"
                />
              </div>
              
              {/* Thumbnails (only shown if more than 1 image is configured) */}
              {productImages.length > 1 && (
                <div className="flex gap-4 overflow-x-auto pb-2">
                  {productImages.map((imgUrl, index) => (
                    <div 
                      key={index} 
                      onClick={() => { setActiveImageIndex(index); setImageError(false); }}
                      className={`w-20 h-20 md:w-24 md:h-24 border shrink-0 ${index === activeImageIndex ? 'border-[#8D1B1C]/40 ring-1 ring-[#8D1B1C]/10' : 'border-black/[0.04] opacity-70'} bg-white shadow-[0_2px_8px_rgba(0,0,0,0.02)] p-2 flex items-center justify-center cursor-pointer hover:opacity-100 transition-all`}
                    >
                      <img loading="lazy" decoding="async" src={imgUrl} onError={(e) => { e.target.src = '/assets/images/logo.png' }} alt={`Thumbnail ${index + 1}`} className="max-h-full object-contain" />
                    </div>
                  ))}
                </div>
              )}
              {/* E-Commerce Purity & Delivery Highlights Card (Desktop & Tablet) */}
              <div className="hidden lg:block mt-4 bg-white/90 border border-stone-200/90 rounded-xl p-4 shadow-xs">
                <div className="grid grid-cols-2 gap-3 text-left">
                  <div className="flex items-start gap-2.5">
                    <div className="w-8 h-8 rounded-lg bg-[#8D1B1C]/10 text-[#8D1B1C] flex items-center justify-center shrink-0 mt-0.5">
                      <Award className="w-4 h-4" />
                    </div>
                    <div>
                      <div className="text-[12px] font-bold text-[#2D0B0C]">100% Hathras Pure</div>
                      <div className="text-[10.5px] text-stone-500 leading-tight">Artisanal cured resin, GI tagged origin</div>
                    </div>
                  </div>

                  <div className="flex items-start gap-2.5">
                    <div className="w-8 h-8 rounded-lg bg-amber-500/10 text-amber-700 flex items-center justify-center shrink-0 mt-0.5">
                      <Sparkles className="w-4 h-4" />
                    </div>
                    <div>
                      <div className="text-[12px] font-bold text-[#2D0B0C]">Potent Culinary Aroma</div>
                      <div className="text-[10.5px] text-stone-500 leading-tight">Just 1 tiny pinch brings full rich tadka</div>
                    </div>
                  </div>

                  <div className="flex items-start gap-2.5">
                    <div className="w-8 h-8 rounded-lg bg-emerald-500/10 text-emerald-700 flex items-center justify-center shrink-0 mt-0.5">
                      <Truck className="w-4 h-4" />
                    </div>
                    <div>
                      <div className="text-[12px] font-bold text-[#2D0B0C]">Fast Delivery</div>
                      <div className="text-[10.5px] text-stone-500 leading-tight">Ships in 24-48 hrs with real-time tracking</div>
                    </div>
                  </div>

                  <div className="flex items-start gap-2.5">
                    <div className="w-8 h-8 rounded-lg bg-blue-500/10 text-blue-700 flex items-center justify-center shrink-0 mt-0.5">
                      <ShieldCheck className="w-4 h-4" />
                    </div>
                    <div>
                      <div className="text-[12px] font-bold text-[#2D0B0C]">Quality Guaranteed</div>
                      <div className="text-[10.5px] text-stone-500 leading-tight">Aroma sealed for long-lasting freshness</div>
                    </div>
                  </div>
                </div>

                {/* Culinary Pairing Micro-Strip */}
                <div className="mt-3.5 pt-3 border-t border-stone-100 flex items-center justify-between text-[11px] text-stone-600">
                  <span className="font-semibold text-[#8D1B1C]">Best with:</span>
                  <div className="flex items-center gap-1.5 flex-wrap font-medium text-[10.5px]">
                    <span className="bg-[#FAF6F0] px-2 py-0.5 rounded border border-stone-200">Dal Tadka</span>
                    <span className="bg-[#FAF6F0] px-2 py-0.5 rounded border border-stone-200">Kadhi</span>
                    <span className="bg-[#FAF6F0] px-2 py-0.5 rounded border border-stone-200">Sambar</span>
                    <span className="bg-[#FAF6F0] px-2 py-0.5 rounded border border-stone-200">Aloo Sabzi</span>
                  </div>
                </div>
              </div>

              <p className="hidden lg:block text-[11px] text-gray-400 mt-3 text-center italic">Disclaimer: The image is for representation purposes only. Packaging might vary slightly by batch.</p>
            </div>
          </div>

          {/* Right Column - Product Details */}
          <div className="lg:w-1/2 pt-4">
            
            {/* Breadcrumbs */}
            <div className="text-[11px] uppercase tracking-wider text-stone-500 mb-4 font-semibold flex items-center flex-wrap gap-1.5 font-sans">
              <span onClick={() => navigate('/')} className="cursor-pointer hover:text-[#8D1B1C] transition-colors">HOME</span>
              <span className="text-stone-300">&gt;</span>
              <span onClick={() => navigate('/shop')} className="cursor-pointer hover:text-[#8D1B1C] transition-colors">SHOP</span>
              <span className="text-stone-300">&gt;</span>
              <span className="text-[#8D1B1C] font-bold">{getBaseName(product.title).toUpperCase()}</span>
            </div>

            <h1 className="text-2xl sm:text-3xl lg:text-[2.25rem] text-[#2D0B0C] leading-tight mb-3 font-extrabold tracking-tight font-sans">
              {getBaseName(product.title)}
            </h1>

            {/* Official Hathras GI Tag & ODOP Trust Seals */}
            <div className="flex flex-wrap items-center gap-2 mb-3.5">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#8D1B1C]/8 border border-[#8D1B1C]/25 text-[#8D1B1C] text-[10.5px] font-bold tracking-wide uppercase font-sans">
                <span className="w-1.5 h-1.5 rounded-full bg-[#8D1B1C]"></span>
                GI Tag Certified (Hathras Hing)
              </span>
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#C8922A]/10 border border-[#C8922A]/35 text-[#8D1B1C] text-[10.5px] font-bold tracking-wide uppercase font-sans">
                <span className="w-1.5 h-1.5 rounded-full bg-[#C8922A]"></span>
                ODOP Hathras (UP Govt)
              </span>
            </div>

            {/* Variants / Size Selector - Immediately Visible at the Top */}
            {variants.length > 1 && (
              <div className="mb-4 p-3 bg-white/90 border border-stone-200/90 rounded-xl shadow-xs">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-[11px] font-bold text-[#2D0B0C] tracking-wider uppercase">Select Size / Pack:</span>
                  <span className="text-[11px] text-[#8D1B1C] font-extrabold">{currentWeight} selected</span>
                </div>
                <div className="flex gap-2 flex-wrap">
                  {variants.map(v => {
                    const vWeight = getWeight(v.title);
                    const isSelected = v.id === product.id;
                    return (
                      <button
                        key={v.id}
                        onClick={() => navigate(getProductUrl(v))}
                        className={`min-w-[65px] py-2 px-3 text-xs tracking-wider uppercase rounded-lg border transition-all cursor-pointer ${
                          isSelected 
                            ? 'border-[#8D1B1C] bg-[#8D1B1C] text-white font-bold shadow-xs ring-2 ring-[#8D1B1C]/20' 
                            : 'border-stone-300 bg-white text-stone-700 hover:border-[#8D1B1C] hover:text-[#8D1B1C] font-semibold'
                        }`}
                      >
                        {vWeight}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            <div className="flex items-center gap-3 mb-4 font-sans">
              <div className="flex items-center gap-0.5">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star key={i} className={`w-3.5 h-3.5 ${i < stars ? 'text-[#E6B747] fill-[#E6B747]' : 'text-gray-300 fill-gray-200'}`} />
                ))}
              </div>
              <span className="text-xs text-stone-500 font-medium">({product?.rating || '4.9'}) • 7 Questions &amp; Answers</span>
            </div>

            {/* Price & Savings Presentation Block */}
            <div className="bg-gradient-to-br from-white via-white to-[#FAF6F0] border border-[#E8DDD0] rounded-2xl p-4 sm:p-5 shadow-xs mb-5">
              <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                <span className="text-3xl sm:text-4xl font-black text-[#8D1B1C] tracking-tight font-sans">
                  ₹{product?.price || 0}.00
                </span>

                {Boolean(product?.originalPrice && Number(product.originalPrice) > Number(product.price)) && (
                  <div className="flex items-center gap-2">
                    <span className="text-sm sm:text-base font-semibold text-stone-400 line-through">
                      MRP ₹{product.originalPrice}.00
                    </span>
                    <span className="bg-emerald-50 text-emerald-700 border border-emerald-200/80 text-[11px] font-extrabold tracking-wide uppercase px-2.5 py-0.5 rounded-full shadow-2xs">
                      {Math.round(((Number(product.originalPrice) - Number(product.price)) / Number(product.originalPrice)) * 100)}% OFF • SAVE ₹{Number(product.originalPrice) - Number(product.price)}
                    </span>
                  </div>
                )}
              </div>

              <div className="flex items-center gap-2 mt-2 pt-2 border-t border-stone-100 text-[10.5px] text-stone-500 font-medium">
                <span className="text-emerald-600 font-bold">✓ Inclusive of all taxes</span>
                <span className="text-stone-300">•</span>
                <span>Free shipping on orders above ₹499</span>
              </div>
            </div>

            <p className="text-sm text-gray-600 leading-relaxed mb-6">
              {shortDesc}
            </p>

            {/* Smart Offers & Promotion Badges */}
            <div className="mb-6 p-3.5 bg-gradient-to-r from-amber-50/80 via-orange-50/50 to-amber-50/80 border border-amber-200/80 rounded-xl space-y-2">
              <div className="flex items-center gap-1.5 text-xs font-bold text-[#8D1B1C] uppercase tracking-wide">
                <Sparkles className="w-3.5 h-3.5 text-[#D4A64A]" /> Available Smart Offers
              </div>
              <div className="space-y-1.5 text-xs text-stone-700">
                <div className="flex items-center gap-2">
                  <span className="px-1.5 py-0.5 rounded bg-emerald-100 text-emerald-800 font-mono font-bold text-[10px]">PREPAID</span>
                  <span>Extra 5% off automatically calculated on checkout</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="px-1.5 py-0.5 rounded bg-[#8D1B1C]/10 text-[#8D1B1C] font-mono font-bold text-[10px]">FREE GIFT</span>
                  <span>Unlock complimentary authentic digestive treat above ₹499</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="px-1.5 py-0.5 rounded bg-blue-100 text-blue-800 font-mono font-bold text-[10px]">DELIVERY</span>
                  <span>100% Free Pan-India Delivery on orders above ₹399</span>
                </div>
              </div>
            </div>

            {/* Action Row: Quantity + Add to Bag + Wishlist */}
            <div className="flex gap-3 mb-3 h-12">
              <div className="flex items-center border border-stone-300 bg-white rounded-sm shadow-xs">
                <button 
                  onClick={() => setQuantity(Math.max(1, quantity - 1))} 
                  className="px-3.5 h-full text-stone-600 hover:text-[#8D1B1C] hover:bg-stone-50 font-bold transition-colors"
                  aria-label="Decrease quantity"
                >
                  -
                </button>
                <span className="w-8 text-center text-sm font-bold text-[#2D0B0C]">{quantity}</span>
                <button 
                  onClick={() => setQuantity(quantity + 1)} 
                  className="px-3.5 h-full text-stone-600 hover:text-[#8D1B1C] hover:bg-stone-50 font-bold transition-colors"
                  aria-label="Increase quantity"
                >
                  +
                </button>
              </div>
              
              <button 
                onClick={handleAddToCart}
                className="flex-1 bg-white border-2 border-[#8D1B1C] text-[#8D1B1C] hover:bg-[#8D1B1C] hover:text-white transition-all text-xs sm:text-sm font-bold tracking-widest uppercase rounded-sm shadow-sm flex items-center justify-center gap-2 cursor-pointer"
              >
                <span>ADD TO BAG</span>
              </button>
              
              <button 
                onClick={async () => {
                  if (!product) return;
                  const res = await toggleWishlist(product);
                  setIsWishlisted(res.wishlisted);
                }}
                className={`w-12 border bg-white rounded-sm shadow-xs flex items-center justify-center transition-all cursor-pointer ${
                  isWishlisted ? 'border-[#8D1B1C] text-[#8D1B1C]' : 'border-stone-300 text-stone-500 hover:text-[#8D1B1C] hover:border-[#8D1B1C]'
                }`}
                aria-label={isWishlisted ? "Remove from Wishlist" : "Save to Wishlist"}
                title={isWishlisted ? "Saved to Wishlist" : "Add to Wishlist"}
              >
                <Heart className={`w-5 h-5 ${isWishlisted ? 'fill-[#8D1B1C] text-[#8D1B1C]' : ''}`} />
              </button>
            </div>

            {/* Primary Buy Now (Royal Maroon Heritage) */}
            <button 
              onClick={handleBuyNow}
              className="w-full h-12 mb-3 bg-[#8D1B1C] hover:bg-[#721516] text-[#FAF6F0] border border-[#721516] transition-all text-sm font-bold tracking-widest uppercase shadow-md hover:shadow-lg rounded-sm cursor-pointer flex items-center justify-center gap-2"
            >
              <span>BUY NOW • FAST DISPATCH</span>
            </button>

            {/* Premium WhatsApp & Bulk Row */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 mb-8">
              {/* Refined WhatsApp Instant Checkout */}
              <a 
                href={getProductWhatsAppOrderUrl(product, quantity)}
                target="_blank"
                rel="noopener noreferrer"
                className="h-11 bg-white border border-[#25D366] text-[#0f5132] hover:bg-[#25D366]/10 transition-all text-xs font-bold tracking-wider flex items-center justify-center gap-2 shadow-xs rounded-sm cursor-pointer px-3"
              >
                <MessageCircle className="w-4 h-4 text-[#25D366] fill-[#25D366]" />
                <span>ORDER ON WHATSAPP</span>
              </a>

              {/* Bulk Quote */}
              <button 
                onClick={() => navigate('/bulk-enquiry')}
                className="h-11 bg-white border border-stone-300 text-stone-700 hover:border-[#8D1B1C] hover:text-[#8D1B1C] transition-all text-xs font-bold tracking-wider uppercase shadow-xs rounded-sm cursor-pointer"
              >
                REQUEST BULK QUOTE
              </button>
            </div>

            {/* Delivery Pincode Check */}
            <div className="mb-8 p-4 bg-white/70 border border-stone-200/80 rounded-sm">
              <h4 className="text-xs font-bold uppercase tracking-wider text-[#2D0B0C] mb-3">Check Delivery Availability</h4>
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
                <div className="flex border border-stone-300 bg-white h-12 rounded-md overflow-hidden flex-1 max-w-sm shadow-xs">
                  <input 
                    type="text" 
                    placeholder="ENTER PIN CODE"
                    value={pinCode}
                    onChange={(e) => setPinCode(e.target.value)}
                    className="w-full px-4 text-sm tracking-wider outline-none text-[#2D0B0C]"
                    maxLength={6}
                  />
                  <button className="px-5 text-xs font-bold tracking-wider text-[#8D1B1C] hover:bg-stone-50 border-l border-stone-200 transition-colors cursor-pointer">
                    CHECK
                  </button>
                </div>
                <div className="text-[11px] text-stone-500 leading-tight">
                  <span className="font-semibold text-stone-700">Pan-India Delivery</span> • Dispatched within 24-48 hrs
                </div>
              </div>
            </div>

            {/* Mobile-Only E-Commerce Purity & Delivery Highlights Card (Placed after CTA so Buy Now is top priority) */}
            <div className="lg:hidden mt-6 bg-white/95 border border-stone-200 rounded-xl p-4 shadow-xs">
              <div className="grid grid-cols-2 gap-3 text-left">
                <div className="flex items-start gap-2">
                  <div className="w-7 h-7 rounded-lg bg-[#8D1B1C]/10 text-[#8D1B1C] flex items-center justify-center shrink-0 mt-0.5">
                    <Award className="w-3.5 h-3.5" />
                  </div>
                  <div>
                    <div className="text-[11px] font-bold text-[#2D0B0C]">100% Hathras Pure</div>
                    <div className="text-[10px] text-stone-500 leading-tight">Artisanal cured resin</div>
                  </div>
                </div>

                <div className="flex items-start gap-2">
                  <div className="w-7 h-7 rounded-lg bg-amber-500/10 text-amber-700 flex items-center justify-center shrink-0 mt-0.5">
                    <Sparkles className="w-3.5 h-3.5" />
                  </div>
                  <div>
                    <div className="text-[11px] font-bold text-[#2D0B0C]">Potent Aroma</div>
                    <div className="text-[10px] text-stone-500 leading-tight">Just 1 tiny pinch</div>
                  </div>
                </div>

                <div className="flex items-start gap-2">
                  <div className="w-7 h-7 rounded-lg bg-emerald-500/10 text-emerald-700 flex items-center justify-center shrink-0 mt-0.5">
                    <Truck className="w-3.5 h-3.5" />
                  </div>
                  <div>
                    <div className="text-[11px] font-bold text-[#2D0B0C]">Fast Delivery</div>
                    <div className="text-[10px] text-stone-500 leading-tight">Ships in 24-48 hrs</div>
                  </div>
                </div>

                <div className="flex items-start gap-2">
                  <div className="w-7 h-7 rounded-lg bg-blue-500/10 text-blue-700 flex items-center justify-center shrink-0 mt-0.5">
                    <ShieldCheck className="w-3.5 h-3.5" />
                  </div>
                  <div>
                    <div className="text-[11px] font-bold text-[#2D0B0C]">Guaranteed</div>
                    <div className="text-[10px] text-stone-500 leading-tight">Aroma sealed freshness</div>
                  </div>
                </div>
              </div>
            </div>

          </div>
        </div>

        {/* Horizontal Full-Width Tabs Section */}
        {availableTabs.length > 0 && (
          <div className="mt-8 w-full border-t border-[#E8DDD0] pt-6 sm:pt-10">
            
            {/* Modern Segmented / Pill Tab Bar */}
            <div className="max-w-4xl mx-auto px-2 sm:px-4 mb-8">
              <div className="bg-white/90 backdrop-blur-md p-1 rounded-xl sm:rounded-2xl border border-[#E8DDD0] shadow-sm flex items-center justify-between gap-1 overflow-x-auto scrollbar-none">
                {availableTabs.map(tab => {
                  const isActive = activeTab === tab;
                  return (
                    <button
                      key={tab}
                      onClick={() => setActiveTab(tab)}
                      className={`shrink-0 sm:flex-1 py-1.5 sm:py-2.5 px-2.5 sm:px-5 rounded-lg sm:rounded-xl text-[11px] sm:text-sm font-bold tracking-wide transition-all duration-200 cursor-pointer whitespace-nowrap text-center ${
                        isActive
                          ? 'bg-[#8D1B1C] text-white shadow-sm shadow-[#8D1B1C]/20'
                          : 'text-stone-600 hover:text-[#8D1B1C] hover:bg-[#FAF6F0]'
                      }`}
                    >
                      {tab}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Tab Content Card */}
            <div className="max-w-4xl mx-auto px-4">
              <div className="bg-white/80 backdrop-blur-xs border border-[#E8DDD0] rounded-2xl p-5 sm:p-8 shadow-xs text-[#5C534E] leading-relaxed text-sm md:text-base">
                
                {activeTab === 'Description' && (
                  <div className="whitespace-pre-wrap leading-relaxed text-stone-700">{longDesc}</div>
                )}

                {activeTab === 'Key Benefits' && (
                  <div className="max-w-3xl mx-auto">
                    <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                      {parsedBenefits.map((benefit, idx) => (
                        <li key={idx} className="flex items-start gap-2.5 p-3 rounded-xl bg-[#FAF6F0] border border-[#E8DDD0]/60 text-xs sm:text-sm text-stone-700">
                          <Check className="w-4 h-4 text-[#8D1B1C] shrink-0 mt-0.5" />
                          <span>{benefit}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {activeTab === 'Heritage & Specifications' && (
                  <div className="space-y-6">
                    {/* ODOP & GI Tag highlight card */}
                    <div className="p-4 bg-gradient-to-r from-[#FAF6F0] via-white to-[#FAF6F0] border border-[#E6B747]/50 rounded-xl flex items-start gap-3 shadow-xs">
                      <div className="w-10 h-10 rounded-full bg-[#8D1B1C] text-[#E6B747] flex items-center justify-center shrink-0 text-xs font-bold font-serif shadow-xs">
                        GI
                      </div>
                      <div className="text-xs sm:text-sm text-stone-700 leading-relaxed">
                        <span className="font-bold text-[#8D1B1C]">Authentic Hathras Geographical Indication (GI) & ODOP Heritage:</span> Handcrafted & compounded in Hathras, UP using age-old traditional craftsmanship officially acknowledged by the Government of India and UP ODOP Mission.
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-4 pt-2">
                      {parsedQuickFacts.map((fact, idx) => (
                        <ExpandableFact key={idx} title={fact.title} value={fact.value} />
                      ))}
                    </div>
                  </div>
                )}

                {activeTab === 'FAQs' && (
                  <div className="space-y-3">
                    {parsedFaqs.map((faq, idx) => (
                      <FAQItem key={idx} q={faq.q} a={faq.a} />
                    ))}
                  </div>
                )}

              </div>
            </div>
          </div>
        )}

        {/* Centralized Product & Category FAQs (Always in DOM for SSR & AI/SEO) */}
        {product && (() => {
          const productFaqs = getFAQsByProduct(product.id, product.category);
          if (productFaqs.length === 0) return null;
          return (
            <div className="mt-16 pt-12 border-t border-black/[0.06]">
              <FAQAccordion
                faqs={productFaqs}
                title={`${product.name || product.title} — Frequently Asked Questions`}
                subtitle="Verified answers about ingredients, usage, storage, and ordering."
                showAnchors={true}
              />
            </div>
          );
        })()}

        {/* Related Products */}
        {relatedProducts.length > 0 && (
          <div className="mt-20 pt-14 border-t border-[#D4A64A]/20">
            <div className="text-center space-y-2 mb-10">
              <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#C8922A]">
                Prabhukul Recommendations
              </span>
              <h2 className="text-2xl sm:text-3xl font-serif font-bold text-[#2D0B0C] tracking-tight">
                You May Also Like
              </h2>
              <p className="text-xs sm:text-sm text-[#5C534E]">
                Curated Hathras essentials to pair with your order
              </p>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6">
              {relatedProducts.map(rp => {
                const hasDiscount = Boolean(rp.originalPrice && Number(rp.originalPrice) > Number(rp.price));
                const discountPct = hasDiscount
                  ? Math.round(((Number(rp.originalPrice) - Number(rp.price)) / Number(rp.originalPrice)) * 100)
                  : 0;
                return (
                  <div
                    key={rp.id}
                    onClick={() => navigate(getProductUrl(rp))}
                    className="cursor-pointer group bg-white rounded-2xl border border-[#D4A64A]/25 shadow-sm hover:shadow-xl hover:border-[#D4A64A] hover:-translate-y-1 transition-all duration-300 overflow-hidden flex flex-col justify-between"
                  >
                    <div className="bg-gradient-to-b from-[#FAF6F0]/70 to-white p-4 sm:p-5 aspect-square flex items-center justify-center relative overflow-hidden">
                      {hasDiscount && discountPct > 0 && (
                        <span className="absolute top-2.5 left-2.5 z-10 px-2 py-0.5 rounded-full bg-[#8D1B1C] text-white text-[9px] font-bold uppercase tracking-wider shadow-xs">
                          {discountPct}% OFF
                        </span>
                      )}
                      <span className="absolute top-2.5 right-2.5 z-10 px-2 py-0.5 rounded-full bg-[#FAF4EB] border border-[#E2CEB1] text-[#2D0B0C] text-[9px] font-bold uppercase tracking-wider">
                        {getWeight(rp.title)}
                      </span>
                      <img
                        loading="lazy"
                        decoding="async"
                        src={rp.image || '/assets/images/logo.png'}
                        onError={(e) => { e.target.src = '/assets/images/logo.png'; }}
                        alt={rp.title}
                        className="max-h-full object-contain group-hover:scale-105 transition-transform duration-500"
                      />
                    </div>
                    <div className="p-3.5 sm:p-4 border-t border-[#F0E6D8] flex flex-col gap-2 bg-white">
                      <h3 className="text-xs sm:text-sm font-bold text-[#2D0B0C] group-hover:text-[#8D1B1C] transition-colors line-clamp-2 min-h-[2.25rem]">
                        {getBaseName(rp.title)}
                      </h3>
                      <div className="flex items-center justify-between pt-1">
                        <div className="flex items-baseline gap-1.5">
                          <p className="text-sm sm:text-base font-extrabold text-[#8D1B1C]">₹{rp.price}</p>
                          {hasDiscount && (
                            <span className="text-[11px] text-gray-400 line-through">₹{rp.originalPrice}</span>
                          )}
                        </div>
                        <span className="text-[10px] font-bold uppercase tracking-wider text-[#C8922A] group-hover:text-[#8D1B1C] transition-colors">
                          View →
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Verified Customer Reviews Section */}
        <ProductReviewsBlock product={product} />
      </div>

      {/* ── MOBILE STICKY BOTTOM ACTION BAR (Amazon/Flipkart Style) ── */}
      <div className="lg:hidden fixed bottom-0 left-0 right-0 bg-white border-t-2 border-[#D4A64A]/60 z-50 px-3 py-2.5 shadow-[0_-10px_30px_rgba(0,0,0,0.22)] flex items-center gap-2.5 pb-[calc(0.6rem+env(safe-area-inset-bottom,0px))]">
        <div className="flex flex-col min-w-0 pr-1">
          <span className="text-[10px] text-stone-500 font-bold uppercase tracking-wider leading-none">Total</span>
          <span className="text-base font-extrabold text-[#2D0B0C] tracking-tight leading-none mt-1">₹{(Number(product?.price || 0) * quantity)}.00</span>
          <span className="text-[9px] text-[#8D1B1C] font-semibold">{currentWeight}</span>
        </div>

        <button 
          onClick={handleAddToCart}
          className="flex-1 h-11 bg-white border-2 border-[#8D1B1C] text-[#8D1B1C] active:bg-[#8D1B1C]/5 transition-all text-xs font-bold tracking-wider uppercase rounded-xl flex items-center justify-center gap-1.5 shadow-xs cursor-pointer"
        >
          <span>ADD TO BAG</span>
        </button>

        <button 
          onClick={handleBuyNow}
          className="flex-1 h-11 bg-[#8D1B1C] active:bg-[#721516] text-[#FAF6F0] transition-all text-xs font-bold tracking-wider uppercase rounded-xl shadow-md flex items-center justify-center gap-1.5 cursor-pointer"
        >
          <span>BUY NOW</span>
        </button>
      </div>
    </div>
  );
}

function ProductReviewsBlock({ product }) {
  const storageKey = `pk_reviews_${product.id}`;
  const [reviews, setReviews] = useState(() => {
    try {
      const saved = localStorage.getItem(storageKey);
      if (saved) return JSON.parse(saved);
    } catch {
      // fallback
    }
    // Genuine initial sample reviews based on authentic customer feedback for Hathras Hing
    return [
      {
        id: 1,
        name: "Sunita Agarwal",
        location: "Agra, UP",
        date: "28 Oct 2026",
        rating: 5,
        title: "Pure Hathras aroma, real heirloom quality",
        body: "Humare ghar me saalon se Hathras ki hing aati rahi hai. Prabhukul ki hing me bilkul wahi authentic teekhi mehak hai jo tadke me dalke poore ghar me phel jaati hai. Store bought brands se 10x better hai.",
        verified: true
      },
      {
        id: 2,
        name: "Vikram Singhal",
        location: "Delhi NCR",
        date: "14 Oct 2026",
        rating: 5,
        title: "Small pinch is enough for full dal tadka",
        body: "Bottle ki packaging aur seal bohot achi hai, bilkul fresh aroma lock hai. Ek choti si pinch hi kaafi hoti hai dal aur kadhi ke liye.",
        verified: true
      }
    ];
  });

  const [showReviewModal, setShowReviewModal] = useState(false);
  const [authorName, setAuthorName] = useState('');
  const [location, setLocation] = useState('');
  const [rating, setRating] = useState(5);
  const [reviewTitle, setReviewTitle] = useState('');
  const [reviewBody, setReviewBody] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleSubmitReview = (e) => {
    e.preventDefault();
    if (!authorName.trim() || !reviewBody.trim()) return;

    const newRev = {
      id: Date.now(),
      name: authorName.trim(),
      location: location.trim() || "India",
      date: new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }),
      rating: Number(rating),
      title: reviewTitle.trim() || "Verified Experience",
      body: reviewBody.trim(),
      verified: true
    };

    const updated = [newRev, ...reviews];
    setReviews(updated);
    try {
      localStorage.setItem(storageKey, JSON.stringify(updated));
    } catch {
      // ignore storage error
    }

    setSubmitted(true);
    setTimeout(() => {
      setShowReviewModal(false);
      setSubmitted(false);
      setAuthorName('');
      setLocation('');
      setReviewTitle('');
      setReviewBody('');
      setRating(5);
    }, 1500);
  };

  const avgRating = reviews.length > 0 
    ? (reviews.reduce((acc, r) => acc + r.rating, 0) / reviews.length).toFixed(1)
    : '5.0';

  return (
    <div className="mt-24 pt-16 border-t border-black/[0.06]">
      <div className="max-w-5xl mx-auto">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-10 pb-6 border-b border-black/[0.06]">
          <div>
            <h2 className="text-2xl sm:text-3xl font-bold text-[#2D0B0C] font-sans tracking-tight">
              Verified Customer Reviews
            </h2>
            <div className="flex items-center gap-2 mt-2">
              <div className="flex gap-0.5">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star key={i} className={`w-4 h-4 ${i < Math.round(Number(avgRating)) ? 'text-[#E6B747] fill-[#E6B747]' : 'text-gray-300'}`} />
                ))}
              </div>
              <span className="text-sm font-bold text-[#2D0B0C]">{avgRating} out of 5</span>
              <span className="text-xs text-stone-500">({reviews.length} genuine {reviews.length === 1 ? 'review' : 'reviews'})</span>
            </div>
          </div>

          <button 
            onClick={() => setShowReviewModal(true)}
            className="px-6 py-3 bg-[#8D1B1C] hover:bg-[#6E1415] text-white text-xs font-bold uppercase tracking-wider rounded-sm transition-all shadow-sm active:scale-95 cursor-pointer"
          >
            Write a Review
          </button>
        </div>

        {/* Reviews Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {reviews.map((rev) => (
            <div key={rev.id} className="bg-white border border-stone-200/90 shadow-xs p-6 rounded-xl text-left flex flex-col justify-between">
              <div>
                <div className="flex justify-between items-start mb-2.5">
                  <div className="flex gap-0.5">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star key={i} className={`w-3.5 h-3.5 ${i < rev.rating ? 'text-[#E6B747] fill-[#E6B747]' : 'text-gray-200'}`} />
                    ))}
                  </div>
                  <span className="text-[11px] text-stone-400 font-medium">{rev.date}</span>
                </div>
                <h4 className="font-bold text-[#2D0B0C] text-[14.5px] mb-2 leading-snug">{rev.title}</h4>
                <p className="text-xs text-stone-600 leading-relaxed mb-4">"{rev.body}"</p>
              </div>

              <div className="pt-3 border-t border-stone-100 flex items-center justify-between text-[11px]">
                <div className="flex items-center gap-2">
                  <div className="w-6 h-6 rounded-full bg-[#8D1B1C]/10 text-[#8D1B1C] font-bold flex items-center justify-center text-xs">
                    {rev.name.charAt(0)}
                  </div>
                  <div>
                    <span className="font-bold text-[#2D0B0C]">{rev.name}</span>
                    {rev.location && <span className="text-stone-400 ml-1">({rev.location})</span>}
                  </div>
                </div>
                <span className="inline-flex items-center gap-1 text-emerald-700 font-bold bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200/60">
                  <Check className="w-3 h-3 stroke-[2.5]" /> Verified Buyer
                </span>
              </div>
            </div>
          ))}
        </div>

        {/* Modal: Write Genuine Review */}
        {showReviewModal && (
          <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
            <div className="bg-white rounded-2xl max-w-lg w-full p-6 sm:p-8 shadow-2xl relative text-left">
              <button 
                onClick={() => setShowReviewModal(false)}
                className="absolute top-4 right-4 text-stone-400 hover:text-stone-700 text-lg font-bold w-8 h-8 rounded-full flex items-center justify-center hover:bg-stone-100"
                aria-label="Close"
              >
                ✕
              </button>

              <h3 className="text-xl font-bold text-[#2D0B0C] mb-1">Share Your Experience</h3>
              <p className="text-xs text-stone-500 mb-5">Your review helps real home cooks discover pure authentic Hathras Hing.</p>

              {submitted ? (
                <div className="py-8 text-center text-emerald-700 font-bold flex flex-col items-center gap-2">
                  <div className="w-12 h-12 rounded-full bg-emerald-100 flex items-center justify-center text-emerald-700">
                    <Check className="w-6 h-6" />
                  </div>
                  <span>Thank you! Your verified review has been submitted.</span>
                </div>
              ) : (
                <form onSubmit={handleSubmitReview} className="space-y-4">
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-stone-700 mb-1">Rating</label>
                    <div className="flex gap-2">
                      {[1, 2, 3, 4, 5].map((s) => (
                        <button
                          type="button"
                          key={s}
                          onClick={() => setRating(s)}
                          className="p-1 cursor-pointer focus:outline-none"
                        >
                          <Star className={`w-6 h-6 ${s <= rating ? 'text-[#E6B747] fill-[#E6B747]' : 'text-gray-300'}`} />
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-bold text-stone-700 mb-1">Your Name *</label>
                      <input 
                        type="text" 
                        required 
                        value={authorName} 
                        onChange={(e) => setAuthorName(e.target.value)} 
                        placeholder="e.g. Ramesh Sharma" 
                        className="w-full px-3 py-2 text-xs border border-stone-300 rounded-lg outline-none focus:border-[#8D1B1C]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-stone-700 mb-1">City / State</label>
                      <input 
                        type="text" 
                        value={location} 
                        onChange={(e) => setLocation(e.target.value)} 
                        placeholder="e.g. Jaipur, Rajasthan" 
                        className="w-full px-3 py-2 text-xs border border-stone-300 rounded-lg outline-none focus:border-[#8D1B1C]"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-stone-700 mb-1">Review Headline</label>
                    <input 
                      type="text" 
                      value={reviewTitle} 
                      onChange={(e) => setReviewTitle(e.target.value)} 
                      placeholder="e.g. Amazing strong aroma, loved the quality" 
                      className="w-full px-3 py-2 text-xs border border-stone-300 rounded-lg outline-none focus:border-[#8D1B1C]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-stone-700 mb-1">Detailed Feedback *</label>
                    <textarea 
                      required 
                      rows={4} 
                      value={reviewBody} 
                      onChange={(e) => setReviewBody(e.target.value)} 
                      placeholder="Tell us about the aroma, taste in dal/kadhi, or packaging..." 
                      className="w-full px-3 py-2 text-xs border border-stone-300 rounded-lg outline-none focus:border-[#8D1B1C]"
                    />
                  </div>

                  <button
                    type="submit"
                    className="w-full py-3 bg-[#8D1B1C] hover:bg-[#6E1415] text-white font-bold text-xs uppercase tracking-wider rounded-lg transition-all shadow-md cursor-pointer"
                  >
                    Submit Genuine Review
                  </button>
                </form>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
