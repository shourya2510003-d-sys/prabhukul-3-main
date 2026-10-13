import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { db } from '../../services/firebase';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { 
  X, CheckCircle, ArrowRight, ShieldCheck, Phone, Mail, 
  MessageSquare, Sparkles, Building2, Store, Truck, Globe, 
  HelpCircle, ChevronRight, Check, AlertCircle, ShoppingBag
} from 'lucide-react';

const CATEGORIES = [
  {
    id: 'HOME_USE',
    icon: '🛒',
    title: 'Home Use / Shop Products',
    badge: 'Direct Retail',
    subtitle: 'Pure Hing, Digestives, Mukhwas & Gift Packs for family consumption',
    btn: 'Explore Online Store',
    link: '/shop',
    color: 'from-amber-700/10 to-amber-500/5'
  },
  {
    id: 'HOME_PARTNER',
    icon: '🤝',
    title: 'Home Partner',
    badge: 'Zero Investment',
    subtitle: 'Sell Prabhukul authentic hing in your society, WhatsApp groups & personal network',
    btn: 'Apply as Home Partner',
    color: 'from-emerald-700/10 to-emerald-500/5'
  },
  {
    id: 'RETAILER',
    icon: '🏪',
    title: 'Retailer',
    badge: 'Store Supply',
    subtitle: 'Grocery stores, Kirana, FMCG outlets, organic shops & supermarkets',
    btn: 'Retailer Enquiry',
    color: 'from-blue-700/10 to-blue-500/5'
  },
  {
    id: 'HORECA',
    icon: '🍽️',
    title: 'HoReCa',
    badge: 'Institutional Food',
    subtitle: 'Hotels, Restaurants, Commercial Caterers, Banquet Halls & Cloud Kitchens',
    btn: 'HoReCa Commercial Enquiry',
    color: 'from-orange-700/10 to-orange-500/5'
  },
  {
    id: 'WHOLESALE',
    icon: '📦',
    title: 'Wholesale / Bulk Buyer',
    badge: 'Tier-1 Pricing',
    subtitle: 'Wholesale mandis, bulk traders, institutional purchasers & large batch quantities',
    btn: 'Wholesale / Bulk Enquiry',
    color: 'from-purple-700/10 to-purple-500/5'
  },
  {
    id: 'DISTRIBUTOR',
    icon: '🚚',
    title: 'Distributor / Super Stockist',
    badge: 'Pan-India FMCG',
    subtitle: 'Area distribution rights, super stockist & city-wide FMCG FMCG network opportunities',
    btn: 'Distribution Proposal',
    color: 'from-red-700/10 to-red-500/5'
  },
  {
    id: 'EXPORT',
    icon: '🌍',
    title: 'Export',
    badge: 'International Shipments',
    subtitle: 'Importers, overseas FMCG distributors, diaspora retailers & bulk container shipments',
    btn: 'Export / Overseas Enquiry',
    color: 'from-teal-700/10 to-teal-500/5'
  },
  {
    id: 'PRIVATE_LABEL',
    icon: '🏷️',
    title: 'Private / White Label',
    badge: 'Custom Branding',
    subtitle: 'Launch Hing under your own brand with custom packaging, formulation & barcoding',
    btn: 'White Label Consultation',
    color: 'from-indigo-700/10 to-indigo-500/5'
  },
  {
    id: 'RAW_HING',
    icon: '🌿',
    title: 'Raw Hing',
    badge: 'B2B Raw Material',
    subtitle: 'Direct sourcing of raw hing paste, tears & pure resin material in wholesale kilos',
    btn: 'Raw Material Requirement',
    color: 'from-lime-700/10 to-lime-500/5'
  },
  {
    id: 'HELP_ME_CHOOSE',
    icon: '❓',
    title: 'Other Enquiry / Help Me Choose',
    badge: 'General Assistance',
    subtitle: 'Not sure which category fits your needs? Speak with our Prabhukul advisory team',
    btn: 'Help Me Choose',
    color: 'from-stone-700/10 to-stone-500/5'
  }
];

export default function ConnectPage() {
  const navigate = useNavigate();
  const location = useLocation();

  const [selectedCat, setSelectedCat] = useState(null);
  const [loading, setLoading] = useState(false);
  const [successData, setSuccessData] = useState(null);
  const [formData, setFormData] = useState({});
  const [validationErrors, setValidationErrors] = useState({});

  // Capture campaign source from URL parameters (e.g. ?source=qr_stall_delhi or ?utm_source=pamphlet)
  const [campaignSource, setCampaignSource] = useState('MASTER_QR_LANDING');

  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const src = params.get('source') || params.get('utm_source') || params.get('ref');
    if (src) setCampaignSource(src);
  }, [location.search]);

  const handleCardClick = (cat) => {
    if (cat.link) {
      navigate(cat.link);
      return;
    }
    setSelectedCat(cat);
    setSuccessData(null);
    setValidationErrors({});
    setFormData({
      source: campaignSource,
      referrerUrl: document.referrer || 'Direct QR Scan'
    });
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
    if (validationErrors[name]) {
      setValidationErrors(prev => ({ ...prev, [name]: null }));
    }
  };

  const handleMultiSelectChange = (name, val) => {
    const current = formData[name] || [];
    const updated = current.includes(val) 
      ? current.filter(i => i !== val) 
      : [...current, val];
    setFormData(prev => ({ ...prev, [name]: updated }));
  };

  const validateForm = () => {
    const errs = {};
    if (!formData.name?.trim()) errs.name = 'Please provide your full name';
    if (!formData.phone?.trim() || formData.phone.trim().length < 10) {
      errs.phone = 'Valid 10-digit mobile / WhatsApp number required';
    }
    if (selectedCat.id === 'EXPORT' && !formData.email?.trim()) {
      errs.email = 'Valid corporate email required for export trade';
    }
    if (!formData.consent) {
      errs.consent = 'Please agree to allow Prabhukul to contact you';
    }
    setValidationErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;

    setLoading(true);
    const enquiryUniqueId = `PRB-ENQ-${Date.now().toString().slice(-6)}`;
    const submissionTimestamp = new Date();

    const payload = {
      ...formData,
      enquiryId: enquiryUniqueId,
      category: selectedCat.id,
      categoryTitle: selectedCat.title,
      status: 'New',
      followUpNotes: [],
      source: campaignSource,
      submittedAtFormatted: submissionTimestamp.toLocaleString('en-IN', {
        dateStyle: 'medium',
        timeStyle: 'short'
      }),
      createdAt: serverTimestamp()
    };

    try {
      // 1. Save to Firestore Leads CRM
      await addDoc(collection(db, 'leads'), payload);

      // 2. Dispatch Serverless Notification to Auth Team (Non-blocking)
      fetch('/api/enquiry-notify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          enquiryId: enquiryUniqueId,
          categoryTitle: selectedCat.title,
          name: formData.name,
          phone: formData.phone,
          email: formData.email,
          city: formData.city,
          details: formData
        })
      }).catch(err => console.log('Notification dispatched:', err));

      setSuccessData({
        enquiryId: enquiryUniqueId,
        category: selectedCat.title,
        name: formData.name,
        phone: formData.phone
      });

    } catch (err) {
      console.error('Error submitting enquiry:', err);
      alert('Unable to connect to database. Please check your internet connection or reach us on WhatsApp.');
    } finally {
      setLoading(false);
    }
  };

  // Render individual customized category form fields
  const renderCategoryFields = () => {
    const cid = selectedCat.id;

    return (
      <div className="space-y-4">
        {/* Basic Contact Info (Universal) */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-[#5C534E] mb-1.5">
              Full Name <span className="text-[#8D1B1C]">*</span>
            </label>
            <input
              type="text"
              name="name"
              placeholder="e.g. Rajesh Sharma"
              value={formData.name || ''}
              onChange={handleChange}
              className={`w-full p-3 rounded-xl border text-sm bg-gray-50/80 outline-none transition-colors ${
                validationErrors.name ? 'border-rose-500 bg-rose-50/30' : 'border-gray-200 focus:border-[#8D1B1C]'
              }`}
            />
            {validationErrors.name && (
              <p className="text-[11px] text-rose-600 mt-1">{validationErrors.name}</p>
            )}
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-[#5C534E] mb-1.5">
              Mobile / WhatsApp <span className="text-[#8D1B1C]">*</span>
            </label>
            <input
              type="tel"
              name="phone"
              placeholder="10-digit mobile number"
              value={formData.phone || ''}
              onChange={handleChange}
              className={`w-full p-3 rounded-xl border text-sm bg-gray-50/80 outline-none transition-colors ${
                validationErrors.phone ? 'border-rose-500 bg-rose-50/30' : 'border-gray-200 focus:border-[#8D1B1C]'
              }`}
            />
            {validationErrors.phone && (
              <p className="text-[11px] text-rose-600 mt-1">{validationErrors.phone}</p>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-[#5C534E] mb-1.5">
              Email Address {cid === 'EXPORT' ? <span className="text-[#8D1B1C]">*</span> : <span className="text-gray-400 font-normal">(Optional)</span>}
            </label>
            <input
              type="email"
              name="email"
              placeholder="name@example.com"
              value={formData.email || ''}
              onChange={handleChange}
              className="w-full p-3 rounded-xl border border-gray-200 text-sm bg-gray-50/80 focus:border-[#8D1B1C] outline-none"
            />
            {validationErrors.email && (
              <p className="text-[11px] text-rose-600 mt-1">{validationErrors.email}</p>
            )}
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-[#5C534E] mb-1.5">
              City / Town <span className="text-[#8D1B1C]">*</span>
            </label>
            <input
              type="text"
              name="city"
              placeholder="e.g. Hathras, Delhi, Mumbai"
              value={formData.city || ''}
              onChange={handleChange}
              className="w-full p-3 rounded-xl border border-gray-200 text-sm bg-gray-50/80 focus:border-[#8D1B1C] outline-none"
            />
          </div>
        </div>

        {/* 2. HOME PARTNER SPECIFIC */}
        {cid === 'HOME_PARTNER' && (
          <div className="space-y-4 pt-2 border-t border-gray-100">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-[#5C534E] mb-1.5">
                Residential Society / Colony / Area
              </label>
              <input
                type="text"
                name="societyArea"
                placeholder="e.g. ATS Greens Society, Sector 50"
                value={formData.societyArea || ''}
                onChange={handleChange}
                className="w-full p-3 rounded-xl border border-gray-200 text-sm bg-gray-50/80 outline-none focus:border-[#8D1B1C]"
              />
            </div>
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-[#5C534E] mb-1.5">
                How do you plan to sell?
              </label>
              <div className="grid grid-cols-2 gap-2 text-xs">
                {['Apartment Society', 'WhatsApp Groups', 'Friends & Family', 'Local Exhibition / Stall'].map(mode => (
                  <button
                    type="button"
                    key={mode}
                    onClick={() => handleMultiSelectChange('sellingModes', mode)}
                    className={`p-2.5 rounded-xl border text-left font-medium transition-colors ${
                      (formData.sellingModes || []).includes(mode)
                        ? 'border-[#8D1B1C] bg-[#8D1B1C]/5 text-[#8D1B1C] font-bold'
                        : 'border-gray-200 text-gray-700 bg-white hover:bg-gray-50'
                    }`}
                  >
                    {(formData.sellingModes || []).includes(mode) ? '✓ ' : '+ '} {mode}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* 3. RETAILER SPECIFIC */}
        {cid === 'RETAILER' && (
          <div className="space-y-4 pt-2 border-t border-gray-100">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#5C534E] mb-1.5">
                  Shop / Store Name <span className="text-[#8D1B1C]">*</span>
                </label>
                <input
                  type="text"
                  name="businessName"
                  placeholder="e.g. Balaji Supermarket"
                  value={formData.businessName || ''}
                  onChange={handleChange}
                  className="w-full p-3 rounded-xl border border-gray-200 text-sm bg-gray-50/80 outline-none focus:border-[#8D1B1C]"
                />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#5C534E] mb-1.5">
                  Store Format
                </label>
                <select
                  name="storeType"
                  value={formData.storeType || ''}
                  onChange={handleChange}
                  className="w-full p-3 rounded-xl border border-gray-200 text-sm bg-gray-50/80 outline-none focus:border-[#8D1B1C]"
                >
                  <option value="">Select Format...</option>
                  <option value="Grocery / Kirana">Grocery / Kirana Store</option>
                  <option value="Supermarket">Supermarket / Mart</option>
                  <option value="Spices Specialist">Dry Fruits & Spices Store</option>
                  <option value="Organic Store">Organic / Ayurveda Store</option>
                </select>
              </div>
            </div>
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-[#5C534E] mb-1.5">
                Approx. Monthly Hing Requirement
              </label>
              <select
                name="quantity"
                value={formData.quantity || ''}
                onChange={handleChange}
                className="w-full p-3 rounded-xl border border-gray-200 text-sm bg-gray-50/80 outline-none focus:border-[#8D1B1C]"
              >
                <option value="">Select range...</option>
                <option value="10 - 25 boxes (Starter)">10 - 25 jars (Starter batch)</option>
                <option value="25 - 100 boxes">25 - 100 jars / month</option>
                <option value="100+ boxes (Bulk counter)">100+ jars / month</option>
              </select>
            </div>
          </div>
        )}

        {/* 4. HORECA SPECIFIC */}
        {cid === 'HORECA' && (
          <div className="space-y-4 pt-2 border-t border-gray-100">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#5C534E] mb-1.5">
                  Commercial Business Name <span className="text-[#8D1B1C]">*</span>
                </label>
                <input
                  type="text"
                  name="businessName"
                  placeholder="e.g. Royal Heritage Hotel / Caterers"
                  value={formData.businessName || ''}
                  onChange={handleChange}
                  className="w-full p-3 rounded-xl border border-gray-200 text-sm bg-gray-50/80 outline-none focus:border-[#8D1B1C]"
                />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#5C534E] mb-1.5">
                  Establishment Type
                </label>
                <select
                  name="businessType"
                  value={formData.businessType || ''}
                  onChange={handleChange}
                  className="w-full p-3 rounded-xl border border-gray-200 text-sm bg-gray-50/80 outline-none focus:border-[#8D1B1C]"
                >
                  <option value="">Select type...</option>
                  <option value="Hotel">Hotel / Resort</option>
                  <option value="Restaurant">Fine Dine / Casual Restaurant</option>
                  <option value="Catering Service">Outdoor / Wedding Catering</option>
                  <option value="Cloud Kitchen">Cloud Kitchen / QSR</option>
                  <option value="Hostel / Mess">Institutional Mess / Canteen</option>
                </select>
              </div>
            </div>
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-[#5C534E] mb-1.5">
                Monthly Hing Consumption (Kg)
              </label>
              <input
                type="text"
                name="quantity"
                placeholder="e.g. 5 Kg / 15 Kg per month"
                value={formData.quantity || ''}
                onChange={handleChange}
                className="w-full p-3 rounded-xl border border-gray-200 text-sm bg-gray-50/80 outline-none focus:border-[#8D1B1C]"
              />
            </div>
          </div>
        )}

        {/* 5. DISTRIBUTOR SPECIFIC */}
        {cid === 'DISTRIBUTOR' && (
          <div className="space-y-4 pt-2 border-t border-gray-100">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#5C534E] mb-1.5">
                  Company / Firm Name <span className="text-[#8D1B1C]">*</span>
                </label>
                <input
                  type="text"
                  name="businessName"
                  placeholder="e.g. Apex FMCG Distributors"
                  value={formData.businessName || ''}
                  onChange={handleChange}
                  className="w-full p-3 rounded-xl border border-gray-200 text-sm bg-gray-50/80 outline-none focus:border-[#8D1B1C]"
                />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#5C534E] mb-1.5">
                  Target Territory / District
                </label>
                <input
                  type="text"
                  name="state"
                  placeholder="e.g. Lucknow & Kanpur Districts"
                  value={formData.state || ''}
                  onChange={handleChange}
                  className="w-full p-3 rounded-xl border border-gray-200 text-sm bg-gray-50/80 outline-none focus:border-[#8D1B1C]"
                />
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#5C534E] mb-1.5">
                  Retail Outlets Currently Served
                </label>
                <input
                  type="text"
                  name="retailersCount"
                  placeholder="e.g. 250+ Kirana & FMCG shops"
                  value={formData.retailersCount || ''}
                  onChange={handleChange}
                  className="w-full p-3 rounded-xl border border-gray-200 text-sm bg-gray-50/80 outline-none focus:border-[#8D1B1C]"
                />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#5C534E] mb-1.5">
                  Existing Brands Distributed
                </label>
                <input
                  type="text"
                  name="existingBrands"
                  placeholder="e.g. Spices, Tea, Oil brands"
                  value={formData.existingBrands || ''}
                  onChange={handleChange}
                  className="w-full p-3 rounded-xl border border-gray-200 text-sm bg-gray-50/80 outline-none focus:border-[#8D1B1C]"
                />
              </div>
            </div>
          </div>
        )}

        {/* 6. EXPORT SPECIFIC */}
        {cid === 'EXPORT' && (
          <div className="space-y-4 pt-2 border-t border-gray-100">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#5C534E] mb-1.5">
                  Overseas Company Name <span className="text-[#8D1B1C]">*</span>
                </label>
                <input
                  type="text"
                  name="businessName"
                  placeholder="e.g. Global Foods Trading LLC"
                  value={formData.businessName || ''}
                  onChange={handleChange}
                  className="w-full p-3 rounded-xl border border-gray-200 text-sm bg-gray-50/80 outline-none focus:border-[#8D1B1C]"
                />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#5C534E] mb-1.5">
                  Destination Country <span className="text-[#8D1B1C]">*</span>
                </label>
                <input
                  type="text"
                  name="country"
                  placeholder="e.g. UAE, USA, UK, Singapore"
                  value={formData.country || ''}
                  onChange={handleChange}
                  className="w-full p-3 rounded-xl border border-gray-200 text-sm bg-gray-50/80 outline-none focus:border-[#8D1B1C]"
                />
              </div>
            </div>
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-[#5C534E] mb-1.5">
                Target Volume & Products
              </label>
              <textarea
                name="requirement"
                rows="2"
                placeholder="Mention expected batch volume (e.g. LCL pallet / 20ft container) and packaging specifications."
                value={formData.requirement || ''}
                onChange={handleChange}
                className="w-full p-3 rounded-xl border border-gray-200 text-sm bg-gray-50/80 outline-none focus:border-[#8D1B1C]"
              />
            </div>
          </div>
        )}

        {/* 7. PRIVATE LABEL SPECIFIC */}
        {cid === 'PRIVATE_LABEL' && (
          <div className="space-y-4 pt-2 border-t border-gray-100">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#5C534E] mb-1.5">
                  Your Brand / Company Name <span className="text-[#8D1B1C]">*</span>
                </label>
                <input
                  type="text"
                  name="businessName"
                  placeholder="e.g. Swad Spices"
                  value={formData.businessName || ''}
                  onChange={handleChange}
                  className="w-full p-3 rounded-xl border border-gray-200 text-sm bg-gray-50/80 outline-none focus:border-[#8D1B1C]"
                />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#5C534E] mb-1.5">
                  Preferred Packaging Sizes
                </label>
                <input
                  type="text"
                  name="packSizes"
                  placeholder="e.g. 50g bottles, 100g pouches"
                  value={formData.packSizes || ''}
                  onChange={handleChange}
                  className="w-full p-3 rounded-xl border border-gray-200 text-sm bg-gray-50/80 outline-none focus:border-[#8D1B1C]"
                />
              </div>
            </div>
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-[#5C534E] mb-1.5">
                Batch Quantity & Timeline
              </label>
              <input
                type="text"
                name="quantity"
                placeholder="e.g. 2,000 jars ready by Diwali"
                value={formData.quantity || ''}
                onChange={handleChange}
                className="w-full p-3 rounded-xl border border-gray-200 text-sm bg-gray-50/80 outline-none focus:border-[#8D1B1C]"
              />
            </div>
          </div>
        )}

        {/* 8. RAW HING / WHOLESALE / HELP ME CHOOSE (General Requirement textarea) */}
        {['RAW_HING', 'WHOLESALE', 'HELP_ME_CHOOSE'].includes(cid) && (
          <div className="space-y-4 pt-2 border-t border-gray-100">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-[#5C534E] mb-1.5">
                Business / Firm Name {cid !== 'HELP_ME_CHOOSE' && <span className="text-[#8D1B1C]">*</span>}
              </label>
              <input
                type="text"
                name="businessName"
                placeholder="e.g. Shree Traders"
                value={formData.businessName || ''}
                onChange={handleChange}
                className="w-full p-3 rounded-xl border border-gray-200 text-sm bg-gray-50/80 outline-none focus:border-[#8D1B1C]"
              />
            </div>
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-[#5C534E] mb-1.5">
                Requirement Details & Approx Quantity
              </label>
              <textarea
                name="requirement"
                rows="3"
                placeholder="Specify hing grade, raw material form (dana/powder/lump), quantity in Kgs, or your specific questions."
                value={formData.requirement || ''}
                onChange={handleChange}
                className="w-full p-3 rounded-xl border border-gray-200 text-sm bg-gray-50/80 outline-none focus:border-[#8D1B1C]"
              />
            </div>
          </div>
        )}

        {/* Consent Checkbox */}
        <div className="pt-2">
          <label className="flex items-start gap-2.5 cursor-pointer">
            <input
              type="checkbox"
              name="consent"
              checked={formData.consent || false}
              onChange={handleChange}
              className="mt-1 w-4 h-4 text-[#8D1B1C] rounded border-gray-300 focus:ring-0 cursor-pointer"
            />
            <span className="text-xs text-gray-600 leading-relaxed">
              I agree to receive authentic product details and commercial pricing quotes from Prabhukul®️ via WhatsApp or call. No spam guaranteed.
            </span>
          </label>
          {validationErrors.consent && (
            <p className="text-[11px] text-rose-600 mt-1">{validationErrors.consent}</p>
          )}
        </div>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-[#F8F3EA] py-10 px-4 sm:px-6">
      
      {/* Top Banner for Home Customers */}
      <div className="max-w-5xl mx-auto mb-10 bg-[#8D1B1C] text-white p-4 sm:p-5 rounded-2xl flex flex-col sm:flex-row items-center justify-between gap-4 shadow-xl border border-[#E6B747]/40 relative overflow-hidden">
        <div className="absolute -right-10 -bottom-10 w-40 h-40 bg-white/5 rounded-full blur-xl pointer-events-none" />
        <div className="flex items-center gap-3.5 text-center sm:text-left z-10">
          <div className="w-12 h-12 rounded-xl bg-white/10 flex items-center justify-center text-2xl shrink-0 border border-white/15">
            🛒
          </div>
          <div>
            <p className="font-bold text-sm sm:text-base text-[#FAF6F0]">Looking to Buy Hing for Family & Kitchen Use?</p>
            <p className="text-xs text-[#E6B747] mt-0.5">Explore our online retail store & doorstep delivery across India</p>
          </div>
        </div>
        <button
          onClick={() => navigate('/home')}
          className="bg-[#E6B747] hover:bg-[#d4a638] text-[#2D0B0C] px-6 py-3 rounded-xl font-bold text-xs uppercase tracking-wider transition-all shrink-0 flex items-center gap-2 shadow-md hover:scale-105 active:scale-95 z-10"
        >
          <span>Explore Full Store</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>

      {/* Main Page Header */}
      <div className="max-w-3xl mx-auto text-center mb-10">
        <div className="inline-flex items-center gap-1.5 bg-[#8D1B1C]/10 text-[#8D1B1C] px-3.5 py-1 rounded-full text-[11px] font-bold tracking-widest uppercase mb-3 border border-[#8D1B1C]/20">
          <Sparkles className="w-3.5 h-3.5 text-[#C8922A]" /> Master Connection Portal
        </div>
        <h1 className="font-serif text-3xl sm:text-5xl font-extrabold text-[#2D0B0C] tracking-tight">
          WELCOME TO PRABHUKUL®️
        </h1>
        <p className="text-sm sm:text-base text-[#C8922A] font-semibold mt-2 tracking-wide uppercase">
          Authentic Hing from Hathras, Uttar Pradesh
        </p>
        <p className="text-xs sm:text-sm text-gray-600 mt-2 max-w-xl mx-auto">
          How would you like to connect with us? Select your requirement below to get direct partner pricing, retail supply, or bulk export quotations.
        </p>
      </div>

      {/* 10 Clickable Category Cards Grid */}
      <div className="max-w-5xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-4">
        {CATEGORIES.map((cat, idx) => (
          <div
            key={cat.id}
            onClick={() => handleCardClick(cat)}
            className={`group bg-white p-5 sm:p-6 rounded-2xl shadow-sm border border-[#E8DDD0] hover:shadow-lg hover:border-[#D4A64A] transition-all duration-200 cursor-pointer flex flex-col justify-between relative overflow-hidden bg-gradient-to-br ${cat.color}`}
          >
            <div>
              <div className="flex items-start justify-between gap-3 mb-3">
                <div className="flex items-center gap-3">
                  <span className="text-3xl sm:text-4xl w-14 h-14 rounded-2xl bg-white shadow-sm border border-[#E8DDD0] flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
                    {cat.icon}
                  </span>
                  <div>
                    <span className="text-[10px] font-bold tracking-wider uppercase px-2 py-0.5 rounded-full bg-[#FAF6F0] text-[#8D1B1C] border border-[#E8DDD0]">
                      {cat.badge}
                    </span>
                    <h3 className="font-serif text-lg sm:text-xl font-bold text-[#2D0B0C] mt-1 group-hover:text-[#8D1B1C] transition-colors">
                      {idx + 1}. {cat.title}
                    </h3>
                  </div>
                </div>
              </div>
              <p className="text-xs sm:text-[13px] text-gray-600 leading-relaxed pl-1">
                {cat.subtitle}
              </p>
            </div>

            <div className="mt-5 pt-3 border-t border-gray-100 flex items-center justify-between">
              <span className="text-xs font-bold text-[#8D1B1C] group-hover:translate-x-1 transition-transform flex items-center gap-1.5">
                {cat.btn} <ArrowRight className="w-3.5 h-3.5" />
              </span>
              <span className="w-7 h-7 rounded-full bg-[#FAF6F0] group-hover:bg-[#8D1B1C] group-hover:text-white text-[#8D1B1C] flex items-center justify-center transition-colors">
                <ChevronRight className="w-4 h-4" />
              </span>
            </div>
          </div>
        ))}
      </div>

      {/* Trust & Heritage Bottom Bar */}
      <div className="max-w-4xl mx-auto mt-16 text-center border-t border-[#D4A64A]/30 pt-10">
        <h4 className="font-serif text-xl font-bold text-[#2D0B0C] mb-4">
          Why Partner with Prabhukul®️?
        </h4>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs text-gray-700 font-semibold">
          <div className="bg-white/80 p-3 rounded-xl border border-[#E8DDD0]">
            ✔️ 40+ Years Hing Heritage
          </div>
          <div className="bg-white/80 p-3 rounded-xl border border-[#E8DDD0]">
            ✔️ Hathras, UP Manufacturing
          </div>
          <div className="bg-white/80 p-3 rounded-xl border border-[#E8DDD0]">
            ✔️ ISO & Lab Tested Purity
          </div>
          <div className="bg-white/80 p-3 rounded-xl border border-[#E8DDD0]">
            ✔️ Direct Commercial Terms
          </div>
        </div>
      </div>

      {/* Production Structured Enquiry Modal */}
      {selectedCat && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-3 sm:p-4 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-white rounded-3xl w-full max-w-xl overflow-hidden shadow-2xl border border-white/20 animate-in zoom-in-95 duration-200 flex flex-col max-h-[90vh]">
            
            {/* Modal Header */}
            <div className="bg-[#8D1B1C] p-5 text-white flex items-center justify-between shrink-0">
              <div className="flex items-center gap-3">
                <span className="text-3xl">{selectedCat.icon}</span>
                <div>
                  <h3 className="font-serif text-lg sm:text-xl font-bold">
                    {selectedCat.title}
                  </h3>
                  <p className="text-xs text-[#E6B747] font-medium tracking-wide">
                    {selectedCat.badge} • Direct Enquiry
                  </p>
                </div>
              </div>
              <button
                onClick={() => setSelectedCat(null)}
                className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-white/80 hover:text-white transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-6 overflow-y-auto flex-1">
              {successData ? (
                <div className="text-center py-8">
                  <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto mb-4">
                    <CheckCircle className="w-8 h-8" />
                  </div>
                  <h4 className="font-serif text-2xl font-bold text-[#2D0B0C] mb-2">
                    Enquiry Registered Successfully!
                  </h4>
                  <p className="text-xs text-gray-500 mb-4">
                    Reference ID: <span className="font-mono font-bold text-[#8D1B1C]">{successData.enquiryId}</span>
                  </p>
                  <p className="text-xs text-gray-600 max-w-sm mx-auto leading-relaxed">
                    Thank you, <span className="font-bold">{successData.name}</span>. Our dedicated {successData.category} commercial team has received your submission and will connect with you via WhatsApp / Call shortly.
                  </p>
                  <div className="mt-6 flex flex-col sm:flex-row gap-2 justify-center">
                    <button
                      onClick={() => setSelectedCat(null)}
                      className="px-6 py-2.5 bg-[#8D1B1C] text-white rounded-xl text-xs font-bold hover:bg-[#6c1415] transition-colors"
                    >
                      Done / Close
                    </button>
                    <a
                      href={`https://wa.me/919876543210?text=${encodeURIComponent(`Namaste, I submitted enquiry ${successData.enquiryId} for ${successData.category}.`)}`}
                      target="_blank"
                      rel="noreferrer"
                      className="px-6 py-2.5 bg-emerald-600 text-white rounded-xl text-xs font-bold hover:bg-emerald-700 transition-colors flex items-center justify-center gap-1.5"
                    >
                      <MessageSquare className="w-4 h-4" /> Chat on WhatsApp
                    </a>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-4">
                  {renderCategoryFields()}

                  <div className="pt-4">
                    <button
                      type="submit"
                      disabled={loading}
                      className="w-full bg-[#8D1B1C] hover:bg-[#6c1415] text-[#FAF6F0] py-3.5 rounded-xl font-bold text-sm tracking-wider uppercase transition-all shadow-md flex items-center justify-center gap-2 disabled:opacity-50"
                    >
                      {loading ? (
                        <span>Registering Enquiry...</span>
                      ) : (
                        <>
                          <span>Submit Official Enquiry</span>
                          <ArrowRight className="w-4 h-4" />
                        </>
                      )}
                    </button>
                    <p className="text-[11px] text-gray-400 text-center mt-2 flex items-center justify-center gap-1">
                      <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                      Encrypted SSL transmission • Direct Hathras Factory Contact
                    </p>
                  </div>
                </form>
              )}
            </div>

          </div>
        </div>
      )}

    </div>
  );
}
