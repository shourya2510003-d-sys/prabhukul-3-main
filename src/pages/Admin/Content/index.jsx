import React, { useState, useEffect } from 'react';
import { ShoppingBag, BookOpen, MessageSquare, HelpCircle, Eye, EyeOff, CheckCircle } from 'lucide-react';
import { getProducts, getBlogs, getTestimonials, getFAQs, getBlocks, saveBlocks } from '../../../services/db';
import { Link } from 'react-router-dom';

export default function ContentHub() {
  const [stats, setStats] = useState({ products: 0, blogs: 0, testimonials: 0, faqs: 0 });
  const [blocks, setBlocksState] = useState({});
  const [showToast, setShowToast] = useState(false);

  useEffect(() => {
    setStats({
      products: getProducts().length,
      blogs: getBlogs().length,
      testimonials: getTestimonials().length,
      faqs: getFAQs().length,
    });
    setBlocksState(getBlocks());
  }, []);

  const handleToggleBlock = (blockKey) => {
    const newBlocks = { ...blocks };
    if (!newBlocks[blockKey]) newBlocks[blockKey] = { enabled: true };
    else newBlocks[blockKey].enabled = !newBlocks[blockKey].enabled;
    
    setBlocksState(newBlocks);
    saveBlocks(newBlocks);

    setShowToast(true);
    setTimeout(() => setShowToast(false), 2000);
  };

  const statCards = [
    { name: 'Products', count: stats.products, icon: ShoppingBag, color: 'text-red-600', bg: 'bg-red-50', link: '/admin/products' },
    { name: 'Blog Posts', count: stats.blogs, icon: BookOpen, color: 'text-green-600', bg: 'bg-green-50', link: '/admin/blogs' },
    { name: 'Testimonials', count: stats.testimonials, icon: MessageSquare, color: 'text-blue-600', bg: 'bg-blue-50', link: '/admin/testimonials' },
    { name: 'FAQs', count: stats.faqs, icon: HelpCircle, color: 'text-purple-600', bg: 'bg-purple-50', link: '/admin/faqs' },
  ];

  return (
    <div className="space-y-6 max-w-6xl mx-auto pb-10">
      {/* Header */}
      <div className="bg-white p-6 rounded-2xl shadow-sm border border-[#F0E8DF]">
        <h1 className="text-2xl font-bold text-[#2D0B0C]">Content Management Hub</h1>
        <p className="text-sm text-gray-500 mt-1">Manage your storefront sections, blogs, products, and dynamic data.</p>
      </div>

      {/* Stat Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {statCards.map((card) => (
          <div key={card.name} className="bg-white p-5 rounded-2xl shadow-sm border border-[#F0E8DF] flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${card.bg}`}>
                <card.icon className={`w-6 h-6 ${card.color}`} />
              </div>
              <div>
                <p className="text-2xl font-bold text-[#2D0B0C]">{card.count}</p>
                <p className="text-xs font-semibold text-gray-500 uppercase">{card.name}</p>
              </div>
            </div>
            <Link to={card.link} className="p-2 text-gray-400 hover:text-[#8D1B1C] bg-gray-50 hover:bg-[#FAF6F0] rounded-lg transition-colors">
              <Eye className="w-4 h-4" />
            </Link>
          </div>
        ))}
      </div>

      {/* Split View */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left: Homepage Section Editor */}
        <div className="lg:col-span-2 bg-white rounded-2xl shadow-sm border border-[#F0E8DF] p-6 relative">
          <h2 className="text-lg font-bold text-[#2D0B0C] mb-4">Homepage Section Editor</h2>
          <p className="text-xs text-gray-500 mb-6">Toggle visibility of sections on the live storefront.</p>
          
          <div className="space-y-3">
            {Object.keys(blocks).map((key) => {
              const isEnabled = blocks[key]?.enabled;
              const title = key.replace(/([A-Z])/g, ' $1').trim().replace(/^./, str => str.toUpperCase());
              
              return (
                <div key={key} className="flex items-center justify-between p-4 border border-[#F0E8DF] rounded-xl hover:bg-[#FAF6F0] transition-colors">
                  <div>
                    <h3 className="text-sm font-semibold text-[#2D0B0C]">{title}</h3>
                    <p className="text-xs text-gray-500">{blocks[key]?.heading || 'System section'}</p>
                  </div>
                  
                  <button
                    onClick={() => handleToggleBlock(key)}
                    className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${isEnabled ? 'bg-[#8D1B1C]' : 'bg-gray-300'}`}
                  >
                    <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${isEnabled ? 'translate-x-6' : 'translate-x-1'}`} />
                  </button>
                </div>
              );
            })}
          </div>

          {/* Toast */}
          {showToast && (
            <div className="absolute bottom-6 left-1/2 -translate-x-1/2 bg-gray-900 text-white px-4 py-2 rounded-lg text-sm flex items-center gap-2 shadow-lg animate-fade-in-up">
              <CheckCircle className="w-4 h-4 text-green-400" /> Section updated!
            </div>
          )}
        </div>

        {/* Right: Content Calendar Preview */}
        <div className="bg-white rounded-2xl shadow-sm border border-[#F0E8DF] p-6">
          <div className="flex items-center justify-between mb-6">
             <h2 className="text-lg font-bold text-[#2D0B0C]">Upcoming Content</h2>
             <Link to="/admin/calendar" className="text-xs text-[#8D1B1C] font-semibold hover:underline">View Calendar</Link>
          </div>
          
          <div className="space-y-4">
            <div className="border-l-2 border-[#16a34a] pl-3 py-1">
              <span className="text-[10px] font-bold text-[#16a34a] bg-green-50 px-2 py-0.5 rounded">Blog Post</span>
              <p className="text-sm font-semibold mt-1">5 Amazing Benefits of Hing</p>
              <p className="text-xs text-gray-500">Scheduled for Tomorrow, 10:00 AM</p>
            </div>
            
            <div className="border-l-2 border-[#8D1B1C] pl-3 py-1">
              <span className="text-[10px] font-bold text-[#8D1B1C] bg-red-50 px-2 py-0.5 rounded">Product Launch</span>
              <p className="text-sm font-semibold mt-1">Special Navratri Spice Blend</p>
              <p className="text-xs text-gray-500">Scheduled for Oct 12, 09:00 AM</p>
            </div>

            <div className="border-l-2 border-[#E6B747] pl-3 py-1">
              <span className="text-[10px] font-bold text-[#E6B747] bg-yellow-50 px-2 py-0.5 rounded">Social Media</span>
              <p className="text-sm font-semibold mt-1">Customer Testimonial Reel</p>
              <p className="text-xs text-gray-500">Scheduled for Oct 15, 04:00 PM</p>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
