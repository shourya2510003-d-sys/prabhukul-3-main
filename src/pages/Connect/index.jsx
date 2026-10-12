import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { db } from '../../services/firebase';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { X, CheckCircle, ArrowRight } from 'lucide-react';

const categories = [
  { id: 'HOME_USE', icon: '🛒', title: 'Home Use', subtitle: 'For Family & Personal Use', btn: 'Shop Now', link: '/shop' },
  { id: 'HOME_PARTNER', icon: '🤝', title: 'Home Partner', subtitle: 'Sell Prabhukul From Your Home', btn: 'Start Selling' },
  { id: 'RETAILER', icon: '🏪', title: 'Retailer', subtitle: 'For grocery & FMCG stores', btn: 'Retailer Enquiry' },
  { id: 'HORECA', icon: '🍽️', title: 'HoReCa', subtitle: 'For Hotels, Restaurants & Caterers', btn: 'HoReCa Enquiry' },
  { id: 'WHOLESALE', icon: '📦', title: 'Wholesale / Bulk Buyer', subtitle: 'For wholesalers & institutional buyers', btn: 'Wholesale Enquiry' },
  { id: 'DISTRIBUTOR', icon: '🚚', title: 'Distributor / Super Stockist', subtitle: 'Pan-India Distribution Opportunities', btn: 'Distribution Enquiry' },
  { id: 'EXPORT', icon: '🌍', title: 'Export', subtitle: 'International distribution & bulk buying', btn: 'Export Enquiry' },
  { id: 'PRIVATE_LABEL', icon: '🏷️', title: 'Private / White Label', subtitle: 'Want to sell under your own brand?', btn: 'White Label Enquiry' },
  { id: 'RAW_HING', icon: '🌿', title: 'Raw Hing', subtitle: 'Purchase raw hing material in bulk', btn: 'Bulk Raw Hing Enquiry' },
  { id: 'NOT_SURE', icon: '❓', title: 'Not Sure', subtitle: 'Have a general query?', btn: 'General Enquiry' }
];

export default function ConnectPage() {
  const navigate = useNavigate();
  const [selectedCat, setSelectedCat] = useState(null);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [formData, setFormData] = useState({});

  const handleCardClick = (cat) => {
    if (cat.link) {
      navigate(cat.link);
    } else {
      setSelectedCat(cat);
      setSuccess(false);
      setFormData({});
    }
  };

  const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await addDoc(collection(db, 'leads'), {
        ...formData,
        category: selectedCat.id,
        categoryTitle: selectedCat.title,
        createdAt: serverTimestamp(),
        source: 'QR_Landing_Page'
      });
      setSuccess(true);
      setTimeout(() => {
        setSelectedCat(null);
      }, 3000);
    } catch (err) {
      alert("Failed to submit enquiry. Please try again.");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const renderFormFields = () => {
    const cat = selectedCat?.id;
    // Common fields
    const common = (
      <>
        <div className="mb-4"><label className="block text-xs font-bold text-[#5C534E] mb-1">Full Name *</label><input required name="name" onChange={handleChange} className="w-full border border-gray-300 p-3 rounded bg-gray-50 focus:border-[#8D1B1C] outline-none" /></div>
        <div className="mb-4"><label className="block text-xs font-bold text-[#5C534E] mb-1">Mobile / WhatsApp *</label><input required type="tel" name="phone" onChange={handleChange} className="w-full border border-gray-300 p-3 rounded bg-gray-50 focus:border-[#8D1B1C] outline-none" /></div>
        <div className="mb-4"><label className="block text-xs font-bold text-[#5C534E] mb-1">City *</label><input required name="city" onChange={handleChange} className="w-full border border-gray-300 p-3 rounded bg-gray-50 focus:border-[#8D1B1C] outline-none" /></div>
      </>
    );

    if (cat === 'HOME_PARTNER') {
      return (
        <>
          {common}
          <div className="mb-4"><label className="block text-xs font-bold text-[#5C534E] mb-1">Your Society / Area</label><input name="area" onChange={handleChange} className="w-full border border-gray-300 p-3 rounded bg-gray-50" /></div>
        </>
      );
    }
    if (cat === 'HORECA') {
      return (
        <>
          <div className="mb-4"><label className="block text-xs font-bold text-[#5C534E] mb-1">Business / Restaurant Name *</label><input required name="businessName" onChange={handleChange} className="w-full border border-gray-300 p-3 rounded bg-gray-50" /></div>
          {common}
          <div className="mb-4"><label className="block text-xs font-bold text-[#5C534E] mb-1">Business Type</label>
            <select name="businessType" onChange={handleChange} className="w-full border border-gray-300 p-3 rounded bg-gray-50">
              <option value="">Select...</option>
              <option value="Hotel">Hotel</option>
              <option value="Restaurant">Restaurant</option>
              <option value="Caterer">Caterer</option>
              <option value="Cloud Kitchen">Cloud Kitchen</option>
              <option value="Banquet">Banquet</option>
              <option value="Other">Other</option>
            </select>
          </div>
          <div className="mb-4"><label className="block text-xs font-bold text-[#5C534E] mb-1">Approx. Monthly Quantity *</label><input required name="quantity" onChange={handleChange} className="w-full border border-gray-300 p-3 rounded bg-gray-50" /></div>
        </>
      );
    }
    if (cat === 'DISTRIBUTOR') {
      return (
        <>
          <div className="mb-4"><label className="block text-xs font-bold text-[#5C534E] mb-1">Company / Firm Name *</label><input required name="businessName" onChange={handleChange} className="w-full border border-gray-300 p-3 rounded bg-gray-50" /></div>
          {common}
          <div className="mb-4"><label className="block text-xs font-bold text-[#5C534E] mb-1">Current Distribution Network / Existing Brands</label><input name="existingBrands" onChange={handleChange} className="w-full border border-gray-300 p-3 rounded bg-gray-50" /></div>
          <div className="mb-4"><label className="block text-xs font-bold text-[#5C534E] mb-1">Number of Retailers Served</label><input name="retailersCount" type="number" onChange={handleChange} className="w-full border border-gray-300 p-3 rounded bg-gray-50" /></div>
        </>
      );
    }
    if (cat === 'EXPORT') {
      return (
        <>
          <div className="mb-4"><label className="block text-xs font-bold text-[#5C534E] mb-1">Company Name *</label><input required name="businessName" onChange={handleChange} className="w-full border border-gray-300 p-3 rounded bg-gray-50" /></div>
          <div className="mb-4"><label className="block text-xs font-bold text-[#5C534E] mb-1">Contact Person *</label><input required name="name" onChange={handleChange} className="w-full border border-gray-300 p-3 rounded bg-gray-50" /></div>
          <div className="mb-4"><label className="block text-xs font-bold text-[#5C534E] mb-1">WhatsApp (with country code) *</label><input required name="phone" onChange={handleChange} className="w-full border border-gray-300 p-3 rounded bg-gray-50" /></div>
          <div className="mb-4"><label className="block text-xs font-bold text-[#5C534E] mb-1">Email *</label><input required type="email" name="email" onChange={handleChange} className="w-full border border-gray-300 p-3 rounded bg-gray-50" /></div>
          <div className="mb-4"><label className="block text-xs font-bold text-[#5C534E] mb-1">Destination Country *</label><input required name="country" onChange={handleChange} className="w-full border border-gray-300 p-3 rounded bg-gray-50" /></div>
        </>
      );
    }

    // Default for Retailer, Wholesale, Private Label, Raw Hing
    return (
      <>
        <div className="mb-4"><label className="block text-xs font-bold text-[#5C534E] mb-1">Business / Company Name *</label><input required name="businessName" onChange={handleChange} className="w-full border border-gray-300 p-3 rounded bg-gray-50" /></div>
        {common}
        <div className="mb-4"><label className="block text-xs font-bold text-[#5C534E] mb-1">Requirement Details / Approx Quantity *</label><textarea required name="requirement" rows="2" onChange={handleChange} className="w-full border border-gray-300 p-3 rounded bg-gray-50 outline-none focus:border-[#8D1B1C]"></textarea></div>
      </>
    );
  };

  return (
    <div className="min-h-screen bg-[#F8F3EA] py-10 px-4 sm:px-6">
      
      {/* Top Banner for Regular Shoppers */}
      <div className="max-w-4xl mx-auto mb-8 bg-[#8D1B1C] text-white p-4 sm:p-5 rounded-2xl flex flex-col sm:flex-row items-center justify-between gap-4 shadow-lg border border-[#E6B747]/40">
        <div className="flex items-center gap-3 text-center sm:text-left">
          <div className="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center text-xl shrink-0">
            🛒
          </div>
          <div>
            <p className="font-bold text-sm text-[#FAF6F0]">Looking to Buy Hing for Family & Home Use?</p>
            <p className="text-xs text-[#E6B747] mt-0.5">Explore our online retail store & products</p>
          </div>
        </div>
        <button
          onClick={() => navigate('/home')}
          className="bg-[#E6B747] hover:bg-[#d4a638] text-[#2D0B0C] px-5 py-2.5 rounded-xl font-bold text-xs uppercase tracking-wider transition-colors shrink-0 flex items-center gap-2 shadow-sm"
        >
          <span>Explore Full Store</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>

      {/* Header */}
      <div className="max-w-3xl mx-auto text-center mb-10">
        <p className="text-[11px] tracking-[0.2em] uppercase text-[#C8922A] font-bold mb-2">Welcome to Prabhukul®️</p>
        <h1 className="font-serif text-3xl md:text-5xl font-bold text-[#2D0B0C] mb-4">How can we help you?</h1>
        <p className="text-gray-600">Authentic Hing from Hathras, Uttar Pradesh. Please select your requirement below:</p>
      </div>

      {/* Categories Grid */}
      <div className="max-w-4xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-4">
        {categories.map((cat) => (
          <div 
            key={cat.id} 
            onClick={() => handleCardClick(cat)}
            className="bg-white p-5 rounded-2xl shadow-sm border border-[#E8DDD0] hover:shadow-md hover:border-[#D4A64A] transition-all cursor-pointer flex flex-col justify-between group"
          >
            <div className="flex items-start gap-4 mb-5">
              <div className="text-4xl bg-gray-50 w-16 h-16 rounded-full flex items-center justify-center shrink-0 border border-gray-100">
                {cat.icon}
              </div>
              <div>
                <h3 className="font-serif text-xl font-bold text-[#2D0B0C]">{cat.title}</h3>
                <p className="text-sm text-gray-500 mt-1">{cat.subtitle}</p>
              </div>
            </div>
            
            <button className="w-full py-3 bg-[#FAF6F0] text-[#8D1B1C] font-bold text-sm tracking-wide rounded-xl group-hover:bg-[#8D1B1C] group-hover:text-white transition-colors flex justify-center items-center gap-2">
              {cat.btn} <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        ))}
      </div>

      {/* Footer Info */}
      <div className="max-w-3xl mx-auto mt-16 text-center border-t border-[#D4A64A]/30 pt-10">
        <h4 className="font-serif text-xl font-bold text-[#2D0B0C] mb-4">Why Prabhukul?</h4>
        <div className="flex flex-wrap justify-center gap-x-6 gap-y-2 text-sm text-gray-600 font-medium">
          <span>✔️ 40+ Years of Hing Expertise</span>
          <span>✔️ Manufacturing — Hathras, UP</span>
          <span>✔️ Quality-Focused Products</span>
          <span>✔️ Pan-India Supply</span>
        </div>
      </div>

      {/* Modal Form */}
      {selectedCat && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4 backdrop-blur-sm">
          <div className="bg-white rounded-3xl w-full max-w-lg overflow-hidden shadow-2xl animate-in fade-in zoom-in-95 duration-200">
            <div className="bg-[#8D1B1C] p-5 text-white flex justify-between items-center">
              <h3 className="font-serif text-xl font-bold flex items-center gap-2">
                {selectedCat.icon} {selectedCat.btn}
              </h3>
              <button onClick={() => setSelectedCat(null)} className="text-white/70 hover:text-white transition-colors">
                <X className="w-6 h-6" />
              </button>
            </div>
            
            <div className="p-6 max-h-[70vh] overflow-y-auto">
              {success ? (
                <div className="text-center py-10">
                  <CheckCircle className="w-16 h-16 text-green-500 mx-auto mb-4" />
                  <h4 className="text-2xl font-bold text-gray-800 mb-2">Enquiry Submitted!</h4>
                  <p className="text-gray-500">Thank you for your interest in Prabhukul. Our team will contact you shortly.</p>
                </div>
              ) : (
                <form onSubmit={handleSubmit}>
                  {renderFormFields()}
                  <button 
                    disabled={loading}
                    className="w-full mt-4 bg-[#C8922A] hover:bg-[#b07d20] text-white font-bold py-4 rounded-xl transition-colors disabled:opacity-50"
                  >
                    {loading ? 'Submitting...' : 'Submit Enquiry'}
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
