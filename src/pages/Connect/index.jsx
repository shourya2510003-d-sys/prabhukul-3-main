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
  Info, Clock, Award
} from 'lucide-react';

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
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-[#5C534E] mb-1">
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
            <label className="block text-xs font-bold uppercase tracking-wider text-[#5C534E] mb-1">
              Mobile / WhatsApp <span className="text-[#8D1B1C]">*</span>
            </label>
            <input
              type="tel"
              name="phone"
              placeholder="10-digit number"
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
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-[#5C534E] mb-1">
                Business / Firm / Company Name <span className="text-[#8D1B1C]">*</span>
              </label>
              <input
                type="text"
                name="businessName"
                placeholder="e.g. Shree Balaji Traders"
                value={formData.businessName || ''}
                onChange={handleChange}
                className="w-full p-3 rounded-xl border border-gray-200 text-sm bg-gray-50/80 focus:border-[#8D1B1C] outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-[#5C534E] mb-1">
                Designation / Role
              </label>
              <input
                type="text"
                name="designation"
                placeholder="e.g. Owner, Purchase Head, Director"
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
              City / District <span className="text-[#8D1B1C]">*</span>
            </label>
            <input
              type="text"
              name="city"
              placeholder="e.g. Hathras / Jaipur"
              value={formData.city || ''}
              onChange={handleChange}
              className="w-full p-3 rounded-xl border border-gray-200 text-sm bg-gray-50/80 focus:border-[#8D1B1C] outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-[#5C534E] mb-1">
              State / Region
            </label>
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
              {cid === 'EXPORT' ? 'Country *' : 'PIN Code / Country'}
            </label>
            <input
              type="text"
              name="country"
              placeholder={cid === 'EXPORT' ? 'e.g. UAE / USA' : 'PIN / India'}
              value={formData.country || ''}
              onChange={handleChange}
              className="w-full p-3 rounded-xl border border-gray-200 text-sm bg-gray-50/80 focus:border-[#8D1B1C] outline-none"
            />
          </div>
        </div>

        {/* Email Address */}
        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-[#5C534E] mb-1">
            Email Address {cid === 'EXPORT' ? <span className="text-[#8D1B1C]">*</span> : <span className="text-gray-400 font-normal">(Optional)</span>}
          </label>
          <input
            type="email"
            name="email"
            placeholder="commercial@example.com"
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
                <label className="block text-xs font-bold uppercase tracking-wider text-[#5C534E] mb-1">
                  Society / Locality
                </label>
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
                <label className="block text-xs font-bold uppercase tracking-wider text-[#5C534E] mb-1">
                  Primary Language for Communication
                </label>
                <select
                  name="language"
                  value={formData.language || ''}
                  onChange={handleChange}
                  className="w-full p-3 rounded-xl border border-gray-200 text-sm bg-gray-50/80 outline-none focus:border-[#8D1B1C]"
                >
                  <option value="">Select language...</option>
                  <option value="Hindi">Hindi (हिंदी)</option>
                  <option value="English">English</option>
                  <option value="Hinglish / Both">Hindi + English</option>
                  <option value="Gujarati">Gujarati</option>
                  <option value="Marathi">Marathi</option>
                  <option value="Bengali">Bengali</option>
                  <option value="Other">Other Regional Language</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#5C534E] mb-1">
                  Prior Selling Experience? <span className="text-[#8D1B1C]">*</span>
                </label>
                <select
                  name="priorSelling"
                  value={formData.priorSelling || ''}
                  onChange={handleChange}
                  className="w-full p-3 rounded-xl border border-gray-200 text-sm bg-gray-50/80 outline-none focus:border-[#8D1B1C]"
                >
                  <option value="">Select...</option>
                  <option value="Yes">Yes, have experience in reselling / direct sales</option>
                  <option value="No">No prior experience, excited to learn</option>
                </select>
              </div>

              {formData.priorSelling === 'Yes' && (
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-[#5C534E] mb-1">
                    What products/brands sold previously?
                  </label>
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
              <label className="block text-xs font-bold uppercase tracking-wider text-[#5C534E] mb-1">
                Where will you sell? (Select all that apply)
              </label>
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
                <label className="block text-xs font-bold uppercase tracking-wider text-[#5C534E] mb-1">
                  Reachable Network <span className="text-[#8D1B1C]">*</span>
                </label>
                <select
                  name="reachableNetwork"
                  value={formData.reachableNetwork || ''}
                  onChange={handleChange}
                  className="w-full p-3 rounded-xl border border-gray-200 text-xs bg-gray-50/80 outline-none"
                >
                  <option value="">Select size...</option>
                  <option value="Below 20">Below 20 contacts</option>
                  <option value="20–50">20–50 contacts</option>
                  <option value="51–100">51–100 contacts</option>
                  <option value="100+">100+ contacts</option>
                  <option value="Not sure">Not sure</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#5C534E] mb-1">
                  Time Available Weekly <span className="text-[#8D1B1C]">*</span>
                </label>
                <select
                  name="timeWeekly"
                  value={formData.timeWeekly || ''}
                  onChange={handleChange}
                  className="w-full p-3 rounded-xl border border-gray-200 text-xs bg-gray-50/80 outline-none"
                >
                  <option value="">Select hours...</option>
                  <option value="Below 3 hours">Below 3 hrs / week</option>
                  <option value="3–5 hours">3–5 hrs / week</option>
                  <option value="6–10 hours">6–10 hrs / week</option>
                  <option value="10+ hours">10+ hrs / week</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#5C534E] mb-1">
                  Preferred Model <span className="text-[#8D1B1C]">*</span>
                </label>
                <select
                  name="preferredModel"
                  value={formData.preferredModel || ''}
                  onChange={handleChange}
                  className="w-full p-3 rounded-xl border border-gray-200 text-xs bg-gray-50/80 outline-none"
                >
                  <option value="">Select model...</option>
                  <option value="Refer customers">Refer customers (Earn margin on orders)</option>
                  <option value="Buy approved stock and resell">Buy approved stock & resell directly</option>
                  <option value="Need guidance">Need guidance from Prabhukul team</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#5C534E] mb-1">
                  Expected Monthly Sales Target (Optional)
                </label>
                <select
                  name="salesTarget"
                  value={formData.salesTarget || ''}
                  onChange={handleChange}
                  className="w-full p-3 rounded-xl border border-gray-200 text-xs bg-gray-50/80 outline-none"
                >
                  <option value="">Select expected target...</option>
                  <option value="Below ₹5k">Below ₹5,000</option>
                  <option value="₹5–15k">₹5,000 – ₹15,000</option>
                  <option value="₹15–30k">₹15,000 – ₹30,000</option>
                  <option value="Above ₹30k">Above ₹30,000</option>
                  <option value="Undecided">Undecided / Flexible</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#5C534E] mb-1">
                  Motivation / What made you choose Prabhukul?
                </label>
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
                <label className="block text-xs font-bold uppercase tracking-wider text-[#5C534E] mb-1">
                  Shop Type <span className="text-[#8D1B1C]">*</span>
                </label>
                <select
                  name="shopType"
                  value={formData.shopType || ''}
                  onChange={handleChange}
                  className="w-full p-3 rounded-xl border border-gray-200 text-xs bg-gray-50/80 outline-none"
                >
                  <option value="">Select type...</option>
                  <option value="Kirana / Grocery">Kirana / Grocery Store</option>
                  <option value="Supermarket / Mart">Supermarket / Mart</option>
                  <option value="Spices Specialist">Dry Fruits & Food Specialties Store</option>
                  <option value="Organic / Wellness Store">Organic & Natural Store</option>
                  <option value="General Store">General Merchant Store</option>
                  <option value="Other">Other Retail Counter</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#5C534E] mb-1">
                  Years Operating <span className="text-[#8D1B1C]">*</span>
                </label>
                <select
                  name="yearsOperating"
                  value={formData.yearsOperating || ''}
                  onChange={handleChange}
                  className="w-full p-3 rounded-xl border border-gray-200 text-xs bg-gray-50/80 outline-none"
                >
                  <option value="">Select experience...</option>
                  <option value="Under 1 year">Under 1 year (New shop)</option>
                  <option value="1–3 years">1–3 years</option>
                  <option value="3–10 years">3–10 years</option>
                  <option value="10+ years">10+ years established</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#5C534E] mb-1">
                  Currently Sell Hing? <span className="text-[#8D1B1C]">*</span>
                </label>
                <select
                  name="sellsHingNow"
                  value={formData.sellsHingNow || ''}
                  onChange={handleChange}
                  className="w-full p-3 rounded-xl border border-gray-200 text-xs bg-gray-50/80 outline-none"
                >
                  <option value="">Select...</option>
                  <option value="Yes">Yes, actively sell Hing brands</option>
                  <option value="No">No, want to introduce quality Hing</option>
                </select>
              </div>
            </div>

            {formData.sellsHingNow === 'Yes' && (
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#5C534E] mb-1">
                  Which Hing brands do you currently keep on your shelf?
                </label>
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
                <label className="block text-xs font-bold uppercase tracking-wider text-[#5C534E] mb-1">
                  GST Status
                </label>
                <select
                  name="gstStatus"
                  value={formData.gstStatus || 'Not Registered'}
                  onChange={handleChange}
                  className="w-full p-3 rounded-xl border border-gray-200 text-xs bg-gray-50/80 outline-none"
                >
                  <option value="Not Registered">Not Registered / Composition</option>
                  <option value="Registered">Registered (GSTIN available)</option>
                  <option value="Applied">Applied for GST</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#5C534E] mb-1">
                  Expected First Order Budget <span className="text-[#8D1B1C]">*</span>
                </label>
                <select
                  name="expectedFirstOrder"
                  value={formData.expectedFirstOrder || ''}
                  onChange={handleChange}
                  className="w-full p-3 rounded-xl border border-gray-200 text-xs bg-gray-50/80 outline-none"
                >
                  <option value="">Select budget...</option>
                  <option value="Trial Batch">Trial Counter Display Batch</option>
                  <option value="₹5–10k">₹5,000 – ₹10,000</option>
                  <option value="₹10–25k">₹10,000 – ₹25,000</option>
                  <option value="Above ₹25k">Above ₹25,000 (Bulk stock)</option>
                  <option value="Need Price List First">Need Price List First</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#5C534E] mb-1">
                  Repeat Frequency Expected
                </label>
                <select
                  name="repeatFrequency"
                  value={formData.repeatFrequency || ''}
                  onChange={handleChange}
                  className="w-full p-3 rounded-xl border border-gray-200 text-xs bg-gray-50/80 outline-none"
                >
                  <option value="">Select frequency...</option>
                  <option value="Weekly replenishment">Weekly replenishment</option>
                  <option value="Monthly reorder">Monthly reorder</option>
                  <option value="As required / On-demand">As required / On-demand</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-[#5C534E] mb-1">
                FMCG Brands or Primary Distributor Source (Optional)
              </label>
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
                <label className="block text-xs font-bold uppercase tracking-wider text-[#5C534E] mb-1">
                  Food Business Type <span className="text-[#8D1B1C]">*</span>
                </label>
                <select
                  name="businessType"
                  value={formData.businessType || ''}
                  onChange={handleChange}
                  className="w-full p-3 rounded-xl border border-gray-200 text-xs bg-gray-50/80 outline-none"
                >
                  <option value="">Select type...</option>
                  <option value="Hotel / Resort">Hotel / Resort Kitchen</option>
                  <option value="Restaurant">Fine Dine / Family Restaurant</option>
                  <option value="Outdoor Caterer">Wedding & Banquet Caterer</option>
                  <option value="Cloud Kitchen / QSR">Cloud Kitchen / QSR Chain</option>
                  <option value="Institutional Canteen">Mess / Corporate Canteen</option>
                  <option value="Sweet / Namkeen Maker">Sweet / Farsan / Namkeen Maker</option>
                  <option value="Other">Other Food Establishment</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#5C534E] mb-1">
                  Number of Outlets <span className="text-[#8D1B1C]">*</span>
                </label>
                <select
                  name="outletsCount"
                  value={formData.outletsCount || '1'}
                  onChange={handleChange}
                  className="w-full p-3 rounded-xl border border-gray-200 text-xs bg-gray-50/80 outline-none"
                >
                  <option value="1">Single Outlet</option>
                  <option value="2–5">2–5 Outlets</option>
                  <option value="6–10">6–10 Outlets</option>
                  <option value="10+">10+ Chain Outlets</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#5C534E] mb-1">
                  Monthly Hing Consumption (Kg) <span className="text-[#8D1B1C]">*</span>
                </label>
                <select
                  name="monthlyHingRequirement"
                  value={formData.monthlyHingRequirement || ''}
                  onChange={handleChange}
                  className="w-full p-3 rounded-xl border border-gray-200 text-xs bg-gray-50/80 outline-none"
                >
                  <option value="">Select consumption...</option>
                  <option value="Under 1 kg">Under 1 Kg / month</option>
                  <option value="1–5 kg">1–5 Kg / month</option>
                  <option value="6–20 kg">6–20 Kg / month</option>
                  <option value="21–50 kg">21–50 Kg / month</option>
                  <option value="Above 50 kg">Above 50 Kg / month (Large Canteen)</option>
                  <option value="Not sure">Not sure yet</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#5C534E] mb-1">
                  Current Hing Usage
                </label>
                <select
                  name="currentHingUse"
                  value={formData.currentHingUse || ''}
                  onChange={handleChange}
                  className="w-full p-3 rounded-xl border border-gray-200 text-xs bg-gray-50/80 outline-none"
                >
                  <option value="">Select usage pattern...</option>
                  <option value="Regular daily commercial kitchen use">Regular daily use in tadka / curries</option>
                  <option value="Occasional / event based">Occasional / event based</option>
                  <option value="Not currently using hing">Not currently using hing</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#5C534E] mb-1">
                  Packaging Preference
                </label>
                <select
                  name="packagingPreference"
                  value={formData.packagingPreference || ''}
                  onChange={handleChange}
                  className="w-full p-3 rounded-xl border border-gray-200 text-xs bg-gray-50/80 outline-none"
                >
                  <option value="">Select pack format...</option>
                  <option value="Bulk packs (500g, 1kg, 5kg)">Bulk packs (500g, 1 Kg, 5 Kg bags)</option>
                  <option value="Small packs (50g, 100g bottles)">Small retail jars (50g, 100g)</option>
                  <option value="Both bulk and small packs">Both bulk & small packs</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#5C534E] mb-1">
                  Purchase Frequency Expected
                </label>
                <select
                  name="purchaseFrequency"
                  value={formData.purchaseFrequency || ''}
                  onChange={handleChange}
                  className="w-full p-3 rounded-xl border border-gray-200 text-xs bg-gray-50/80 outline-none"
                >
                  <option value="">Select frequency...</option>
                  <option value="Weekly kitchen supply">Weekly kitchen replenishment</option>
                  <option value="Monthly bulk indent">Monthly bulk indent</option>
                  <option value="As required / seasonal">As required / Event-wise</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-[#5C534E] mb-1">
                Biggest current supplier challenge?
              </label>
              <select
                name="supplierChallenge"
                value={formData.supplierChallenge || ''}
                onChange={handleChange}
                className="w-full p-3 rounded-xl border border-gray-200 text-xs bg-gray-50/80 outline-none"
              >
                <option value="None / Looking for best quality">None / Looking for authentic Hathras Hing</option>
                <option value="Inconsistent Aroma & Quality">Inconsistent Aroma & Potency across batches</option>
                <option value="High Price / Middlemen Margin">High Price / Middlemen Trading Margins</option>
                <option value="Delayed Delivery & Supply Shortage">Delayed Delivery & Stockout Shortages</option>
                <option value="Adulteration issues">Fear of chemical adulteration / weak smell</option>
              </select>
            </div>
          </div>
        )}

        {/* E. WHOLESALE / BULK SPECIFIC */}
        {cid === 'WHOLESALE_BULK' && (
          <div className="space-y-4 pt-3 border-t border-gray-100">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#5C534E] mb-1">
                  Wholesale Business Model <span className="text-[#8D1B1C]">*</span>
                </label>
                <select
                  name="businessType"
                  value={formData.businessType || ''}
                  onChange={handleChange}
                  className="w-full p-3 rounded-xl border border-gray-200 text-xs bg-gray-50/80 outline-none"
                >
                  <option value="Wholesaler / Mandi Trader">Grain / Spice Mandi Wholesaler</option>
                  <option value="Semi-Wholesaler">Semi-Wholesaler / Regional Trader</option>
                  <option value="Food Manufacturer">Snacks / Namkeen / Pickle Manufacturer</option>
                  <option value="Institutional Supplier">Institutional Government / Military Canteen Supplier</option>
                  <option value="Other">Other Bulk Buyer</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#5C534E] mb-1">
                  Procurement Pattern <span className="text-[#8D1B1C]">*</span>
                </label>
                <select
                  name="orderPattern"
                  value={formData.orderPattern || ''}
                  onChange={handleChange}
                  className="w-full p-3 rounded-xl border border-gray-200 text-xs bg-gray-50/80 outline-none"
                >
                  <option value="">Select pattern...</option>
                  <option value="One-time bulk order">One-time bulk order</option>
                  <option value="Monthly recurring contract">Monthly recurring contract</option>
                  <option value="Quarterly seasonal buying">Quarterly seasonal buying</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#5C534E] mb-1">
                  Expected Order Value
                </label>
                <select
                  name="expectedOrderValue"
                  value={formData.expectedOrderValue || ''}
                  onChange={handleChange}
                  className="w-full p-3 rounded-xl border border-gray-200 text-xs bg-gray-50/80 outline-none"
                >
                  <option value="₹25k–50k">₹25,000 – ₹50,000</option>
                  <option value="₹50k–1 Lakh">₹50,000 – ₹1 Lakh</option>
                  <option value="₹1–5 Lakhs">₹1 Lakh – ₹5 Lakhs</option>
                  <option value="Above ₹5 Lakhs">Above ₹5 Lakhs</option>
                  <option value="Need Price Quotation">Need Price Quotation First</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#5C534E] mb-1">
                  Customer Network Served (Retailers / Cities / Institutions)
                </label>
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
                <label className="block text-xs font-bold uppercase tracking-wider text-[#5C534E] mb-1">
                  GSTIN / Tax ID (Optional)
                </label>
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
                <label className="block text-xs font-bold uppercase tracking-wider text-[#5C534E] mb-1">
                  Active Retailers Served in Network <span className="text-[#8D1B1C]">*</span>
                </label>
                <select
                  name="activeOutletsCount"
                  value={formData.activeOutletsCount || ''}
                  onChange={handleChange}
                  className="w-full p-3 rounded-xl border border-gray-200 text-xs bg-gray-50/80 outline-none"
                >
                  <option value="">Select counter count...</option>
                  <option value="Under 50 outlets">Under 50 retail outlets</option>
                  <option value="50–100 outlets">50–100 active counters</option>
                  <option value="100–300 outlets">100–300 active grocery shops</option>
                  <option value="300+ outlets">300+ strong retail distribution network</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#5C534E] mb-1">
                  Initial Stock / Working Capital Capacity <span className="text-[#8D1B1C]">*</span>
                </label>
                <select
                  name="initialStockCapacity"
                  value={formData.initialStockCapacity || ''}
                  onChange={handleChange}
                  className="w-full p-3 rounded-xl border border-gray-200 text-xs bg-gray-50/80 outline-none"
                >
                  <option value="">Select investment readiness...</option>
                  <option value="Below ₹1 Lakh">Below ₹1 Lakh</option>
                  <option value="₹1–3 Lakhs">₹1 Lakh – ₹3 Lakhs</option>
                  <option value="₹3–5 Lakhs">₹3 Lakhs – ₹5 Lakhs</option>
                  <option value="Above ₹5 Lakhs">Above ₹5 Lakhs</option>
                  <option value="Discuss commercial terms">Discuss commercial terms / credit</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#5C534E] mb-1">
                  Working Capital Readiness <span className="text-[#8D1B1C]">*</span>
                </label>
                <select
                  name="workingCapitalReady"
                  value={formData.workingCapitalReady || ''}
                  onChange={handleChange}
                  className="w-full p-3 rounded-xl border border-gray-200 text-xs bg-gray-50/80 outline-none"
                >
                  <option value="">Select status...</option>
                  <option value="Immediate Funds Ready">Immediate working capital ready</option>
                  <option value="Within 15 days">Funds available within 15 days</option>
                  <option value="Prefer to discuss credit/terms">Prefer to discuss terms first</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#5C534E] mb-1">
                  Sales Team Strength
                </label>
                <select
                  name="salesTeamSize"
                  value={formData.salesTeamSize || ''}
                  onChange={handleChange}
                  className="w-full p-3 rounded-xl border border-gray-200 text-xs bg-gray-50/80 outline-none"
                >
                  <option value="Self / 1–2 delivery personnel">Self / 1–2 delivery boys</option>
                  <option value="3–5 sales representatives">3–5 sales representatives</option>
                  <option value="5–10 sales personnel">5–10 sales personnel</option>
                  <option value="10+ dedicated field team">10+ dedicated field team</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#5C534E] mb-1">
                  Warehouse & Vehicles Logistics
                </label>
                <select
                  name="warehouseStatus"
                  value={formData.warehouseStatus || ''}
                  onChange={handleChange}
                  className="w-full p-3 rounded-xl border border-gray-200 text-xs bg-gray-50/80 outline-none"
                >
                  <option value="Owned warehouse with delivery vehicles">Owned warehouse with delivery vehicles</option>
                  <option value="Rented commercial warehouse">Rented commercial warehouse</option>
                  <option value="Shop storage only">Shop storage only</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#5C534E] mb-1">
                  Existing Brands & Categories Handled
                </label>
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
                <label className="block text-xs font-bold uppercase tracking-wider text-[#5C534E] mb-1">
                  Brand / Launch Support Needed from Prabhukul
                </label>
                <select
                  name="supportNeeded"
                  value={formData.supportNeeded || ''}
                  onChange={handleChange}
                  className="w-full p-3 rounded-xl border border-gray-200 text-xs bg-gray-50/80 outline-none"
                >
                  <option value="">Select support needed...</option>
                  <option value="Sampling & Counter Display Units">Sampling & Retail Counter Display Units</option>
                  <option value="Marketing collaterals & Banners">Marketing collaterals & Banners</option>
                  <option value="Sales team training on Hing purity">Sales team training on Hing purity</option>
                  <option value="Area exclusivity & aggressive margins">Area exclusivity & aggressive margins</option>
                  <option value="All of the above">Comprehensive launch support</option>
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
                <label className="block text-xs font-bold uppercase tracking-wider text-[#5C534E] mb-1">
                  Buyer Profile <span className="text-[#8D1B1C]">*</span>
                </label>
                <select
                  name="buyerType"
                  value={formData.buyerType || ''}
                  onChange={handleChange}
                  className="w-full p-3 rounded-xl border border-gray-200 text-xs bg-gray-50/80 outline-none"
                >
                  <option value="Importer">Direct Importer</option>
                  <option value="Overseas Distributor">Overseas FMCG Distributor</option>
                  <option value="Supermarket Chain">Ethnic / Asian Supermarket Chain</option>
                  <option value="Food Manufacturer">Overseas Food Manufacturer</option>
                  <option value="Trading Agent">Trading Agent / Broker</option>
                  <option value="Other">Other Overseas Entity</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#5C534E] mb-1">
                  Currently Import Hing? <span className="text-[#8D1B1C]">*</span>
                </label>
                <select
                  name="currentHingImports"
                  value={formData.currentHingImports || ''}
                  onChange={handleChange}
                  className="w-full p-3 rounded-xl border border-gray-200 text-xs bg-gray-50/80 outline-none"
                >
                  <option value="No, new category for us">No, new product category for us</option>
                  <option value="Yes, actively importing">Yes, actively importing Indian spices/hing</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#5C534E] mb-1">
                  Target Shipment Size <span className="text-[#8D1B1C]">*</span>
                </label>
                <select
                  name="frequency"
                  value={formData.frequency || ''}
                  onChange={handleChange}
                  className="w-full p-3 rounded-xl border border-gray-200 text-xs bg-gray-50/80 outline-none"
                >
                  <option value="LCL / Pallet Air Cargo">LCL / Pallet Air Cargo (Trial)</option>
                  <option value="20ft Full Container Load">20ft Full Container Load (FCL)</option>
                  <option value="40ft Container Load">40ft Container Load</option>
                  <option value="Monthly container / regular">Monthly regular contract</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#5C534E] mb-1">
                  Destination Port / City <span className="text-[#8D1B1C]">*</span>
                </label>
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
                <label className="block text-xs font-bold uppercase tracking-wider text-[#5C534E] mb-1">
                  Incoterms Preference
                </label>
                <select
                  name="incoterms"
                  value={formData.incoterms || 'FOB Mundra / Nhava Sheva'}
                  onChange={handleChange}
                  className="w-full p-3 rounded-xl border border-gray-200 text-xs bg-gray-50/80 outline-none"
                >
                  <option value="FOB Mundra / Nhava Sheva">FOB Mundra / Nhava Sheva (India)</option>
                  <option value="CIF Destination Port">CIF Destination Port</option>
                  <option value="Ex-Works Hathras Factory">Ex-Works Hathras Factory</option>
                  <option value="Need Guidance">Need Shipping Guidance</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#5C534E] mb-1">
                  Company Website / IEC / LinkedIn
                </label>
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
                <label className="block text-xs font-bold uppercase tracking-wider text-[#5C534E] mb-1">
                  Brand Status <span className="text-[#8D1B1C]">*</span>
                </label>
                <select
                  name="brandStatus"
                  value={formData.brandStatus || ''}
                  onChange={handleChange}
                  className="w-full p-3 rounded-xl border border-gray-200 text-xs bg-gray-50/80 outline-none"
                >
                  <option value="New brand launch">New brand launch (Startup)</option>
                  <option value="Existing sales & looking for new contract packer">Existing brand looking for better contract packer</option>
                  <option value="Under trademark registration">Under trademark registration</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#5C534E] mb-1">
                  Initial Batch Volume <span className="text-[#8D1B1C]">*</span>
                </label>
                <select
                  name="batchVolume"
                  value={formData.batchVolume || ''}
                  onChange={handleChange}
                  className="w-full p-3 rounded-xl border border-gray-200 text-xs bg-gray-50/80 outline-none"
                >
                  <option value="500–1,000 units (Starter MOQ)">500–1,000 units (Starter MOQ)</option>
                  <option value="1,000–5,000 units">1,000–5,000 units</option>
                  <option value="Above 5,000 units">5,000–10,000 units</option>
                  <option value="10,000+ units batch">10,000+ units batch</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#5C534E] mb-1">
                  Artwork & Packaging Readiness
                </label>
                <select
                  name="specClarity"
                  value={formData.specClarity || ''}
                  onChange={handleChange}
                  className="w-full p-3 rounded-xl border border-gray-200 text-xs bg-gray-50/80 outline-none"
                >
                  <option value="Need Prabhukul to provide packaging bottles/labels">Need Prabhukul to provide jars & standard packaging</option>
                  <option value="Fully finalized artwork & specifications ready">Fully finalized label artwork & barcode ready</option>
                  <option value="Will supply own printed containers">Will supply own printed containers</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#5C534E] mb-1">
                  Need Pre-Production Product Samples?
                </label>
                <select
                  name="sampleRequest"
                  value={formData.sampleRequest || ''}
                  onChange={handleChange}
                  className="w-full p-3 rounded-xl border border-gray-200 text-xs bg-gray-50/80 outline-none"
                >
                  <option value="Yes, please courier formulation samples">Yes, please courier formulation samples</option>
                  <option value="No, ready for direct production batch">No, ready for direct commercial production</option>
                  <option value="Would like to visit Hathras factory first">Would like to visit Hathras factory first</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#5C534E] mb-1">
                  FSSAI / Business Registration Status
                </label>
                <select
                  name="fssaiStatus"
                  value={formData.fssaiStatus || ''}
                  onChange={handleChange}
                  className="w-full p-3 rounded-xl border border-gray-200 text-xs bg-gray-50/80 outline-none"
                >
                  <option value="FSSAI License Active">FSSAI License Active</option>
                  <option value="FSSAI Applied / In Process">FSSAI Applied / In Process</option>
                  <option value="Need Prabhukul Guidance for FSSAI">Need Prabhukul guidance for FSSAI compliance</option>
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
                <label className="block text-xs font-bold uppercase tracking-wider text-[#5C534E] mb-1">
                  Industrial Application <span className="text-[#8D1B1C]">*</span>
                </label>
                <select
                  name="businessType"
                  value={formData.businessType || ''}
                  onChange={handleChange}
                  className="w-full p-3 rounded-xl border border-gray-200 text-xs bg-gray-50/80 outline-none"
                >
                  <option value="Hing Manufacturer / Compounder">Hing Compounding / Repacking Unit</option>
                  <option value="Herbal / Botanical Processor">Herbal Extract & Botanical Processor</option>
                  <option value="Food Processing Factory">Commercial Food Processing Factory</option>
                  <option value="Raw Material Exporter / Trader">Raw Material Exporter / Mandi Trader</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#5C534E] mb-1">
                  Raw Hing Grade / Form <span className="text-[#8D1B1C]">*</span>
                </label>
                <select
                  name="rawMaterialForm"
                  value={formData.rawMaterialForm || ''}
                  onChange={handleChange}
                  className="w-full p-3 rounded-xl border border-gray-200 text-xs bg-gray-50/80 outline-none"
                >
                  <option value="Kabuli Khada Tears (Lump)">Kabuli Khada Tears (Pure Lump)</option>
                  <option value="Raw Hing Paste / Milk Grade">Raw Hing Paste / Milk Grade</option>
                  <option value="Brown Khada Resin">Brown Khada Resin Material</option>
                  <option value="High Potency Compounded Base">High Potency Compounded Base</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#5C534E] mb-1">
                  Batch Quantity (Kgs) <span className="text-[#8D1B1C]">*</span>
                </label>
                <select
                  name="quantityRange"
                  value={formData.quantityRange || ''}
                  onChange={handleChange}
                  className="w-full p-3 rounded-xl border border-gray-200 text-xs bg-gray-50/80 outline-none"
                >
                  <option value="10–25 kg (Trial Sample)">10–25 Kg (Commercial Trial)</option>
                  <option value="25–100 kg">25–100 Kg</option>
                  <option value="100–500 kg">100–500 Kg</option>
                  <option value="500+ kg bulk batch">500+ Kg bulk batch</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#5C534E] mb-1">
                  Procurement Frequency
                </label>
                <select
                  name="orderPattern"
                  value={formData.orderPattern || ''}
                  onChange={handleChange}
                  className="w-full p-3 rounded-xl border border-gray-200 text-xs bg-gray-50/80 outline-none"
                >
                  <option value="One-time trial batch">One-time trial batch</option>
                  <option value="Monthly raw material supply">Monthly raw material contract</option>
                  <option value="Quarterly bulk dispatch">Quarterly bulk dispatch</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#5C534E] mb-1">
                  Target Price Range per Kg (Optional)
                </label>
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
                <label className="block text-xs font-bold uppercase tracking-wider text-[#5C534E] mb-1">
                  You are enquiring as: <span className="text-[#8D1B1C]">*</span>
                </label>
                <select
                  name="enquiryProfile"
                  value={formData.enquiryProfile || ''}
                  onChange={handleChange}
                  className="w-full p-3 rounded-xl border border-gray-200 text-xs bg-gray-50/80 outline-none"
                >
                  <option value="">Select your profile...</option>
                  <option value="Individual Consumer / Family Kitchen">Individual Consumer / Family Kitchen</option>
                  <option value="Retailer / Shopkeeper">Retailer / Shopkeeper</option>
                  <option value="Restaurant / Food Caterer">Restaurant / Food Caterer</option>
                  <option value="Wholesale / Distributor Candidate">Wholesale / Distributor Candidate</option>
                  <option value="Other Business / Corporate Gifting">Other Business / Corporate Gifting</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#5C534E] mb-1">
                  Primary Area of Interest <span className="text-[#8D1B1C]">*</span>
                </label>
                <select
                  name="interestArea"
                  value={formData.interestArea || ''}
                  onChange={handleChange}
                  className="w-full p-3 rounded-xl border border-gray-200 text-xs bg-gray-50/80 outline-none"
                >
                  <option value="">Select interest...</option>
                  <option value="Hing Quality & Purity Testing Advice">Hing Quality & Purity Guidance</option>
                  <option value="Product Samples & Price List">Product Samples & Price List</option>
                  <option value="Bulk Purchase Quotation">Bulk Purchase Quotation</option>
                  <option value="Partnership / Reselling Opportunity">Partnership / Reselling Opportunity</option>
                  <option value="Other Query">Other Query</option>
                </select>
              </div>
            </div>
          </div>
        )}

        {/* Product Multi-select (For relevant B2B categories) */}
        {['RETAILER', 'HORECA', 'WHOLESALE_BULK', 'DISTRIBUTOR_SUPER_STOCKIST', 'EXPORT', 'PRIVATE_LABEL'].includes(cid) && (
          <div className="pt-2">
            <label className="block text-xs font-bold uppercase tracking-wider text-[#5C534E] mb-1.5">
              Select Products Required (Click all that apply)
            </label>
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
            <label className="block text-xs font-bold uppercase tracking-wider text-[#5C534E] mb-1">
              Purchase / Launch Timeline <span className="text-[#8D1B1C]">*</span>
            </label>
            <select
              name="timeline"
              value={formData.timeline || 'Immediately'}
              onChange={handleChange}
              className="w-full p-3 rounded-xl border border-gray-200 text-xs bg-gray-50/80 outline-none focus:border-[#8D1B1C]"
            >
              <option value="Immediately">Immediately (Ready to order)</option>
              <option value="Within 7 days">Within 7 days</option>
              <option value="Within 30 days">Within 30 days</option>
              <option value="1–3 months">1–3 months</option>
              <option value="Exploring & planning">Exploring & planning</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-[#5C534E] mb-1">
              Preferred Contact Time / Window
            </label>
            <select
              name="preferredContactTime"
              value={formData.preferredContactTime || 'Anytime during business hours'}
              onChange={handleChange}
              className="w-full p-3 rounded-xl border border-gray-200 text-xs bg-gray-50/80 outline-none focus:border-[#8D1B1C]"
            >
              <option value="Anytime during business hours">Anytime during business hours</option>
              <option value="Morning (10 AM – 1 PM)">Morning (10 AM – 1 PM)</option>
              <option value="Afternoon (1 PM – 5 PM)">Afternoon (1 PM – 5 PM)</option>
              <option value="Evening (5 PM – 8 PM)">Evening (5 PM – 8 PM)</option>
              <option value="WhatsApp message first">WhatsApp message first</option>
            </select>
          </div>
        </div>

        {/* Notes / Special Instructions Textarea */}
        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-[#5C534E] mb-1">
            Additional Requirement Details / Specific Questions
          </label>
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
    <div className="min-h-screen bg-gradient-to-b from-[#FDFBF7] via-[#F8F3EA] to-[#F3EDE0] py-6 sm:py-12 px-4 sm:px-6 relative overflow-hidden">
      
      {/* Subtle Luxury Background Accents */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[1000px] h-[500px] bg-gradient-to-b from-[#D4A64A]/10 via-[#8D1B1C]/5 to-transparent blur-3xl pointer-events-none" />
      <div className="absolute top-40 -left-20 w-72 h-72 bg-[#D4A64A]/15 rounded-full blur-2xl pointer-events-none" />
      <div className="absolute top-80 -right-20 w-80 h-80 bg-[#8D1B1C]/10 rounded-full blur-2xl pointer-events-none" />

      {/* Main Page Header */}
      <div className="max-w-3xl mx-auto text-center mb-8 sm:mb-12 relative z-10">
        
        {/* Luxury Badge */}
        <div className="inline-flex items-center gap-2 bg-white/90 backdrop-blur-md px-4 py-1.5 rounded-full text-[11px] font-extrabold tracking-[0.2em] uppercase text-[#8D1B1C] shadow-sm border border-[#E6B747]/40 mb-4">
          <Sparkles className="w-3.5 h-3.5 text-[#C8922A]" />
          <span>PRABHUKUL CONNECT PORTAL</span>
        </div>

        {/* Brand Headline */}
        <h1 className="font-serif text-3xl sm:text-5xl font-black text-[#2D0B0C] tracking-tight">
          Welcome to Prabhukul<span className="text-[#8D1B1C]">®</span>
        </h1>

        {/* Subtitle with decorative golden dividers */}
        <div className="flex items-center justify-center gap-3 mt-3">
          <div className="h-[1px] w-8 sm:w-16 bg-gradient-to-r from-transparent to-[#C8922A]" />
          <p className="text-xs sm:text-sm text-[#8D1B1C] font-extrabold tracking-[0.18em] uppercase">
            Select Your Enquiry & Partnership Category
          </p>
          <div className="h-[1px] w-8 sm:w-16 bg-gradient-to-l from-transparent to-[#C8922A]" />
        </div>

        <p className="text-xs sm:text-sm text-stone-600 mt-2.5 max-w-lg mx-auto leading-relaxed">
          Whether you want to order for home use, partner with us locally, or procure wholesale Hathras Hing in bulk — we are here to support you.
        </p>

        {/* Modern Compact Retail Strip */}
        <div className="mt-5 inline-flex flex-wrap items-center justify-center gap-2 bg-gradient-to-r from-[#8D1B1C] via-[#781718] to-[#5C1011] text-white px-4 py-2.5 rounded-2xl shadow-md border border-[#E6B747]/40 hover:shadow-lg transition-all">
          <span className="text-base">🛒</span>
          <span className="text-xs font-semibold text-amber-100">Looking for Kitchen or Home Use?</span>
          <button
            onClick={() => navigate('/shop')}
            className="ml-1 bg-gradient-to-r from-[#E6B747] to-[#D4A64A] hover:brightness-105 text-[#2D0B0C] px-3.5 py-1 rounded-xl font-bold text-[11px] uppercase tracking-wider flex items-center gap-1 shadow-xs cursor-pointer"
          >
            <span>Visit Store</span>
            <ArrowRight className="w-3 h-3" />
          </button>
        </div>
      </div>

      {/* 10 Clickable Category Cards Grid (Refined Royal Cards) */}
      <div className="max-w-5xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5 relative z-10">
        {CATEGORIES.map((cat, idx) => (
          <div
            key={cat.id}
            onClick={() => handleCardClick(cat)}
            className={`group relative p-5 sm:p-6 rounded-2xl sm:rounded-3xl cursor-pointer transition-all duration-300 ease-out 
              bg-white/85 hover:bg-white backdrop-blur-md border border-[#E8DDD0] shadow-[0_4px_20px_rgba(45,11,12,0.04)]
              hover:shadow-[0_16px_36px_rgba(141,27,28,0.12)] hover:border-[#D4A64A] 
              hover:-translate-y-1 active:scale-[0.99] overflow-hidden flex flex-col justify-between`}
          >
            {/* Top Golden Accent Glow on Hover */}
            <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-[#8D1B1C] via-[#E6B747] to-[#8D1B1C] opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
            
            {/* Ambient Background Gradient Glow on Hover */}
            <div className="absolute -top-10 -right-10 w-28 h-28 bg-gradient-to-br from-[#E6B747]/20 via-[#8D1B1C]/10 to-transparent rounded-full blur-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none" />

            <div>
              <div className="flex items-start justify-between gap-3 mb-3">
                <div className="flex items-center gap-3">
                  <span className="text-2xl sm:text-3xl w-12 h-12 rounded-2xl bg-[#FAF6F0] border border-[#E8DDD0] flex items-center justify-center shrink-0 group-hover:scale-108 group-hover:bg-[#FFFDF9] transition-all duration-300 shadow-2xs">
                    {cat.icon}
                  </span>
                  <div className="min-w-0">
                    <span className="text-[10px] font-extrabold tracking-wider uppercase px-2 py-0.5 rounded-full bg-[#FAF6F0] text-[#8D1B1C] border border-[#E8DDD0] inline-block mb-0.5">
                      {cat.badge}
                    </span>
                    <h3 className="font-serif text-base sm:text-lg font-bold text-[#2D0B0C] group-hover:text-[#8D1B1C] transition-colors truncate">
                      {idx + 1}. {cat.title}
                    </h3>
                  </div>
                </div>
              </div>
              <p className="text-xs text-stone-600 leading-relaxed pl-1">
                {cat.subtitle}
              </p>
            </div>

            <div className="mt-4 pt-3 border-t border-stone-100 flex items-center justify-between">
              <span className="text-xs font-bold text-[#8D1B1C] group-hover:text-[#6c1415] group-hover:translate-x-1 transition-all duration-300 flex items-center gap-1.5">
                {cat.btn} <ArrowRight className="w-3.5 h-3.5" />
              </span>
              <span className="w-7 h-7 rounded-xl bg-[#FAF6F0] group-hover:bg-[#8D1B1C] group-hover:text-white text-[#8D1B1C] border border-[#E8DDD0] flex items-center justify-center transition-all duration-300 shadow-2xs">
                <ChevronRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
              </span>
            </div>
          </div>
        ))}
      </div>

      {/* Trust & Heritage Bottom Bar */}
      <div className="max-w-4xl mx-auto mt-16 text-center border-t border-[#D4A64A]/30 pt-10">
        <h4 className="font-serif text-xl font-bold text-[#2D0B0C] mb-4">
          Why Partner with Prabhukul®?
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
          <div className="bg-white rounded-3xl w-full max-w-2xl overflow-hidden shadow-2xl border border-white/20 animate-in zoom-in-95 duration-200 flex flex-col max-h-[92vh]">
            
            {/* Modal Header */}
            <div className="bg-[#8D1B1C] p-5 text-white flex items-center justify-between shrink-0">
              <div className="flex items-center gap-3">
                <span className="text-3xl">{selectedCat.icon}</span>
                <div>
                  <h3 className="font-serif text-lg sm:text-xl font-bold">
                    {selectedCat.title}
                  </h3>
                  <p className="text-xs text-[#E6B747] font-medium tracking-wide">
                    {selectedCat.badge} • Qualification Form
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
                    Thank You for Connecting with Prabhukul®
                  </h4>
                  <p className="text-xs text-gray-500 mb-4">
                    Enquiry Reference ID: <span className="font-mono font-bold text-[#8D1B1C]">{successData.enquiryId}</span>
                  </p>
                  <p className="text-xs text-gray-600 max-w-md mx-auto leading-relaxed">
                    Your enquiry has been submitted successfully. Our team will review your requirement and contact you using the details provided. Please keep your enquiry reference number for future communication.
                  </p>
                  <div className="mt-6 flex flex-col sm:flex-row gap-2 justify-center">
                    <button
                      onClick={() => setSelectedCat(null)}
                      className="px-6 py-2.5 bg-[#8D1B1C] text-white rounded-xl text-xs font-bold hover:bg-[#6c1415] transition-colors"
                    >
                      Done / Back to Categories
                    </button>
                    <a
                      href={`https://wa.me/917017268682?text=${encodeURIComponent(`Namaste, I submitted enquiry ref: ${successData.enquiryId} for ${successData.category}.`)}`}
                      target="_blank"
                      rel="noreferrer"
                      className="px-6 py-2.5 bg-emerald-600 text-white rounded-xl text-xs font-bold hover:bg-emerald-700 transition-colors flex items-center justify-center gap-1.5"
                    >
                      <MessageSquare className="w-4 h-4" /> Direct WhatsApp Connect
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
                        <span>Registering & Routing Enquiry...</span>
                      ) : (
                        <>
                          <span>Submit Official Enquiry</span>
                          <ArrowRight className="w-4 h-4" />
                        </>
                      )}
                    </button>
                    <p className="text-[11px] text-gray-400 text-center mt-2 flex items-center justify-center gap-1">
                      <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                      Encrypted transmission • Direct Hathras Factory Contact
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
