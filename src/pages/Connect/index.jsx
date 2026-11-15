import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { db } from '../../services/firebase';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { calculateLeadScoreAndPriority } from '../../services/leadScoring';
import { getAdminSettings } from '../../services/db';
import { 
  X, CheckCircle, ArrowRight, ShieldCheck, Phone, Mail, 
  MessageSquare, Sparkles, Building2, Store, Truck, Globe, 
  HelpCircle, ChevronRight, Check, AlertCircle, ShoppingBag,
  Info, Clock, Award, Languages
} from 'lucide-react';
import { formTranslations, translateText } from '../../data/connectTranslations';

// Approved Prabhukul Hing Products & Specifications
const APPROVED_PRODUCTS = [
  'Super Compound Hing (Powder)',
  'Special Bandhani Hing (Lump / Dana)',
  'Dana Hing (Granular Bold Aroma)',
  'Kabuli Khada Raw Hing',
  'Hing Digestive Churan / Goli',
  'Artisanal Mukhwas & Mouth Freshener',
  'Hing Achar & Pickles',
  'Premium Gift & Family Combos'
];

const PACK_SIZES = [
  '10g Travel Jar',
  '25g Kitchen Pack',
  '50g Standard Jar',
  '100g Value Pack',
  '200g / 500g Bulk Jar',
  '1 Kg Wholesale Bag',
  '5 Kg / 10 Kg Commercial Bag',
  'Custom Private Label Packaging'
];

const CATEGORIES = [
  {
    id: 'HOME_CUSTOMER',
    icon: '🛒',
    title: 'Home Use / Shop Products',
    badge: 'Direct Retail',
    subtitle: 'Pure Hing, Digestives, Mukhwas & Combos for family cooking with zero delivery friction',
    btn: 'Shop Online Store',
    link: '/shop',
    color: 'from-amber-700/10 to-amber-500/5'
  },
  {
    id: 'HOME_PARTNER',
    icon: '🤝',
    title: 'Home Partner',
    badge: 'Zero Investment Reselling',
    subtitle: 'Sell authentic Prabhukul hing in your apartment society, WhatsApp groups & personal network',
    btn: 'Apply as Home Partner',
    color: 'from-emerald-700/10 to-emerald-500/5'
  },
  {
    id: 'RETAILER',
    icon: '🏪',
    title: 'Retailer',
    badge: 'Store Counter Supply',
    subtitle: 'Kirana stores, supermarkets, organic grocery outlets & FMCG retail shops',
    btn: 'Retailer Supply Enquiry',
    color: 'from-blue-700/10 to-blue-500/5'
  },
  {
    id: 'HORECA',
    icon: '🍽️',
    title: 'HoReCa',
    badge: 'Commercial Kitchens',
    subtitle: 'Hotels, Restaurants, Commercial Caterers, Cloud Kitchens & Banquet operators',
    btn: 'HoReCa Bulk Supply Enquiry',
    color: 'from-orange-700/10 to-orange-500/5'
  },
  {
    id: 'WHOLESALE_BULK',
    icon: '📦',
    title: 'Wholesale / Bulk Buyer',
    badge: 'Mandi & Institutional',
    subtitle: 'Wholesalers, bulk traders, institutional purchasers & large commercial batch procurement',
    btn: 'Wholesale / Bulk Enquiry',
    color: 'from-purple-700/10 to-purple-500/5'
  },
  {
    id: 'DISTRIBUTOR_SUPER_STOCKIST',
    icon: '🚚',
    title: 'Distributor / Super Stockist',
    badge: 'Pan-India FMCG Rights',
    subtitle: 'District & state distribution rights, super stockist infrastructure & city FMCG supply chains',
    btn: 'Distributor Application',
    color: 'from-red-700/10 to-red-500/5'
  },
  {
    id: 'EXPORT',
    icon: '🌍',
    title: 'Export',
    badge: 'Overseas Importers',
    subtitle: 'International buyers, diaspora grocery chains, foreign distributors & container shipments',
    btn: 'Export / Overseas Enquiry',
    color: 'from-teal-700/10 to-teal-500/5'
  },
  {
    id: 'PRIVATE_LABEL',
    icon: '🏷️',
    title: 'Private / White Label',
    badge: 'Own-Brand Contract Pack',
    subtitle: 'Sell Hing under your own brand with custom packaging, formulation, barcodes & FSSAI guidance',
    btn: 'White Label Consultation',
    color: 'from-indigo-700/10 to-indigo-500/5'
  },
  {
    id: 'RAW_HING',
    icon: '🌿',
    title: 'Raw Hing / Raw Material',
    badge: 'Industrial Raw Supply',
    subtitle: 'Direct sourcing of raw hing paste, tears, tears resin & pure material in bulk kilos',
    btn: 'Raw Material Requirement',
    color: 'from-lime-700/10 to-lime-500/5'
  },
  {
    id: 'GENERAL_ENQUIRY',
    icon: '❓',
    title: 'Other / Help Me Choose',
    badge: 'General Advisory',
    subtitle: 'Unsure which category fits your needs? Share your requirement with Prabhukul specialists',
    btn: 'Connect for Guidance',
    color: 'from-stone-700/10 to-stone-500/5'
  }
];

export default function ConnectPage() {
  const navigate = useNavigate();
  const location = useLocation();

  const [selectedCat, setSelectedCat] = useState(null);
  const [formLang, setFormLang] = useState('hi'); // Default Hindi
  const [showLangDropdown, setShowLangDropdown] = useState(false);
  const [loading, setLoading] = useState(false);
  const [successData, setSuccessData] = useState(null);
  const [formData, setFormData] = useState({});
  const [validationErrors, setValidationErrors] = useState({});

  const t = formTranslations[formLang] || formTranslations.hi || {};
  const tr = (str) => translateText(str, formLang);

  // Language options
  const languageOptions = [
    { code: 'hi', label: 'हिन्दी (Hindi)' },
    { code: 'en', label: 'English' },
    { code: 'gu', label: 'ગુજરાતી (Gujarati)' },
    { code: 'mr', label: 'मराठी (Marathi)' },
    { code: 'bn', label: 'বাংলা (Bengali)' },
    { code: 'ta', label: 'தமிழ் (Tamil)' },
    { code: 'te', label: 'తెలుగు (Telugu)' },
    { code: 'kn', label: 'ಕನ್ನಡ (Kannada)' },
    { code: 'pa', label: 'ਪੰਜਾਬੀ (Punjabi)' },
    { code: 'ur', label: 'اردو (Urdu)' },
  ];

  const handleSelectLanguage = (code) => {
    setFormLang(code);
    setShowLangDropdown(false);

    // Apply Google Translate to entire page if available
    try {
      if (code === 'en') {
        // Reset translate cookie
        document.cookie = 'googtrans=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;';
        document.cookie = 'googtrans=; expires=Thu, 01 Jan 1970 00:00:00 UTC; domain=' + window.location.hostname + '; path=/;';
      } else {
        document.cookie = `googtrans=/en/${code}; path=/;`;
        document.cookie = `googtrans=/en/${code}; domain=` + window.location.hostname + '; path=/;';
      }

      const selectEl = document.querySelector('.goog-te-combo');
      if (selectEl) {
        selectEl.value = code;
        selectEl.dispatchEvent(new Event('change'));
      }
    } catch (e) {
      console.log('Translate error:', e);
    }
  };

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
    // Preserve common fields if changing category
    setFormData(prev => ({
      name: prev.name || '',
      phone: prev.phone || '',
      email: prev.email || '',
      city: prev.city || '',
      state: prev.state || '',
      country: prev.country || 'India',
      source: campaignSource,
      referrerUrl: document.referrer || 'Direct QR Scan',
      consent: true
    }));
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

  const handleMultiSelect = (fieldName, item) => {
    const current = formData[fieldName] || [];
    const updated = current.includes(item)
      ? current.filter(i => i !== item)
      : [...current, item];
    setFormData(prev => ({ ...prev, [fieldName]: updated }));
  };

  const validateForm = () => {
    const errs = {};
    if (!formData.name?.trim()) errs.name = 'Full name is required';
    if (!formData.phone?.trim() || formData.phone.trim().replace(/[^0-9]/g, '').length < 10) {
      errs.phone = 'Valid 10-digit mobile / WhatsApp number required';
    }
    if (selectedCat.id === 'EXPORT' && !formData.email?.trim()) {
      errs.email = 'Corporate business email is required for export trade';
    }
    if (!formData.consent) {
      errs.consent = 'Please agree to allow Prabhukul to connect regarding this enquiry';
    }
    setValidationErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;

    setLoading(true);
    const uniqueLeadId = `PRB-LEAD-${Date.now().toString().slice(-6)}`;
    const submissionTime = new Date();

    // Run qualification scoring engine
    const scoreData = calculateLeadScoreAndPriority(selectedCat.id, formData);

    const payload = {
      ...formData,
      enquiryId: uniqueLeadId,
      category: selectedCat.id,
      categoryTitle: selectedCat.title,
      leadScore: scoreData.score,
      leadPriority: scoreData.priority,
      scoringReasons: scoreData.reasons,
      status: 'New',
      assignedTo: 'Unassigned',
      followUpNotes: [],
      source: campaignSource,
      submittedAtFormatted: submissionTime.toLocaleString('en-IN', {
        dateStyle: 'medium',
        timeStyle: 'short'
      }),
      createdAt: serverTimestamp()
    };

    try {
      // 1. Save to central Firestore CRM
      await addDoc(collection(db, 'leads'), payload);

      // 2. Dispatch Serverless notification
      const settings = getAdminSettings() || {};
      fetch('/api/enquiry-notify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: 'ENQUIRY',
          enquiryId: uniqueLeadId,
          categoryTitle: selectedCat.title,
          leadPriority: scoreData.priority,
          name: formData.name,
          phone: formData.phone,
          email: formData.email,
          city: formData.city,
          details: formData,
          adminAlertPhone: settings.adminAlertPhone || ''
        })
      }).catch(err => console.log('Notification dispatched:', err));

      setSuccessData({
        enquiryId: uniqueLeadId,
        category: selectedCat.title,
        name: formData.name,
        phone: formData.phone,
        priority: scoreData.priority
      });

    } catch (err) {
      console.error('Error submitting enquiry:', err);
      alert('Network issue. Please try again or reach us directly on WhatsApp.');
    } finally {
      setLoading(false);
    }
  };

  // Render Category Specific Form Fields
  const renderCategoryFields = () => {
    const cid = selectedCat.id;

    return (
      <div className="space-y-4">
        {/* Universal Contact Block */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-[#5C534E] mb-1">
              {t.fullName} <span className="text-[#8D1B1C]">*</span>
            </label>
            <input
              type="text"
              name="name"
              placeholder={t.fullNamePlaceholder}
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
            <label className="block text-xs font-bold uppercase tracking-wider text-[#5C534E] mb-1">
              {t.mobile} <span className="text-[#8D1B1C]">*</span>
            </label>
            <input
              type="tel"
              name="phone"
              placeholder={t.mobilePlaceholder}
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

        {/* Business Name if not Home Partner or General */}
        {cid !== 'HOME_PARTNER' && cid !== 'GENERAL_ENQUIRY' && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-[#5C534E] mb-1">
                {t.businessName} <span className="text-[#8D1B1C]">*</span>
              </label>
              <input
                type="text"
                name="businessName"
                placeholder={t.businessNamePlaceholder}
                value={formData.businessName || ''}
                onChange={handleChange}
                className="w-full p-3 rounded-xl border border-gray-200 text-sm bg-gray-50/80 focus:border-[#8D1B1C] outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-[#5C534E] mb-1">
                {t.designation}
              </label>
              <input
                type="text"
                name="designation"
                placeholder={t.designationPlaceholder}
                value={formData.designation || ''}
                onChange={handleChange}
                className="w-full p-3 rounded-xl border border-gray-200 text-sm bg-gray-50/80 focus:border-[#8D1B1C] outline-none"
              />
            </div>
          </div>
        )}

        {/* Location Block */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-[#5C534E] mb-1">
              {t.city} <span className="text-[#8D1B1C]">*</span>
            </label>
            <input
              type="text"
              name="city"
              placeholder={t.cityPlaceholder}
              value={formData.city || ''}
              onChange={handleChange}
              className="w-full p-3 rounded-xl border border-gray-200 text-sm bg-gray-50/80 focus:border-[#8D1B1C] outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-[#5C534E] mb-1">{tr("State / Region")}</label>
            <input
              type="text"
              name="state"
              placeholder="e.g. Uttar Pradesh"
              value={formData.state || ''}
              onChange={handleChange}
              className="w-full p-3 rounded-xl border border-gray-200 text-sm bg-gray-50/80 focus:border-[#8D1B1C] outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-[#5C534E] mb-1">
              {cid === 'EXPORT' ? 'Country *' : t.pinCountry}
            </label>
            <input
              type="text"
              name="country"
              placeholder={cid === 'EXPORT' ? 'e.g. UAE / USA' : t.pinCountryPlaceholder}
              value={formData.country || ''}
              onChange={handleChange}
              className="w-full p-3 rounded-xl border border-gray-200 text-sm bg-gray-50/80 focus:border-[#8D1B1C] outline-none"
            />
          </div>
        </div>

        {/* Email Address */}
        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-[#5C534E] mb-1">
            {t.email} {cid === 'EXPORT' ? <span className="text-[#8D1B1C]">*</span> : <span className="text-gray-400 font-normal">{t.optional}</span>}
          </label>
          <input
            type="email"
            name="email"
            placeholder={t.emailPlaceholder}
            value={formData.email || ''}
            onChange={handleChange}
            className="w-full p-3 rounded-xl border border-gray-200 text-sm bg-gray-50/80 focus:border-[#8D1B1C] outline-none"
          />
          {validationErrors.email && (
            <p className="text-[11px] text-rose-600 mt-1">{validationErrors.email}</p>
          )}
        </div>

        {/* B. HOME PARTNER SPECIFIC */}
        {cid === 'HOME_PARTNER' && (
          <div className="space-y-4 pt-3 border-t border-gray-100">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#5C534E] mb-1">{tr("Society / Locality")}</label>
                <input
                  type="text"
                  name="societyArea"
                  placeholder="e.g. ATS Greens / Sector 62 / City Center"
                  value={formData.societyArea || ''}
                  onChange={handleChange}
                  className="w-full p-3 rounded-xl border border-gray-200 text-sm bg-gray-50/80 outline-none focus:border-[#8D1B1C]"
                />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#5C534E] mb-1">{tr("Primary Language for Communication")}</label>
                <select
                  name="language"
                  value={formData.language || ''}
                  onChange={handleChange}
                  className="w-full p-3 rounded-xl border border-gray-200 text-sm bg-gray-50/80 outline-none focus:border-[#8D1B1C]"
                >
                  <option value="">{tr("Select language...")}</option>
                  <option value="Hindi">{tr("Hindi (हिंदी)")}</option>
                  <option value="English">{tr("English")}</option>
                  <option value="Hinglish / Both">{tr("Hindi + English")}</option>
                  <option value="Gujarati">{tr("Gujarati")}</option>
                  <option value="Marathi">{tr("Marathi")}</option>
                  <option value="Bengali">{tr("Bengali")}</option>
                  <option value="Other">{tr("Other Regional Language")}</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#5C534E] mb-1">{tr("Prior Selling Experience?")} <span className="text-[#8D1B1C]">*</span></label>
                <select
                  name="priorSelling"
                  value={formData.priorSelling || ''}
                  onChange={handleChange}
                  className="w-full p-3 rounded-xl border border-gray-200 text-sm bg-gray-50/80 outline-none focus:border-[#8D1B1C]"
                >
                  <option value="">{tr("Select...")}</option>
                  <option value="Yes">{tr("Yes, have experience in reselling / direct sales")}</option>
                  <option value="No">{tr("No prior experience, excited to learn")}</option>
                </select>
              </div>

              {formData.priorSelling === 'Yes' && (
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-[#5C534E] mb-1">{tr("What products/brands sold previously?")}</label>
                  <input
                    type="text"
                    name="priorBrands"
                    placeholder="e.g. Tupperware, Oriflame, Spices, Apparel, etc."
                    value={formData.priorBrands || ''}
                    onChange={handleChange}
                    className="w-full p-3 rounded-xl border border-gray-200 text-sm bg-gray-50/80 outline-none focus:border-[#8D1B1C]"
                  />
                </div>
              )}
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-[#5C534E] mb-1">{tr("Where will you sell? (Select all that apply)")}</label>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 text-xs">
                {['Apartment Society', 'Friends & Family', 'WhatsApp Groups', 'Social Media', 'Exhibitions / Stalls', 'Other'].map(opt => (
                  <button
                    type="button"
                    key={opt}
                    onClick={() => handleMultiSelect('sellingChannels', opt)}
                    className={`p-2.5 rounded-xl border text-left font-medium transition-all ${
                      (formData.sellingChannels || []).includes(opt)
                        ? 'border-[#8D1B1C] bg-[#8D1B1C]/5 text-[#8D1B1C] font-bold shadow-sm'
                        : 'border-gray-200 text-gray-700 bg-white hover:bg-gray-50'
                    }`}
                  >
                    {(formData.sellingChannels || []).includes(opt) ? '✓ ' : '+ '} {opt}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#5C534E] mb-1">{tr("Reachable Network")} <span className="text-[#8D1B1C]">*</span></label>
                <select
                  name="reachableNetwork"
                  value={formData.reachableNetwork || ''}
                  onChange={handleChange}
                  className="w-full p-3 rounded-xl border border-gray-200 text-xs bg-gray-50/80 outline-none"
                >
                  <option value="">{tr("Select size...")}</option>
                  <option value="Below 20">{tr("Below 20 contacts")}</option>
                  <option value="20–50">{tr("20–50 contacts")}</option>
                  <option value="51–100">{tr("51–100 contacts")}</option>
                  <option value="100+">{tr("100+ contacts")}</option>
                  <option value="Not sure">{tr("Not sure")}</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#5C534E] mb-1">{tr("Time Available Weekly")} <span className="text-[#8D1B1C]">*</span></label>
                <select
                  name="timeWeekly"
                  value={formData.timeWeekly || ''}
                  onChange={handleChange}
                  className="w-full p-3 rounded-xl border border-gray-200 text-xs bg-gray-50/80 outline-none"
                >
                  <option value="">{tr("Select hours...")}</option>
                  <option value="Below 3 hours">{tr("Below 3 hrs / week")}</option>
                  <option value="3–5 hours">{tr("3–5 hrs / week")}</option>
                  <option value="6–10 hours">{tr("6–10 hrs / week")}</option>
                  <option value="10+ hours">{tr("10+ hrs / week")}</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#5C534E] mb-1">{tr("Preferred Model")} <span className="text-[#8D1B1C]">*</span></label>
                <select
                  name="preferredModel"
                  value={formData.preferredModel || ''}
                  onChange={handleChange}
                  className="w-full p-3 rounded-xl border border-gray-200 text-xs bg-gray-50/80 outline-none"
                >
                  <option value="">{tr("Select model...")}</option>
                  <option value="Refer customers">{tr("Refer customers (Earn margin on orders)")}</option>
                  <option value="Buy approved stock and resell">{tr("Buy approved stock & resell directly")}</option>
                  <option value="Need guidance">{tr("Need guidance from Prabhukul team")}</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#5C534E] mb-1">{tr("Expected Monthly Sales Target (Optional)")}</label>
                <select
                  name="salesTarget"
                  value={formData.salesTarget || ''}
                  onChange={handleChange}
                  className="w-full p-3 rounded-xl border border-gray-200 text-xs bg-gray-50/80 outline-none"
                >
                  <option value="">{tr("Select expected target...")}</option>
                  <option value="Below ₹5k">{tr("Below ₹5,000")}</option>
                  <option value="₹5–15k">{tr("₹5,000 – ₹15,000")}</option>
                  <option value="₹15–30k">{tr("₹15,000 – ₹30,000")}</option>
                  <option value="Above ₹30k">{tr("Above ₹30,000")}</option>
                  <option value="Undecided">{tr("Undecided / Flexible")}</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#5C534E] mb-1">{tr("Motivation / What made you choose Prabhukul?")}</label>
                <input
                  type="text"
                  name="motivation"
                  placeholder="e.g. Love pure hing, want side income, recommend to society..."
                  value={formData.motivation || ''}
                  onChange={handleChange}
                  className="w-full p-3 rounded-xl border border-gray-200 text-xs bg-gray-50/80 outline-none"
                />
              </div>
            </div>
          </div>
        )}

        {/* C. RETAILER SPECIFIC */}
        {cid === 'RETAILER' && (
          <div className="space-y-4 pt-3 border-t border-gray-100">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#5C534E] mb-1">{tr("Shop Type")} <span className="text-[#8D1B1C]">*</span></label>
                <select
                  name="shopType"
                  value={formData.shopType || ''}
                  onChange={handleChange}
                  className="w-full p-3 rounded-xl border border-gray-200 text-xs bg-gray-50/80 outline-none"
                >
                  <option value="">{tr("Select type...")}</option>
                  <option value="Kirana / Grocery">{tr("Kirana / Grocery Store")}</option>
                  <option value="Supermarket / Mart">{tr("Supermarket / Mart")}</option>
                  <option value="Spices Specialist">{tr("Dry Fruits & Food Specialties Store")}</option>
                  <option value="Organic / Wellness Store">{tr("Organic & Natural Store")}</option>
                  <option value="General Store">{tr("General Merchant Store")}</option>
                  <option value="Other">{tr("Other Retail Counter")}</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#5C534E] mb-1">{tr("Years Operating")} <span className="text-[#8D1B1C]">*</span></label>
                <select
                  name="yearsOperating"
                  value={formData.yearsOperating || ''}
                  onChange={handleChange}
                  className="w-full p-3 rounded-xl border border-gray-200 text-xs bg-gray-50/80 outline-none"
                >
                  <option value="">{tr("Select experience...")}</option>
                  <option value="Under 1 year">{tr("Under 1 year (New shop)")}</option>
                  <option value="1–3 years">{tr("1–3 years")}</option>
                  <option value="3–10 years">{tr("3–10 years")}</option>
                  <option value="10+ years">{tr("10+ years established")}</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#5C534E] mb-1">{tr("Currently Sell Hing?")} <span className="text-[#8D1B1C]">*</span></label>
                <select
                  name="sellsHingNow"
                  value={formData.sellsHingNow || ''}
                  onChange={handleChange}
                  className="w-full p-3 rounded-xl border border-gray-200 text-xs bg-gray-50/80 outline-none"
                >
                  <option value="">{tr("Select...")}</option>
                  <option value="Yes">{tr("Yes, actively sell Hing brands")}</option>
                  <option value="No">{tr("No, want to introduce quality Hing")}</option>
                </select>
              </div>
            </div>

            {formData.sellsHingNow === 'Yes' && (
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#5C534E] mb-1">{tr("Which Hing brands do you currently keep on your shelf?")}</label>
                <input
                  type="text"
                  name="currentlySellsBrands"
                  placeholder="e.g. Catch, MDH, Everest, Local loose hing..."
                  value={formData.currentlySellsBrands || ''}
                  onChange={handleChange}
                  className="w-full p-3 rounded-xl border border-gray-200 text-sm bg-gray-50/80 outline-none"
                />
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#5C534E] mb-1">{tr("GST Status")}</label>
                <select
                  name="gstStatus"
                  value={formData.gstStatus || 'Not Registered'}
                  onChange={handleChange}
                  className="w-full p-3 rounded-xl border border-gray-200 text-xs bg-gray-50/80 outline-none"
                >
                  <option value="Not Registered">{tr("Not Registered / Composition")}</option>
                  <option value="Registered">{tr("Registered (GSTIN available)")}</option>
                  <option value="Applied">{tr("Applied for GST")}</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#5C534E] mb-1">{tr("Expected First Order Budget")} <span className="text-[#8D1B1C]">*</span></label>
                <select
                  name="expectedFirstOrder"
                  value={formData.expectedFirstOrder || ''}
                  onChange={handleChange}
                  className="w-full p-3 rounded-xl border border-gray-200 text-xs bg-gray-50/80 outline-none"
                >
                  <option value="">{tr("Select budget...")}</option>
                  <option value="Trial Batch">{tr("Trial Counter Display Batch")}</option>
                  <option value="₹5–10k">{tr("₹5,000 – ₹10,000")}</option>
                  <option value="₹10–25k">{tr("₹10,000 – ₹25,000")}</option>
                  <option value="Above ₹25k">{tr("Above ₹25,000 (Bulk stock)")}</option>
                  <option value="Need Price List First">{tr("Need Price List First")}</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#5C534E] mb-1">{tr("Repeat Frequency Expected")}</label>
                <select
                  name="repeatFrequency"
                  value={formData.repeatFrequency || ''}
                  onChange={handleChange}
                  className="w-full p-3 rounded-xl border border-gray-200 text-xs bg-gray-50/80 outline-none"
                >
                  <option value="">{tr("Select frequency...")}</option>
                  <option value="Weekly replenishment">{tr("Weekly replenishment")}</option>
                  <option value="Monthly reorder">{tr("Monthly reorder")}</option>
                  <option value="As required / On-demand">{tr("As required / On-demand")}</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-[#5C534E] mb-1">{tr("FMCG Brands or Primary Distributor Source (Optional)")}</label>
              <input
                type="text"
                name="fmcgDistributorSource"
                placeholder="e.g. Sourced from local wholesale mandi / direct FMCG agency"
                value={formData.fmcgDistributorSource || ''}
                onChange={handleChange}
                className="w-full p-3 rounded-xl border border-gray-200 text-sm bg-gray-50/80 outline-none"
              />
            </div>
          </div>
        )}

        {/* D. HORECA SPECIFIC */}
        {cid === 'HORECA' && (
          <div className="space-y-4 pt-3 border-t border-gray-100">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#5C534E] mb-1">{tr("Food Business Type")} <span className="text-[#8D1B1C]">*</span></label>
                <select
                  name="businessType"
                  value={formData.businessType || ''}
                  onChange={handleChange}
                  className="w-full p-3 rounded-xl border border-gray-200 text-xs bg-gray-50/80 outline-none"
                >
                  <option value="">{tr("Select type...")}</option>
                  <option value="Hotel / Resort">{tr("Hotel / Resort Kitchen")}</option>
                  <option value="Restaurant">{tr("Fine Dine / Family Restaurant")}</option>
                  <option value="Outdoor Caterer">{tr("Wedding & Banquet Caterer")}</option>
                  <option value="Cloud Kitchen / QSR">{tr("Cloud Kitchen / QSR Chain")}</option>
                  <option value="Institutional Canteen">{tr("Mess / Corporate Canteen")}</option>
                  <option value="Sweet / Namkeen Maker">{tr("Sweet / Farsan / Namkeen Maker")}</option>
                  <option value="Other">{tr("Other Food Establishment")}</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#5C534E] mb-1">{tr("Number of Outlets")} <span className="text-[#8D1B1C]">*</span></label>
                <select
                  name="outletsCount"
                  value={formData.outletsCount || '1'}
                  onChange={handleChange}
                  className="w-full p-3 rounded-xl border border-gray-200 text-xs bg-gray-50/80 outline-none"
                >
                  <option value="1">{tr("Single Outlet")}</option>
                  <option value="2–5">{tr("2–5 Outlets")}</option>
                  <option value="6–10">{tr("6–10 Outlets")}</option>
                  <option value="10+">{tr("10+ Chain Outlets")}</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#5C534E] mb-1">{tr("Monthly Hing Consumption (Kg)")} <span className="text-[#8D1B1C]">*</span></label>
                <select
                  name="monthlyHingRequirement"
                  value={formData.monthlyHingRequirement || ''}
                  onChange={handleChange}
                  className="w-full p-3 rounded-xl border border-gray-200 text-xs bg-gray-50/80 outline-none"
                >
                  <option value="">{tr("Select consumption...")}</option>
                  <option value="Under 1 kg">{tr("Under 1 Kg / month")}</option>
                  <option value="1–5 kg">{tr("1–5 Kg / month")}</option>
                  <option value="6–20 kg">{tr("6–20 Kg / month")}</option>
                  <option value="21–50 kg">{tr("21–50 Kg / month")}</option>
                  <option value="Above 50 kg">{tr("Above 50 Kg / month (Large Canteen)")}</option>
                  <option value="Not sure">{tr("Not sure yet")}</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#5C534E] mb-1">{tr("Current Hing Usage")}</label>
                <select
                  name="currentHingUse"
                  value={formData.currentHingUse || ''}
                  onChange={handleChange}
                  className="w-full p-3 rounded-xl border border-gray-200 text-xs bg-gray-50/80 outline-none"
                >
                  <option value="">{tr("Select usage pattern...")}</option>
                  <option value="Regular daily commercial kitchen use">{tr("Regular daily use in tadka / curries")}</option>
                  <option value="Occasional / event based">{tr("Occasional / event based")}</option>
                  <option value="Not currently using hing">{tr("Not currently using hing")}</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#5C534E] mb-1">{tr("Packaging Preference")}</label>
                <select
                  name="packagingPreference"
                  value={formData.packagingPreference || ''}
                  onChange={handleChange}
                  className="w-full p-3 rounded-xl border border-gray-200 text-xs bg-gray-50/80 outline-none"
                >
                  <option value="">{tr("Select pack format...")}</option>
                  <option value="Bulk packs (500g, 1kg, 5kg)">{tr("Bulk packs (500g, 1 Kg, 5 Kg bags)")}</option>
                  <option value="Small packs (50g, 100g bottles)">{tr("Small retail jars (50g, 100g)")}</option>
                  <option value="Both bulk and small packs">{tr("Both bulk & small packs")}</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#5C534E] mb-1">{tr("Purchase Frequency Expected")}</label>
                <select
                  name="purchaseFrequency"
                  value={formData.purchaseFrequency || ''}
                  onChange={handleChange}
                  className="w-full p-3 rounded-xl border border-gray-200 text-xs bg-gray-50/80 outline-none"
                >
                  <option value="">{tr("Select frequency...")}</option>
                  <option value="Weekly kitchen supply">{tr("Weekly kitchen replenishment")}</option>
                  <option value="Monthly bulk indent">{tr("Monthly bulk indent")}</option>
                  <option value="As required / seasonal">{tr("As required / Event-wise")}</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-[#5C534E] mb-1">{tr("Biggest current supplier challenge?")}</label>
              <select
                name="supplierChallenge"
                value={formData.supplierChallenge || ''}
                onChange={handleChange}
                className="w-full p-3 rounded-xl border border-gray-200 text-xs bg-gray-50/80 outline-none"
              >
                <option value="None / Looking for best quality">{tr("None / Looking for authentic Hathras Hing")}</option>
                <option value="Inconsistent Aroma & Quality">{tr("Inconsistent Aroma & Potency across batches")}</option>
                <option value="High Price / Middlemen Margin">{tr("High Price / Middlemen Trading Margins")}</option>
                <option value="Delayed Delivery & Supply Shortage">{tr("Delayed Delivery & Stockout Shortages")}</option>
                <option value="Adulteration issues">{tr("Fear of chemical adulteration / weak smell")}</option>
              </select>
            </div>
          </div>
        )}

        {/* E. WHOLESALE / BULK SPECIFIC */}
        {cid === 'WHOLESALE_BULK' && (
          <div className="space-y-4 pt-3 border-t border-gray-100">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#5C534E] mb-1">{tr("Wholesale Business Model")} <span className="text-[#8D1B1C]">*</span></label>
                <select
                  name="businessType"
                  value={formData.businessType || ''}
                  onChange={handleChange}
                  className="w-full p-3 rounded-xl border border-gray-200 text-xs bg-gray-50/80 outline-none"
                >
                  <option value="Wholesaler / Mandi Trader">{tr("Grain / Spice Mandi Wholesaler")}</option>
                  <option value="Semi-Wholesaler">{tr("Semi-Wholesaler / Regional Trader")}</option>
                  <option value="Food Manufacturer">{tr("Snacks / Namkeen / Pickle Manufacturer")}</option>
                  <option value="Institutional Supplier">{tr("Institutional Government / Military Canteen Supplier")}</option>
                  <option value="Other">{tr("Other Bulk Buyer")}</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#5C534E] mb-1">{tr("Procurement Pattern")} <span className="text-[#8D1B1C]">*</span></label>
                <select
                  name="orderPattern"
                  value={formData.orderPattern || ''}
                  onChange={handleChange}
                  className="w-full p-3 rounded-xl border border-gray-200 text-xs bg-gray-50/80 outline-none"
                >
                  <option value="">{tr("Select pattern...")}</option>
                  <option value="One-time bulk order">{tr("One-time bulk order")}</option>
                  <option value="Monthly recurring contract">{tr("Monthly recurring contract")}</option>
                  <option value="Quarterly seasonal buying">{tr("Quarterly seasonal buying")}</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#5C534E] mb-1">{tr("Expected Order Value")}</label>
                <select
                  name="expectedOrderValue"
                  value={formData.expectedOrderValue || ''}
                  onChange={handleChange}
                  className="w-full p-3 rounded-xl border border-gray-200 text-xs bg-gray-50/80 outline-none"
                >
                  <option value="₹25k–50k">{tr("₹25,000 – ₹50,000")}</option>
                  <option value="₹50k–1 Lakh">{tr("₹50,000 – ₹1 Lakh")}</option>
                  <option value="₹1–5 Lakhs">{tr("₹1 Lakh – ₹5 Lakhs")}</option>
                  <option value="Above ₹5 Lakhs">{tr("Above ₹5 Lakhs")}</option>
                  <option value="Need Price Quotation">{tr("Need Price Quotation First")}</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#5C534E] mb-1">{tr("Customer Network Served (Retailers / Cities / Institutions)")}</label>
                <input
                  type="text"
                  name="marketsServed"
                  placeholder="e.g. Supplying to 80+ retailers across Delhi NCR & Haryana"
                  value={formData.marketsServed || ''}
                  onChange={handleChange}
                  className="w-full p-3 rounded-xl border border-gray-200 text-sm bg-gray-50/80 outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#5C534E] mb-1">{tr("GSTIN / Tax ID (Optional)")}</label>
                <input
                  type="text"
                  name="gstin"
                  placeholder="e.g. 09AAAAA0000A1Z5"
                  value={formData.gstin || ''}
                  onChange={handleChange}
                  className="w-full p-3 rounded-xl border border-gray-200 text-sm bg-gray-50/80 outline-none"
                />
              </div>
            </div>
          </div>
        )}

        {/* F. DISTRIBUTOR / SUPER STOCKIST SPECIFIC */}
        {cid === 'DISTRIBUTOR_SUPER_STOCKIST' && (
          <div className="space-y-4 pt-3 border-t border-gray-100">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#5C534E] mb-1">{tr("Active Retailers Served in Network")} <span className="text-[#8D1B1C]">*</span></label>
                <select
                  name="activeOutletsCount"
                  value={formData.activeOutletsCount || ''}
                  onChange={handleChange}
                  className="w-full p-3 rounded-xl border border-gray-200 text-xs bg-gray-50/80 outline-none"
                >
                  <option value="">{tr("Select counter count...")}</option>
                  <option value="Under 50 outlets">{tr("Under 50 retail outlets")}</option>
                  <option value="50–100 outlets">{tr("50–100 active counters")}</option>
                  <option value="100–300 outlets">{tr("100–300 active grocery shops")}</option>
                  <option value="300+ outlets">{tr("300+ strong retail distribution network")}</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#5C534E] mb-1">{tr("Initial Stock / Working Capital Capacity")} <span className="text-[#8D1B1C]">*</span></label>
                <select
                  name="initialStockCapacity"
                  value={formData.initialStockCapacity || ''}
                  onChange={handleChange}
                  className="w-full p-3 rounded-xl border border-gray-200 text-xs bg-gray-50/80 outline-none"
                >
                  <option value="">{tr("Select investment readiness...")}</option>
                  <option value="Below ₹1 Lakh">{tr("Below ₹1 Lakh")}</option>
                  <option value="₹1–3 Lakhs">{tr("₹1 Lakh – ₹3 Lakhs")}</option>
                  <option value="₹3–5 Lakhs">{tr("₹3 Lakhs – ₹5 Lakhs")}</option>
                  <option value="Above ₹5 Lakhs">{tr("Above ₹5 Lakhs")}</option>
                  <option value="Discuss commercial terms">{tr("Discuss commercial terms / credit")}</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#5C534E] mb-1">{tr("Working Capital Readiness")} <span className="text-[#8D1B1C]">*</span></label>
                <select
                  name="workingCapitalReady"
                  value={formData.workingCapitalReady || ''}
                  onChange={handleChange}
                  className="w-full p-3 rounded-xl border border-gray-200 text-xs bg-gray-50/80 outline-none"
                >
                  <option value="">{tr("Select status...")}</option>
                  <option value="Immediate Funds Ready">{tr("Immediate working capital ready")}</option>
                  <option value="Within 15 days">{tr("Funds available within 15 days")}</option>
                  <option value="Prefer to discuss credit/terms">{tr("Prefer to discuss terms first")}</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#5C534E] mb-1">{tr("Sales Team Strength")}</label>
                <select
                  name="salesTeamSize"
                  value={formData.salesTeamSize || ''}
                  onChange={handleChange}
                  className="w-full p-3 rounded-xl border border-gray-200 text-xs bg-gray-50/80 outline-none"
                >
                  <option value="Self / 1–2 delivery personnel">{tr("Self / 1–2 delivery boys")}</option>
                  <option value="3–5 sales representatives">{tr("3–5 sales representatives")}</option>
                  <option value="5–10 sales personnel">{tr("5–10 sales personnel")}</option>
                  <option value="10+ dedicated field team">{tr("10+ dedicated field team")}</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#5C534E] mb-1">{tr("Warehouse & Vehicles Logistics")}</label>
                <select
                  name="warehouseStatus"
                  value={formData.warehouseStatus || ''}
                  onChange={handleChange}
                  className="w-full p-3 rounded-xl border border-gray-200 text-xs bg-gray-50/80 outline-none"
                >
                  <option value="Owned warehouse with delivery vehicles">{tr("Owned warehouse with delivery vehicles")}</option>
                  <option value="Rented commercial warehouse">{tr("Rented commercial warehouse")}</option>
                  <option value="Shop storage only">{tr("Shop storage only")}</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#5C534E] mb-1">{tr("Existing Brands & Categories Handled")}</label>
                <input
                  type="text"
                  name="existingBrands"
                  placeholder="e.g. Spices (Everest/MDH), Mustard Oil, Tea, Biscuits, etc."
                  value={formData.existingBrands || ''}
                  onChange={handleChange}
                  className="w-full p-3 rounded-xl border border-gray-200 text-sm bg-gray-50/80 outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#5C534E] mb-1">{tr("Brand / Launch Support Needed from Prabhukul")}</label>
                <select
                  name="supportNeeded"
                  value={formData.supportNeeded || ''}
                  onChange={handleChange}
                  className="w-full p-3 rounded-xl border border-gray-200 text-xs bg-gray-50/80 outline-none"
                >
                  <option value="">{tr("Select support needed...")}</option>
                  <option value="Sampling & Counter Display Units">{tr("Sampling & Retail Counter Display Units")}</option>
                  <option value="Marketing collaterals & Banners">{tr("Marketing collaterals & Banners")}</option>
                  <option value="Sales team training on Hing purity">{tr("Sales team training on Hing purity")}</option>
                  <option value="Area exclusivity & aggressive margins">{tr("Area exclusivity & aggressive margins")}</option>
                  <option value="All of the above">{tr("Comprehensive launch support")}</option>
                </select>
              </div>
            </div>
          </div>
        )}

        {/* G. EXPORT SPECIFIC */}
        {cid === 'EXPORT' && (
          <div className="space-y-4 pt-3 border-t border-gray-100">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#5C534E] mb-1">{tr("Buyer Profile")} <span className="text-[#8D1B1C]">*</span></label>
                <select
                  name="buyerType"
                  value={formData.buyerType || ''}
                  onChange={handleChange}
                  className="w-full p-3 rounded-xl border border-gray-200 text-xs bg-gray-50/80 outline-none"
                >
                  <option value="Importer">{tr("Direct Importer")}</option>
                  <option value="Overseas Distributor">{tr("Overseas FMCG Distributor")}</option>
                  <option value="Supermarket Chain">{tr("Ethnic / Asian Supermarket Chain")}</option>
                  <option value="Food Manufacturer">{tr("Overseas Food Manufacturer")}</option>
                  <option value="Trading Agent">{tr("Trading Agent / Broker")}</option>
                  <option value="Other">{tr("Other Overseas Entity")}</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#5C534E] mb-1">{tr("Currently Import Hing?")} <span className="text-[#8D1B1C]">*</span></label>
                <select
                  name="currentHingImports"
                  value={formData.currentHingImports || ''}
                  onChange={handleChange}
                  className="w-full p-3 rounded-xl border border-gray-200 text-xs bg-gray-50/80 outline-none"
                >
                  <option value="No, new category for us">{tr("No, new product category for us")}</option>
                  <option value="Yes, actively importing">{tr("Yes, actively importing Indian spices/hing")}</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#5C534E] mb-1">{tr("Target Shipment Size")} <span className="text-[#8D1B1C]">*</span></label>
                <select
                  name="frequency"
                  value={formData.frequency || ''}
                  onChange={handleChange}
                  className="w-full p-3 rounded-xl border border-gray-200 text-xs bg-gray-50/80 outline-none"
                >
                  <option value="LCL / Pallet Air Cargo">{tr("LCL / Pallet Air Cargo (Trial)")}</option>
                  <option value="20ft Full Container Load">{tr("20ft Full Container Load (FCL)")}</option>
                  <option value="40ft Container Load">{tr("40ft Container Load")}</option>
                  <option value="Monthly container / regular">{tr("Monthly regular contract")}</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#5C534E] mb-1">{tr("Destination Port / City")} <span className="text-[#8D1B1C]">*</span></label>
                <input
                  type="text"
                  name="portOfDischarge"
                  placeholder="e.g. Jebel Ali / Port of NY / Felixstowe"
                  value={formData.portOfDischarge || ''}
                  onChange={handleChange}
                  className="w-full p-3 rounded-xl border border-gray-200 text-sm bg-gray-50/80 outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#5C534E] mb-1">{tr("Incoterms Preference")}</label>
                <select
                  name="incoterms"
                  value={formData.incoterms || 'FOB Mundra / Nhava Sheva'}
                  onChange={handleChange}
                  className="w-full p-3 rounded-xl border border-gray-200 text-xs bg-gray-50/80 outline-none"
                >
                  <option value="FOB Mundra / Nhava Sheva">{tr("FOB Mundra / Nhava Sheva (India)")}</option>
                  <option value="CIF Destination Port">{tr("CIF Destination Port")}</option>
                  <option value="Ex-Works Hathras Factory">{tr("Ex-Works Hathras Factory")}</option>
                  <option value="Need Guidance">{tr("Need Shipping Guidance")}</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#5C534E] mb-1">{tr("Company Website / IEC / LinkedIn")}</label>
                <input
                  type="text"
                  name="companyWebsite"
                  placeholder="e.g. https://company.com"
                  value={formData.companyWebsite || ''}
                  onChange={handleChange}
                  className="w-full p-3 rounded-xl border border-gray-200 text-sm bg-gray-50/80 outline-none"
                />
              </div>
            </div>
          </div>
        )}

        {/* H. PRIVATE LABEL SPECIFIC */}
        {cid === 'PRIVATE_LABEL' && (
          <div className="space-y-4 pt-3 border-t border-gray-100">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#5C534E] mb-1">{tr("Brand Status")} <span className="text-[#8D1B1C]">*</span></label>
                <select
                  name="brandStatus"
                  value={formData.brandStatus || ''}
                  onChange={handleChange}
                  className="w-full p-3 rounded-xl border border-gray-200 text-xs bg-gray-50/80 outline-none"
                >
                  <option value="New brand launch">{tr("New brand launch (Startup)")}</option>
                  <option value="Existing sales & looking for new contract packer">{tr("Existing brand looking for better contract packer")}</option>
                  <option value="Under trademark registration">{tr("Under trademark registration")}</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#5C534E] mb-1">{tr("Initial Batch Volume")} <span className="text-[#8D1B1C]">*</span></label>
                <select
                  name="batchVolume"
                  value={formData.batchVolume || ''}
                  onChange={handleChange}
                  className="w-full p-3 rounded-xl border border-gray-200 text-xs bg-gray-50/80 outline-none"
                >
                  <option value="500–1,000 units (Starter MOQ)">{tr("500–1,000 units (Starter MOQ)")}</option>
                  <option value="1,000–5,000 units">{tr("1,000–5,000 units")}</option>
                  <option value="Above 5,000 units">{tr("5,000–10,000 units")}</option>
                  <option value="10,000+ units batch">{tr("10,000+ units batch")}</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#5C534E] mb-1">{tr("Artwork & Packaging Readiness")}</label>
                <select
                  name="specClarity"
                  value={formData.specClarity || ''}
                  onChange={handleChange}
                  className="w-full p-3 rounded-xl border border-gray-200 text-xs bg-gray-50/80 outline-none"
                >
                  <option value="Need Prabhukul to provide packaging bottles/labels">{tr("Need Prabhukul to provide jars & standard packaging")}</option>
                  <option value="Fully finalized artwork & specifications ready">{tr("Fully finalized label artwork & barcode ready")}</option>
                  <option value="Will supply own printed containers">{tr("Will supply own printed containers")}</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#5C534E] mb-1">{tr("Need Pre-Production Product Samples?")}</label>
                <select
                  name="sampleRequest"
                  value={formData.sampleRequest || ''}
                  onChange={handleChange}
                  className="w-full p-3 rounded-xl border border-gray-200 text-xs bg-gray-50/80 outline-none"
                >
                  <option value="Yes, please courier formulation samples">{tr("Yes, please courier formulation samples")}</option>
                  <option value="No, ready for direct production batch">{tr("No, ready for direct commercial production")}</option>
                  <option value="Would like to visit Hathras factory first">{tr("Would like to visit Hathras factory first")}</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#5C534E] mb-1">{tr("FSSAI / Business Registration Status")}</label>
                <select
                  name="fssaiStatus"
                  value={formData.fssaiStatus || ''}
                  onChange={handleChange}
                  className="w-full p-3 rounded-xl border border-gray-200 text-xs bg-gray-50/80 outline-none"
                >
                  <option value="FSSAI License Active">{tr("FSSAI License Active")}</option>
                  <option value="FSSAI Applied / In Process">{tr("FSSAI Applied / In Process")}</option>
                  <option value="Need Prabhukul Guidance for FSSAI">{tr("Need Prabhukul guidance for FSSAI compliance")}</option>
                </select>
              </div>
            </div>
          </div>
        )}

        {/* I. RAW HING SPECIFIC */}
        {cid === 'RAW_HING' && (
          <div className="space-y-4 pt-3 border-t border-gray-100">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#5C534E] mb-1">{tr("Industrial Application")} <span className="text-[#8D1B1C]">*</span></label>
                <select
                  name="businessType"
                  value={formData.businessType || ''}
                  onChange={handleChange}
                  className="w-full p-3 rounded-xl border border-gray-200 text-xs bg-gray-50/80 outline-none"
                >
                  <option value="Hing Manufacturer / Compounder">{tr("Hing Compounding / Repacking Unit")}</option>
                  <option value="Herbal / Botanical Processor">{tr("Herbal Extract & Botanical Processor")}</option>
                  <option value="Food Processing Factory">{tr("Commercial Food Processing Factory")}</option>
                  <option value="Raw Material Exporter / Trader">{tr("Raw Material Exporter / Mandi Trader")}</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#5C534E] mb-1">{tr("Raw Hing Grade / Form")} <span className="text-[#8D1B1C]">*</span></label>
                <select
                  name="rawMaterialForm"
                  value={formData.rawMaterialForm || ''}
                  onChange={handleChange}
                  className="w-full p-3 rounded-xl border border-gray-200 text-xs bg-gray-50/80 outline-none"
                >
                  <option value="Kabuli Khada Tears (Lump)">{tr("Kabuli Khada Tears (Pure Lump)")}</option>
                  <option value="Raw Hing Paste / Milk Grade">{tr("Raw Hing Paste / Milk Grade")}</option>
                  <option value="Brown Khada Resin">{tr("Brown Khada Resin Material")}</option>
                  <option value="High Potency Compounded Base">{tr("High Potency Compounded Base")}</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#5C534E] mb-1">{tr("Batch Quantity (Kgs)")} <span className="text-[#8D1B1C]">*</span></label>
                <select
                  name="quantityRange"
                  value={formData.quantityRange || ''}
                  onChange={handleChange}
                  className="w-full p-3 rounded-xl border border-gray-200 text-xs bg-gray-50/80 outline-none"
                >
                  <option value="10–25 kg (Trial Sample)">{tr("10–25 Kg (Commercial Trial)")}</option>
                  <option value="25–100 kg">{tr("25–100 Kg")}</option>
                  <option value="100–500 kg">{tr("100–500 Kg")}</option>
                  <option value="500+ kg bulk batch">{tr("500+ Kg bulk batch")}</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#5C534E] mb-1">{tr("Procurement Frequency")}</label>
                <select
                  name="orderPattern"
                  value={formData.orderPattern || ''}
                  onChange={handleChange}
                  className="w-full p-3 rounded-xl border border-gray-200 text-xs bg-gray-50/80 outline-none"
                >
                  <option value="One-time trial batch">{tr("One-time trial batch")}</option>
                  <option value="Monthly raw material supply">{tr("Monthly raw material contract")}</option>
                  <option value="Quarterly bulk dispatch">{tr("Quarterly bulk dispatch")}</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#5C534E] mb-1">{tr("Target Price Range per Kg (Optional)")}</label>
                <input
                  type="text"
                  name="targetPriceRange"
                  placeholder="e.g. ₹8,000 – ₹12,000 / Kg or Need Prabhukul quote"
                  value={formData.targetPriceRange || ''}
                  onChange={handleChange}
                  className="w-full p-3 rounded-xl border border-gray-200 text-sm bg-gray-50/80 outline-none"
                />
              </div>
            </div>
          </div>
        )}

        {/* J. GENERAL ENQUIRY / HELP ME CHOOSE SPECIFIC */}
        {cid === 'GENERAL_ENQUIRY' && (
          <div className="space-y-4 pt-3 border-t border-gray-100">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#5C534E] mb-1">{tr("You are enquiring as:")} <span className="text-[#8D1B1C]">*</span></label>
                <select
                  name="enquiryProfile"
                  value={formData.enquiryProfile || ''}
                  onChange={handleChange}
                  className="w-full p-3 rounded-xl border border-gray-200 text-xs bg-gray-50/80 outline-none"
                >
                  <option value="">{tr("Select your profile...")}</option>
                  <option value="Individual Consumer / Family Kitchen">{tr("Individual Consumer / Family Kitchen")}</option>
                  <option value="Retailer / Shopkeeper">{tr("Retailer / Shopkeeper")}</option>
                  <option value="Restaurant / Food Caterer">{tr("Restaurant / Food Caterer")}</option>
                  <option value="Wholesale / Distributor Candidate">{tr("Wholesale / Distributor Candidate")}</option>
                  <option value="Other Business / Corporate Gifting">{tr("Other Business / Corporate Gifting")}</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#5C534E] mb-1">{tr("Primary Area of Interest")} <span className="text-[#8D1B1C]">*</span></label>
                <select
                  name="interestArea"
                  value={formData.interestArea || ''}
                  onChange={handleChange}
                  className="w-full p-3 rounded-xl border border-gray-200 text-xs bg-gray-50/80 outline-none"
                >
                  <option value="">{tr("Select interest...")}</option>
                  <option value="Hing Quality & Purity Testing Advice">{tr("Hing Quality & Purity Guidance")}</option>
                  <option value="Product Samples & Price List">{tr("Product Samples & Price List")}</option>
                  <option value="Bulk Purchase Quotation">{tr("Bulk Purchase Quotation")}</option>
                  <option value="Partnership / Reselling Opportunity">{tr("Partnership / Reselling Opportunity")}</option>
                  <option value="Other Query">{tr("Other Query")}</option>
                </select>
              </div>
            </div>
          </div>
        )}

        {/* Product Multi-select (For relevant B2B categories) */}
        {['RETAILER', 'HORECA', 'WHOLESALE_BULK', 'DISTRIBUTOR_SUPER_STOCKIST', 'EXPORT', 'PRIVATE_LABEL'].includes(cid) && (
          <div className="pt-2">
            <label className="block text-xs font-bold uppercase tracking-wider text-[#5C534E] mb-1.5">{tr("Select Products Required (Click all that apply)")}</label>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
              {APPROVED_PRODUCTS.map(p => (
                <button
                  type="button"
                  key={p}
                  onClick={() => handleMultiSelect('productsRequired', p)}
                  className={`p-2.5 rounded-xl border text-left font-medium transition-all ${
                    (formData.productsRequired || []).includes(p)
                      ? 'border-[#8D1B1C] bg-[#8D1B1C]/5 text-[#8D1B1C] font-bold shadow-sm'
                      : 'border-gray-200 text-gray-700 bg-white hover:bg-gray-50'
                  }`}
                >
                  {(formData.productsRequired || []).includes(p) ? '✓ ' : '+ '} {p}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Timeline & Expected First Order (Universal Commercial Qualifying) */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-[#5C534E] mb-1">{tr("Purchase / Launch Timeline")} <span className="text-[#8D1B1C]">*</span></label>
            <select
              name="timeline"
              value={formData.timeline || 'Immediately'}
              onChange={handleChange}
              className="w-full p-3 rounded-xl border border-gray-200 text-xs bg-gray-50/80 outline-none focus:border-[#8D1B1C]"
            >
              <option value="Immediately">{tr("Immediately (Ready to order)")}</option>
              <option value="Within 7 days">{tr("Within 7 days")}</option>
              <option value="Within 30 days">{tr("Within 30 days")}</option>
              <option value="1–3 months">{tr("1–3 months")}</option>
              <option value="Exploring & planning">{tr("Exploring & planning")}</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-[#5C534E] mb-1">{tr("Preferred Contact Time / Window")}</label>
            <select
              name="preferredContactTime"
              value={formData.preferredContactTime || 'Anytime during business hours'}
              onChange={handleChange}
              className="w-full p-3 rounded-xl border border-gray-200 text-xs bg-gray-50/80 outline-none focus:border-[#8D1B1C]"
            >
              <option value="Anytime during business hours">{tr("Anytime during business hours")}</option>
              <option value="Morning (10 AM – 1 PM)">{tr("Morning (10 AM – 1 PM)")}</option>
              <option value="Afternoon (1 PM – 5 PM)">{tr("Afternoon (1 PM – 5 PM)")}</option>
              <option value="Evening (5 PM – 8 PM)">{tr("Evening (5 PM – 8 PM)")}</option>
              <option value="WhatsApp message first">{tr("WhatsApp message first")}</option>
            </select>
          </div>
        </div>

        {/* Notes / Special Instructions Textarea */}
        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-[#5C534E] mb-1">{tr("Additional Requirement Details / Specific Questions")}</label>
          <textarea
            name="requirement"
            rows="2"
            placeholder="Mention any custom pack sizes, target delivery address, GST number, or specific queries for the team..."
            value={formData.requirement || ''}
            onChange={handleChange}
            className="w-full p-3 rounded-xl border border-gray-200 text-sm bg-gray-50/80 outline-none focus:border-[#8D1B1C]"
          />
        </div>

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
              I agree to receive authentic product details, commercial quotation and team follow-up from Prabhukul®️ via WhatsApp, Phone or Email. No spam guaranteed.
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
    <div className="min-h-screen bg-[#FBF8F3] py-6 sm:py-8 px-4 sm:px-6 relative">
      
      {/* Page Header - Clean, Crisp & Perfectly Spaced */}
      <div className="max-w-4xl mx-auto text-center mb-6 sm:mb-8">
        
        {/* Top Tag & Store Pill */}
        <div className="flex items-center justify-between gap-4 mb-3">
          <div className="inline-flex items-center gap-1.5 bg-[#8D1B1C]/8 text-[#8D1B1C] px-3 py-1 rounded-full text-[11px] font-bold tracking-widest uppercase border border-[#8D1B1C]/15">
            <Sparkles className="w-3.5 h-3.5 text-[#C8922A]" />
            <span>Connection & Trade Portal</span>
          </div>

          <button
            onClick={() => navigate('/shop')}
            className="inline-flex items-center gap-1.5 text-xs font-bold text-[#8D1B1C] hover:text-[#2D0B0C] px-3 py-1 rounded-full bg-white border border-[#E8DDD0] shadow-2xs hover:shadow-xs transition-all cursor-pointer"
          >
            <span>🛒 Home Kitchen Store</span>
            <ArrowRight className="w-3 h-3 text-[#C8922A]" />
          </button>
        </div>

        <h1 className="font-serif text-2xl sm:text-3xl font-extrabold text-[#2D0B0C] tracking-tight">
          How would you like to connect with Prabhukul?
        </h1>
        <p className="text-xs sm:text-sm text-stone-600 mt-1.5 max-w-lg mx-auto">
          Choose your partnership or enquiry category below to get direct assistance:
        </p>
      </div>

      {/* 10 Category Cards Grid - Clean, Spacious 1-col on Mobile, 2-col on Desktop */}
      <div className="max-w-4xl mx-auto grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4 relative z-10">
        {CATEGORIES.map((cat, idx) => (
          <div
            key={cat.id}
            onClick={() => handleCardClick(cat)}
            className="group relative p-4 sm:p-5 rounded-2xl cursor-pointer transition-all duration-200 
              bg-white border border-[#E8DDD0] hover:border-[#D4A64A] shadow-xs hover:shadow-md 
              hover:-translate-y-0.5 active:scale-[0.99] flex items-center justify-between gap-3.5"
          >
            {/* Left: Icon + Text Block */}
            <div className="flex items-center gap-3.5 min-w-0">
              <div className="w-11 h-11 rounded-xl bg-[#FAF6F0] border border-[#E8DDD0] flex items-center justify-center text-2xl shrink-0 group-hover:scale-105 group-hover:bg-[#FFFDF9] transition-all shadow-2xs">
                {cat.icon}
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-2 mb-0.5">
                  <span className="text-[10px] font-extrabold tracking-wider uppercase px-2 py-0.5 rounded-full bg-amber-50 text-[#8D1B1C] border border-amber-200/60 inline-block">
                    {cat.badge}
                  </span>
                </div>
                <h3 className="font-serif text-sm sm:text-base font-bold text-[#2D0B0C] group-hover:text-[#8D1B1C] transition-colors truncate">
                  {idx + 1}. {cat.title}
                </h3>
                <p className="text-xs text-stone-500 line-clamp-1 mt-0.5 leading-normal">
                  {cat.subtitle}
                </p>
              </div>
            </div>

            {/* Right: Action Arrow Button */}
            <div className="shrink-0 flex items-center gap-1 text-xs font-bold text-[#8D1B1C] group-hover:text-[#6c1415] pl-1">
              <span className="hidden md:inline text-[11px] font-semibold">{cat.btn}</span>
              <div className="w-8 h-8 rounded-full bg-[#FAF6F0] group-hover:bg-[#8D1B1C] group-hover:text-white text-[#8D1B1C] border border-[#E8DDD0] flex items-center justify-center transition-all shadow-2xs">
                <ChevronRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Trust & Heritage Bottom Bar */}
      <div className="max-w-4xl mx-auto mt-8 text-center border-t border-[#E8DDD0] pt-5">
        <div className="flex flex-wrap items-center justify-center gap-2 sm:gap-6 text-xs text-stone-600 font-medium">
          <span className="flex items-center gap-1.5"><span className="text-emerald-700 font-bold">✓</span> 40+ Years Hing Heritage</span>
          <span className="flex items-center gap-1.5"><span className="text-emerald-700 font-bold">✓</span> Hathras, UP Manufacturing</span>
          <span className="flex items-center gap-1.5"><span className="text-emerald-700 font-bold">✓</span> ISO & Lab Tested Purity</span>
          <span className="flex items-center gap-1.5"><span className="text-emerald-700 font-bold">✓</span> Direct Commercial Terms</span>
        </div>
      </div>

      {/* Production Structured Enquiry Modal (Mobile-friendly Bottom-Sheet / Responsive Dialog) */}
      {selectedCat && (
        <div className="fixed inset-0 bg-black/70 z-50 flex items-end sm:items-center justify-center sm:p-4 backdrop-blur-xs animate-in fade-in duration-200">
          <div className="bg-white rounded-t-3xl sm:rounded-3xl w-full sm:max-w-2xl overflow-hidden shadow-2xl border border-white/20 animate-in slide-in-from-bottom sm:slide-in-from-none sm:zoom-in-95 duration-200 flex flex-col max-h-[92vh] sm:max-h-[88vh]">
            
            {/* Modal Header with Language Selector */}
            <div className="bg-[#8D1B1C] px-4 py-3.5 sm:px-5 sm:py-4 text-white flex items-center justify-between shrink-0 shadow-sm">
              <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
                <span className="text-2xl sm:text-3xl shrink-0">{selectedCat.icon}</span>
                <div className="min-w-0">
                  <h3 className="font-serif text-base sm:text-lg font-bold truncate">
                    {selectedCat.title}
                  </h3>
                  <p className="text-[11px] text-[#E6B747] font-medium tracking-wide truncate">
                    {selectedCat.badge} • {t.badge}
                  </p>
                </div>
              </div>

              {/* Right: Language Translator Dropdown Trigger + Close Button */}
              <div className="flex items-center gap-2 shrink-0 relative">
                
                {/* Language Translator Button */}
                <div className="relative">
                  <button
                    type="button"
                    onClick={() => setShowLangDropdown(!showLangDropdown)}
                    className="flex items-center gap-1.5 bg-black/30 hover:bg-black/45 border border-white/20 text-[#FAF6F0] px-2.5 py-1 rounded-full text-[11px] font-bold transition-all shadow-xs cursor-pointer"
                    title="Translate Form Language"
                  >
                    <Languages className="w-3.5 h-3.5 text-[#E6B747]" />
                    <span>{languageOptions.find(l => l.code === formLang)?.label.split(' ')[0] || 'हिन्दी'}</span>
                    <span className="text-[9px] text-[#E6B747]">▼</span>
                  </button>

                  {/* Small Dropdown Menu */}
                  {showLangDropdown && (
                    <div className="absolute right-0 mt-1.5 w-44 bg-white text-[#2D0B0C] rounded-2xl shadow-xl border border-[#E8DDD0] py-1.5 z-50 animate-in fade-in duration-150 max-h-60 overflow-y-auto">
                      <div className="px-3 py-1 border-b border-stone-100 text-[10px] font-extrabold uppercase tracking-wider text-stone-400">
                        Choose Language / भाषा चुनें
                      </div>
                      {languageOptions.map((lang) => (
                        <button
                          key={lang.code}
                          type="button"
                          onClick={() => handleSelectLanguage(lang.code)}
                          className={`w-full text-left px-3 py-1.5 text-xs font-semibold flex items-center justify-between hover:bg-[#FAF6F0] transition-colors cursor-pointer ${
                            formLang === lang.code ? 'text-[#8D1B1C] bg-[#FAF6F0] font-bold' : 'text-stone-700'
                          }`}
                        >
                          <span>{lang.label}</span>
                          {formLang === lang.code && <Check className="w-3.5 h-3.5 text-[#8D1B1C]" />}
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                <button
                  onClick={() => setSelectedCat(null)}
                  className="w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-white/80 hover:text-white transition-colors cursor-pointer"
                  title="Close Form"
                >
                  <X className="w-4 h-4 sm:w-5 sm:h-5" />
                </button>
              </div>
            </div>

            {/* Modal Body with proper smooth touch scrolling */}
            <div className="p-4 sm:p-6 overflow-y-auto overscroll-contain flex-1">
              {successData ? (
                <div className="text-center py-6 sm:py-8">
                  <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto mb-3 sm:mb-4">
                    <CheckCircle className="w-7 h-7 sm:w-8 sm:h-8" />
                  </div>
                  <h4 className="font-serif text-xl sm:text-2xl font-bold text-[#2D0B0C] mb-1.5 sm:mb-2">
                    {t.thankYou}
                  </h4>
                  <p className="text-xs text-gray-500 mb-3 sm:mb-4">
                    {t.refId}: <span className="font-mono font-bold text-[#8D1B1C]">{successData.enquiryId}</span>
                  </p>
                  <p className="text-xs text-gray-600 max-w-md mx-auto leading-relaxed">
                    {t.thankYouDesc}
                  </p>
                  <div className="mt-6 flex flex-col sm:flex-row gap-2 justify-center">
                    <button
                      onClick={() => setSelectedCat(null)}
                      className="px-6 py-2.5 bg-[#8D1B1C] text-white rounded-xl text-xs font-bold hover:bg-[#6c1415] transition-colors cursor-pointer"
                    >
                      {t.backBtn}
                    </button>
                    <a
                      href={`https://wa.me/917017268682?text=${encodeURIComponent(`Namaste, I submitted enquiry ref: ${successData.enquiryId} for ${successData.category}.`)}`}
                      target="_blank"
                      rel="noreferrer"
                      className="px-6 py-2.5 bg-emerald-600 text-white rounded-xl text-xs font-bold hover:bg-emerald-700 transition-colors flex items-center justify-center gap-1.5"
                    >
                      <MessageSquare className="w-4 h-4" /> {t.whatsappBtn}
                    </a>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-4">
                  {renderCategoryFields()}

                  <div className="pt-3">
                    <button
                      type="submit"
                      disabled={loading}
                      className="w-full bg-[#8D1B1C] hover:bg-[#6c1415] text-[#FAF6F0] py-3 sm:py-3.5 rounded-xl font-bold text-xs sm:text-sm tracking-wider uppercase transition-all shadow-md flex items-center justify-center gap-2 disabled:opacity-50 cursor-pointer"
                    >
                      {loading ? (
                        <span>{t.submitting}</span>
                      ) : (
                        <>
                          <span>{t.submitBtn}</span>
                          <ArrowRight className="w-4 h-4" />
                        </>
                      )}
                    </button>
                    <p className="text-[11px] text-gray-400 text-center mt-2 flex items-center justify-center gap-1">
                      <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                      {t.trustFoot}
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
