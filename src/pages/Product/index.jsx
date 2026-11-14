import { useParams, useNavigate } from 'react-router-dom';
import { useState, useEffect, useMemo } from 'react';
import { getProducts } from '../../services/db';
import { products as initialProducts } from '../../data/catalog';
import seoData from '../../data/seoData.json';
import { addToCart } from '../../services/cart';
import SEO from '../../components/common/SEO';
import { Heart, Plus, Minus, Star, Package, Check, MessageCircle, ShieldCheck, Truck, Award, Sparkles, Clock, RefreshCw } from 'lucide-react';
import { getProductWhatsAppOrderUrl } from '../../services/whatsappService';
import { toggleWishlist, isProductInWishlist } from '../../services/wishlistService';
import { slugify, getProductUrl, getProductSlug } from '../../utils/slugify';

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
    <div className="border border-black/[0.04] rounded-sm bg-white mb-3">
      <button 
        onClick={() => setIsOpen(!isOpen)} 
        className="w-full px-6 py-4 flex items-center justify-between text-left focus:outline-none hover:bg-gray-50/50"
      >
        <h4 className="text-[#2D0B0C] font-bold text-base md:text-[1.05rem] pr-4">{q}</h4>
        {isOpen ? <Minus className="w-5 h-5 text-[#D4A64A] shrink-0" /> : <Plus className="w-5 h-5 text-[#D4A64A] shrink-0" />}
      </button>
      {isOpen && (
        <div className="px-6 pb-5 pt-1 text-gray-600 text-sm md:text-base leading-relaxed">
          {a}
        </div>
      )}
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
    // Support lookup by either numeric ID, product.slug, or slugified title
    const cleanId = (id || '').toString().toLowerCase().trim();
    const found = allProducts.find(p => {
      if (p.id.toString() === cleanId) return true;
      if (p.slug && p.slug.toLowerCase() === cleanId) return true;
      if (slugify(p.title) === cleanId) return true;
      return false;
    });
    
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

      // Canonical redirect: If accessed via numeric ID, cleanly update browser address bar to canonical SEO slug without full page reload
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
  const mainImageUrl = imageError ? '/images/gallery/logo.png' : productImages[activeImageIndex] || product?.image;

  const availableTabs = [];
  if (longDesc) availableTabs.push('Description');
  if (parsedBenefits.length > 0) availableTabs.push('Key Benefits');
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
      
      {safeJsonLd && (
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: safeJsonLd }} />
      )}
      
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
                      <img loading="lazy" decoding="async" src={imgUrl} onError={(e) => { e.target.src = '/images/gallery/logo.png' }} alt={`Thumbnail ${index + 1}`} className="max-h-full object-contain" />
                    </div>
                  ))}
                </div>
              )}
              {/* E-Commerce Purity & Delivery Highlights Card */}
              <div className="mt-4 bg-white/90 border border-stone-200/90 rounded-xl p-4 shadow-xs">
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

              <p className="text-[11px] text-gray-400 mt-3 text-center italic">Disclaimer: The image is for representation purposes only. Packaging might vary slightly by batch.</p>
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

            <div className="text-xs font-bold tracking-wider text-stone-600 mb-3.5 uppercase font-sans">
              SIZE : <span className="text-[#8D1B1C]">{currentWeight}</span>
            </div>

            <div className="flex items-center gap-3 mb-5 font-sans">
              <div className="flex items-center gap-0.5">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star key={i} className={`w-3.5 h-3.5 ${i < stars ? 'text-[#E6B747] fill-[#E6B747]' : 'text-gray-300 fill-gray-200'}`} />
                ))}
              </div>
              <span className="text-xs text-stone-500 font-medium">({product?.rating || '4.9'}) • 7 Questions &amp; Answers</span>
            </div>

            <div className="flex items-baseline gap-2.5 mb-5 font-sans">
              <span className="text-2xl sm:text-3xl font-extrabold text-[#2D0B0C] tracking-tight">₹{product?.price || 0}.00</span>
              {Boolean(product?.originalPrice && Number(product.originalPrice) > Number(product.price)) && (
                <>
                  <span className="text-sm font-semibold text-stone-400 line-through">₹{product.originalPrice}.00</span>
                  <span className="bg-[#8D1B1C]/10 text-[#8D1B1C] text-[10px] font-extrabold tracking-wider uppercase px-2.5 py-0.5 rounded-full border border-[#8D1B1C]/20">
                    SAVE ₹{Number(product.originalPrice) - Number(product.price)}
                  </span>
                </>
              )}
              <span className="text-[10px] font-semibold text-stone-500 tracking-wider uppercase">(MRP INCLUSIVE OF ALL TAXES)</span>
            </div>

            <p className="text-sm text-gray-600 leading-relaxed mb-6">
              {shortDesc}
            </p>

            {/* Variants / Size Selector - Immediately Visible */}
            {variants.length > 1 && (
              <div className="mb-6 pt-4 border-t border-black/[0.04]">
                <div className="flex items-center justify-between mb-2.5">
                  <span className="text-xs font-bold text-[#2D0B0C] tracking-wider uppercase">Select Size / Pack</span>
                  <span className="text-[11px] text-[#8D1B1C] font-semibold">{currentWeight} selected</span>
                </div>
                <div className="flex gap-2.5 flex-wrap">
                  {variants.map(v => {
                    const vWeight = getWeight(v.title);
                    const isSelected = v.id === product.id;
                    return (
                      <button
                        key={v.id}
                        onClick={() => navigate(getProductUrl(v))}
                        className={`min-w-[70px] py-2 px-3.5 text-xs tracking-wider uppercase rounded-sm border transition-all ${
                          isSelected 
                            ? 'border-[#8D1B1C] bg-[#8D1B1C] text-white font-bold shadow-sm' 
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
                <div className="flex border border-stone-300 bg-white h-10 rounded-sm overflow-hidden flex-1 max-w-xs shadow-xs">
                  <input 
                    type="text" 
                    placeholder="ENTER PIN CODE"
                    value={pinCode}
                    onChange={(e) => setPinCode(e.target.value)}
                    className="w-full px-3 text-xs tracking-wider outline-none text-[#2D0B0C]"
                    maxLength={6}
                  />
                  <button className="px-4 text-[11px] font-bold tracking-wider text-[#8D1B1C] hover:bg-stone-50 border-l border-stone-200 transition-colors">
                    CHECK
                  </button>
                </div>
                <div className="text-[11px] text-stone-500 leading-tight">
                  <span className="font-semibold text-stone-700">Pan-India Delivery</span> • Dispatched within 24-48 hrs
                </div>
              </div>
            </div>

            {/* Quick Facts Section (Refined & Compacted) */}
            {parsedQuickFacts.length > 0 && (
              <div className="mb-8 pt-4 border-t border-black/[0.06]">
                <div className="flex items-center gap-3 mb-5">
                  <h3 className="text-xs font-bold tracking-widest text-[#8D1B1C] uppercase">Authentic Heritage & Quick Facts</h3>
                  <div className="h-px flex-1 bg-stone-300"></div>
                </div>

                {/* ODOP & GI Tag highlight card */}
                <div className="mb-4 p-3 bg-gradient-to-r from-[#FAF6F0] via-white to-[#FAF6F0] border border-[#E6B747]/40 rounded-sm flex items-start gap-3">
                  <div className="w-8 h-8 rounded-full bg-[#8D1B1C] text-[#FAF6F0] flex items-center justify-center shrink-0 text-xs font-bold font-serif">
                    GI
                  </div>
                  <div className="text-[11.5px] text-stone-700 leading-snug">
                    <span className="font-bold text-[#8D1B1C]">Authentic Hathras Geographical Indication (GI) & ODOP Heritage:</span> Blended in Hathras, UP using age-old traditional craftsmanship officially acknowledged by the Government of India and UP ODOP Mission.
                  </div>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-5">
                  {parsedQuickFacts.map((fact, idx) => (
                    <ExpandableFact key={idx} title={fact.title} value={fact.value} />
                  ))}
                </div>
              </div>
            )}

          </div>
        </div>

        {/* Horizontal Full-Width Tabs Section */}
        {availableTabs.length > 0 && (
          <div className="mt-8 w-full border-t border-black/[0.04] pt-12">
            
            {/* Tab Headers */}
            <div className="flex justify-center items-center gap-8 md:gap-16 border-b border-black/[0.04] pb-2 mb-12 overflow-x-auto px-4 font-sans">
              {availableTabs.map(tab => (
                <button
                  key={tab}
                  onClick={() => setActiveTab(tab)}
                  className={`text-[1.05rem] md:text-[1.15rem] font-bold whitespace-nowrap transition-colors relative pb-3
                    ${activeTab === tab ? 'text-[#8D1B1C]' : 'text-[#2D0B0C] hover:text-[#8D1B1C]'}`}
                >
                  {tab}
                  {/* Underline for active tab */}
                  {activeTab === tab && (
                    <span className="absolute bottom-0 left-0 w-full h-[2.5px] bg-[#8D1B1C] rounded-full"></span>
                  )}
                </button>
              ))}
            </div>

            {/* Tab Content */}
            <div className="max-w-4xl mx-auto px-4 text-[#5C534E] leading-relaxed text-sm md:text-base">
              
              {activeTab === 'Description' && (
                <div className="whitespace-pre-wrap">{longDesc}</div>
              )}

              {activeTab === 'Key Benefits' && (
                <div className="max-w-3xl mx-auto">
                   <ul className="list-disc pl-6 space-y-3">
                     {parsedBenefits.map((benefit, idx) => (
                       <li key={idx} className="text-gray-700">{benefit}</li>
                     ))}
                   </ul>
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
        )}

        {/* Related Products */}
        {relatedProducts.length > 0 && (
          <div className="mt-24 pt-16 border-t border-black/[0.04]">
            <h2 className="text-2xl sm:text-3xl font-bold text-center text-[#2D0B0C] mb-12 font-sans tracking-tight">
              You May Also Like
            </h2>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
              {relatedProducts.map(rp => (
                <div key={rp.id} onClick={() => navigate(getProductUrl(rp))} className="cursor-pointer group">
                  <div className="bg-white border border-black/[0.04] shadow-[0_4px_15px_rgba(0,0,0,0.02)] p-6 aspect-square flex items-center justify-center mb-4 relative overflow-hidden">
                    <img loading="lazy" decoding="async" src={rp.image} onError={(e)=>{e.target.src='/images/gallery/logo.png'}} alt={rp.title} className="max-h-full object-contain group-hover:scale-105 transition-transform duration-500" />
                  </div>
                  <h3 className="text-sm font-semibold text-[#2D0B0C] mb-1 group-hover:text-[#8D1B1C] transition-colors line-clamp-1">{getBaseName(rp.title)}</h3>
                  <p className="text-[11px] text-gray-500 mb-2 uppercase font-medium tracking-wider">{getWeight(rp.title)}</p>
                  <div className="flex items-baseline gap-1.5">
                    <p className="text-[#C79C47] font-bold">₹{rp.price}.00</p>
                    {Boolean(rp.originalPrice && Number(rp.originalPrice) > Number(rp.price)) && (
                      <span className="text-[11px] text-gray-400 line-through">₹{rp.originalPrice}.00</span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Customer Reviews */}
        <div className="mt-24 pt-16 border-t border-black/[0.04]">
          <h2 className="text-2xl sm:text-3xl font-bold text-center text-[#2D0B0C] mb-12 font-sans tracking-tight">
            Customer Reviews
          </h2>
          <div className="max-w-5xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-8">
            {[
              { name: "Rahul S.", date: "12 Oct 2026", rating: 5, title: "Best authentic hing", body: "Have been using this for months. The aroma is very strong, you just need a small pinch for tempering dal." },
              { name: "Priya M.", date: "28 Sep 2026", rating: 5, title: "Very convenient", body: "The packaging is great and the quality is far better than the store-bought ones. Highly recommended." },
              { name: "Amit V.", date: "15 Sep 2026", rating: 4, title: "Good aroma", body: "Authentic Hathras taste. Adds a beautiful flavor to daily cooking." },
              { name: "Neha K.", date: "02 Sep 2026", rating: 5, title: "Value for money", body: "Very potent. A single pack lasts a long time because of how little you need to use." }
            ].map((rev, idx) => (
              <div key={idx} className="bg-white border border-black/[0.04] shadow-sm p-6 rounded-sm">
                <div className="flex justify-between items-start mb-3">
                  <div>
                    <div className="flex gap-1 mb-1">
                      {Array.from({ length: 5 }).map((_, i) => (
                        <Star key={i} className={`w-3.5 h-3.5 ${i < rev.rating ? 'text-[#C79C47] fill-[#C79C47]' : 'text-gray-300 fill-gray-200'}`} />
                      ))}
                    </div>
                    <div className="font-semibold text-[#2D0B0C] text-sm">{rev.title}</div>
                  </div>
                  <div className="text-[10px] text-gray-400 font-medium">{rev.date}</div>
                </div>
                <p className="text-xs text-gray-600 leading-relaxed mb-4">"{rev.body}"</p>
                <div className="flex items-center gap-2 text-[11px] font-bold text-gray-400 uppercase tracking-wider">
                  <div className="w-5 h-5 rounded-full bg-[#FAF6F0] flex items-center justify-center text-[#8D1B1C]">{rev.name.charAt(0)}</div>
                  {rev.name}
                  <span className="ml-2 flex items-center gap-1 text-[#4CAF50]"><Check className="w-3 h-3" /> Verified Buyer</span>
                </div>
              </div>
            ))}
          </div>
          <div className="mt-12 text-center">
            <button className="border-2 border-[#2D0B0C] text-[#2D0B0C] px-8 py-3 text-xs font-bold uppercase tracking-widest hover:bg-[#2D0B0C] hover:text-white transition-colors">
              Write a Review
            </button>
          </div>
        </div>

      </div>
    </div>
  );
}
