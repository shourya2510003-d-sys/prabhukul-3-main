import { useParams, useNavigate } from 'react-router-dom';
import { useState, useEffect } from 'react';
import { getProducts } from '../../services/db';
import { products as initialProducts } from '../../data/catalog';
import seoData from '../../data/seoData.json';
import { addToCart } from '../../services/cart';
import SEO from '../../components/common/SEO';
import { ShoppingCart, Heart, Shield, Truck, Star, ChevronDown, ChevronUp } from 'lucide-react';

function getBaseName(title) {
  return title.replace(/\s*\d+\s*[gG][mM].*/, '').trim();
}

function getWeight(title) {
  const match = title.match(/(\d+\s*[gG][mM])/);
  return match ? match[1].toUpperCase() : 'Standard';
}

function matchSeo(title) {
  const clean = (s) => s.toLowerCase().replace(/[^a-z0-9]/g, ' ');
  const titleWords = clean(title).split(' ').filter(x => x);
  let bestMatch = null;
  let bestScore = 0;
  for (const key of Object.keys(seoData)) {
    const keyWords = clean(key).split(' ').filter(x => x);
    let score = 0;
    titleWords.forEach(w => { if(keyWords.includes(w)) score++; });
    
    // Exact weight match is mandatory
    const titleWeightMatch = title.match(/(\d+)\s*G/i);
    const keyWeightMatch = key.match(/(\d+)\s*G/i);
    const titleWeight = titleWeightMatch ? titleWeightMatch[1] : '';
    const keyWeight = keyWeightMatch ? keyWeightMatch[1] : '';
    
    if (titleWeight && keyWeight && titleWeight !== keyWeight) score = -1;
    
    if (score > bestScore) { bestScore = score; bestMatch = key; }
  }
  return bestScore > 2 ? seoData[bestMatch] : null;
}

export default function Product() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [product, setProduct] = useState(null);
  const [variants, setVariants] = useState([]);
  const [seoInfo, setSeoInfo] = useState(null);
  const [quantity, setQuantity] = useState(1);
  const [faqOpen, setFaqOpen] = useState(null);

  useEffect(() => {
    window.scrollTo(0, 0);
    const products = getProducts();
    const allProducts = products && products.length > 0 ? products : initialProducts;
    const found = allProducts.find(p => p.id.toString() === id);
    
    if (found) {
      setProduct(found);
      const baseName = getBaseName(found.title);
      const matchedVariants = allProducts.filter(p => getBaseName(p.title) === baseName);
      // Sort variants by weight number
      matchedVariants.sort((a, b) => {
        const wa = parseInt(a.title.match(/\d+/) || '0');
        const wb = parseInt(b.title.match(/\d+/) || '0');
        return wa - wb;
      });
      setVariants(matchedVariants);
      
      const seo = matchSeo(found.title);
      setSeoInfo(seo);
    }
  }, [id]);

  if (!product) {
    return (
      <div className="py-24 text-center min-h-[60vh] flex flex-col items-center justify-center">
        <h1 className="text-3xl font-bold text-[#2D0B0C] mb-4">Product Not Found</h1>
        <button onClick={() => navigate('/shop')} className="text-[#8D1B1C] font-semibold underline">Back to Shop</button>
      </div>
    );
  }

  const handleAddToCart = (e) => {
    e.preventDefault();
    addToCart(product, quantity);
    navigate('/checkout');
  };

  const stars = Math.round(product?.rating || 5);
  const currentWeight = getWeight(product?.title || '');
  
  // Parse FAQs if they exist
  let parsedFaqs = [];
  if (seoInfo?.faqs) {
    const lines = seoInfo.faqs.split('\n').map(l => l.trim()).filter(l => l);
    let currQ = '';
    let currA = '';
    lines.forEach(line => {
      if (line.match(/^Q\d*\.?/i)) {
        if (currQ) parsedFaqs.push({ q: currQ, a: currA.trim() });
        currQ = line.replace(/^Q\d*\.?\s*/i, '');
        currA = '';
      } else {
        currA += line + ' ';
      }
    });
    if (currQ) parsedFaqs.push({ q: currQ, a: currA.trim() });
  }

  // Determine descriptions
  const shortDesc = seoInfo?.shortDesc || product?.description || 'No description available.';
  const longDesc = seoInfo?.longDesc || '';
  const keyBenefits = seoInfo?.keyBenefits || '';

  return (
    <div className="bg-[#FAF6F0] min-h-screen">
      <SEO 
        title={seoInfo?.seoTitle || `${product?.title || 'Product'} - Prabhukul`}
        description={seoInfo?.metaDesc || shortDesc} 
      />
      
      {seoInfo?.jsonLd && (
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: seoInfo.jsonLd }} />
      )}
      
      {/* Breadcrumbs */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 text-sm text-gray-500">
        <span onClick={() => navigate('/')} className="cursor-pointer hover:text-[#8D1B1C]">Home</span>
        <span className="mx-2">/</span>
        <span onClick={() => navigate('/shop')} className="cursor-pointer hover:text-[#8D1B1C]">Shop</span>
        <span className="mx-2">/</span>
        <span className="text-gray-800 font-medium">{product?.title}</span>
      </div>
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-12 lg:pb-20">
        <div className="bg-white rounded-3xl shadow-sm border border-[#E5DFD5] overflow-hidden mb-12">
          <div className="flex flex-col lg:flex-row">
            
            {/* Image Gallery */}
            <div className="lg:w-1/2 p-8 lg:p-12 bg-[#FAF6F0]/50 flex items-center justify-center border-b lg:border-b-0 lg:border-r border-[#E5DFD5]">
              <img 
                src={product?.image} 
                alt={product?.title || 'Product Image'} 
                className="w-full max-w-md object-contain hover:scale-105 transition-transform duration-300"
              />
            </div>

            {/* Product Details */}
            <div className="lg:w-1/2 p-8 lg:p-12 flex flex-col justify-center">
              <div className="mb-2">
                <span className="text-xs font-bold tracking-widest uppercase text-[#8D1B1C] bg-[#8D1B1C]/10 px-3 py-1 rounded-full">
                  {product?.category || 'Premium Category'}
                </span>
              </div>
              
              <h1 className="text-3xl lg:text-4xl font-serif font-bold text-[#2D0B0C] leading-tight mb-4 mt-4">
                {product?.title || 'Untitled Product'}
              </h1>
              
              <div className="flex items-center gap-4 mb-6">
                <div className="flex items-center gap-1">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star key={i} className={`w-5 h-5 ${i < stars ? 'text-[#E6B747] fill-[#E6B747]' : 'text-gray-300 fill-gray-200'}`} />
                  ))}
                </div>
                <span className="text-sm text-gray-500 font-medium">({product?.rating || '5.0'} Reviews)</span>
              </div>

              <div className="flex items-end gap-3 mb-8">
                <span className="text-4xl font-bold text-[#163728]">₹{product?.price || 0}.00</span>
                {product?.originalPrice && (
                  <span className="text-xl text-gray-400 line-through mb-1">₹{product?.originalPrice}.00</span>
                )}
              </div>

              <p className="text-gray-600 leading-relaxed mb-8 text-lg">
                {shortDesc}
              </p>

              {/* Variants Selector */}
              {variants.length > 1 && (
                <div className="mb-8">
                  <h3 className="font-semibold text-gray-700 mb-3">Select Size:</h3>
                  <div className="flex flex-wrap gap-3">
                    {variants.map(v => {
                      const vWeight = getWeight(v.title);
                      const isSelected = v.id === product.id;
                      return (
                        <button
                          key={v.id}
                          onClick={() => navigate('/product/' + v.id)}
                          className={`px-4 py-2 rounded-lg border font-medium transition-colors ${
                            isSelected 
                              ? 'border-[#8D1B1C] bg-[#8D1B1C]/5 text-[#8D1B1C]' 
                              : 'border-gray-200 text-gray-600 hover:border-gray-300 hover:bg-gray-50'
                          }`}
                        >
                          {vWeight}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              <div className="space-y-6 mb-8">
                <div className="flex items-center gap-3">
                  <span className="font-semibold text-gray-700 w-24">Quantity:</span>
                  <div className="flex items-center bg-[#FAF6F0] rounded-lg border border-[#E5DFD5]">
                    <button 
                      onClick={() => setQuantity(Math.max(1, quantity - 1))}
                      className="px-4 py-2 text-xl font-bold text-gray-600 hover:text-[#8D1B1C]"
                    >−</button>
                    <span className="px-4 py-2 font-bold text-[#2D0B0C] min-w-[3rem] text-center">{quantity}</span>
                    <button 
                      onClick={() => setQuantity(quantity + 1)}
                      className="px-4 py-2 text-xl font-bold text-gray-600 hover:text-[#8D1B1C]"
                    >+</button>
                  </div>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row gap-4 mb-10">
                <button 
                  onClick={handleAddToCart}
                  className="flex-1 bg-[#8D1B1C] hover:bg-[#6c1415] text-white py-4 rounded-xl font-bold text-lg transition-all flex items-center justify-center gap-2 shadow-lg"
                >
                  <ShoppingCart className="w-5 h-5" /> Buy Now
                </button>
                <button className="px-6 py-4 rounded-xl border border-[#E5DFD5] text-gray-600 hover:bg-gray-50 transition-colors flex items-center justify-center">
                  <Heart className="w-6 h-6" />
                </button>
              </div>

              <div className="grid grid-cols-2 gap-4 pt-8 border-t border-[#E5DFD5]">
                <div className="flex items-start gap-3">
                  <div className="p-2 bg-[#163728]/10 rounded-lg shrink-0">
                    <Shield className="w-5 h-5 text-[#163728]" />
                  </div>
                  <div>
                    <h4 className="font-bold text-[#2D0B0C] text-sm">100% Authentic</h4>
                    <p className="text-xs text-gray-500 mt-1">Premium Indian Heritage</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <div className="p-2 bg-[#E6B747]/20 rounded-lg shrink-0">
                    <Truck className="w-5 h-5 text-amber-700" />
                  </div>
                  <div>
                    <h4 className="font-bold text-[#2D0B0C] text-sm">Fast Delivery</h4>
                    <p className="text-xs text-gray-500 mt-1">Via Shadowfax Logistics</p>
                  </div>
                </div>
              </div>

            </div>
          </div>
        </div>

        {/* SEO Long Description & Key Benefits */}
        {(longDesc || keyBenefits) && (
          <div className="bg-white rounded-3xl shadow-sm border border-[#E5DFD5] p-8 lg:p-12 mb-12">
            <h2 className="text-2xl font-serif font-bold text-[#2D0B0C] mb-6">Product Information</h2>
            <div className="prose max-w-none text-gray-600 leading-relaxed space-y-6">
              {longDesc && <p className="whitespace-pre-wrap">{longDesc}</p>}
              {keyBenefits && (
                <div className="mt-8">
                  <h3 className="text-xl font-bold text-[#8D1B1C] mb-4">Key Benefits</h3>
                  <div className="whitespace-pre-wrap">{keyBenefits}</div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* FAQs */}
        {parsedFaqs.length > 0 && (
          <div className="bg-white rounded-3xl shadow-sm border border-[#E5DFD5] p-8 lg:p-12">
            <h2 className="text-2xl font-serif font-bold text-[#2D0B0C] mb-8 text-center">Frequently Asked Questions</h2>
            <div className="max-w-3xl mx-auto space-y-4">
              {parsedFaqs.map((faq, idx) => (
                <div key={idx} className="border border-[#E5DFD5] rounded-xl overflow-hidden">
                  <button 
                    onClick={() => setFaqOpen(faqOpen === idx ? null : idx)}
                    className="w-full px-6 py-4 flex items-center justify-between bg-[#FAF6F0]/50 hover:bg-[#FAF6F0] transition-colors text-left"
                  >
                    <span className="font-bold text-[#2D0B0C]">{faq.q}</span>
                    {faqOpen === idx ? <ChevronUp className="w-5 h-5 text-[#8D1B1C]" /> : <ChevronDown className="w-5 h-5 text-gray-400" />}
                  </button>
                  {faqOpen === idx && (
                    <div className="px-6 py-4 bg-white text-gray-600 leading-relaxed border-t border-[#E5DFD5]">
                      {faq.a}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

      </div>
    </div>
  );
}
