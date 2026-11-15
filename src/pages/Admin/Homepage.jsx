import React, { useState, useEffect } from 'react';
import { 
  Save, Check, RefreshCw, Eye, EyeOff, AlertCircle, ArrowUp, ArrowDown, 
  ExternalLink, Smartphone, Monitor, RotateCcw, X, Layers
} from 'lucide-react';
import { 
  getHomeData, getHomeDraftData, saveHomeDraftData, publishHomeDraft, 
  hasHomeDraft, discardHomeDraft, getMedia 
} from '../../services/db';
import ImageUploadInput from '../../components/admin/ImageUploadInput';
import VideoUploadInput from '../../components/admin/VideoUploadInput';

export default function Homepage() {
  const [data, setData] = useState(null);
  const [media, setMedia] = useState([]);
  const [expandedSection, setExpandedSection] = useState(null);
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');
  const [isDraftDirty, setIsDraftDirty] = useState(false);
  const [showPreviewModal, setShowPreviewModal] = useState(false);
  const [previewDevice, setPreviewDevice] = useState('desktop'); // 'desktop' or 'mobile'
  const [iframeKey, setIframeKey] = useState(Date.now());

  useEffect(() => {
    // Load draft if present, otherwise live data
    const currentDraft = getHomeDraftData();
    setData(currentDraft);
    setIsDraftDirty(hasHomeDraft());
    setMedia(getMedia());
  }, []);

  if (!data) return <div className="text-[#5C534E]">Loading homepage configurations...</div>;

  // Whenever user modifies any field, save to draft automatically so it shows in live preview
  const persistDraftUpdate = (updatedData) => {
    setData(updatedData);
    saveHomeDraftData(updatedData);
    setIsDraftDirty(true);
  };

  const handleToggleBlock = (blockKey) => {
    const updated = JSON.parse(JSON.stringify(data));
    if (!updated.blocks[blockKey]) updated.blocks[blockKey] = { enabled: true };
    updated.blocks[blockKey].enabled = !updated.blocks[blockKey].enabled;
    persistDraftUpdate(updated);
  };

  const handleFieldChange = (blockKey, field, val) => {
    const updated = JSON.parse(JSON.stringify(data));
    if (!updated.blocks[blockKey]) updated.blocks[blockKey] = { enabled: true };
    updated.blocks[blockKey][field] = val;
    persistDraftUpdate(updated);
  };

  const handleNestedFieldChange = (key, field, val) => {
    const updated = JSON.parse(JSON.stringify(data));
    if (!updated[key]) updated[key] = {};
    updated[key][field] = val;
    persistDraftUpdate(updated);
  };

  const handleMoveUp = (index) => {
    if (index === 0) return;
    const updated = JSON.parse(JSON.stringify(data));
    const order = [...updated.blocks.layoutOrder];
    [order[index - 1], order[index]] = [order[index], order[index - 1]];
    updated.blocks.layoutOrder = order;
    persistDraftUpdate(updated);
  };

  const handleMoveDown = (index) => {
    if (index === data.blocks.layoutOrder.length - 1) return;
    const updated = JSON.parse(JSON.stringify(data));
    const order = [...updated.blocks.layoutOrder];
    [order[index + 1], order[index]] = [order[index], order[index + 1]];
    updated.blocks.layoutOrder = order;
    persistDraftUpdate(updated);
  };

  // Publish Draft -> Changes go live on main site!
  const handlePublish = () => {
    try {
      publishHomeDraft();
      setIsDraftDirty(false);
      setSuccess('Congratulations! Homepage changes are now officially PUBLISHED and LIVE on the website!');
      setTimeout(() => setSuccess(''), 4500);
    } catch (err) {
      setError('Failed to publish changes: ' + err.message);
      setTimeout(() => setError(''), 4000);
    }
  };

  // Discard draft and revert to published state
  const handleDiscardDraft = () => {
    if (!window.confirm('Are you sure you want to discard your unpublished draft changes and revert to live site content?')) {
      return;
    }
    discardHomeDraft();
    const live = getHomeData(false);
    setData(live);
    setIsDraftDirty(false);
    setIframeKey(Date.now());
    setSuccess('Draft discarded. Reverted to live published content.');
    setTimeout(() => setSuccess(''), 3000);
  };

  const sectionsList = [
    { key: 'announcementBar', name: 'Announcement Bar', fields: [{ name: 'text', label: 'Announcement Banner Text', type: 'text' }] },
    { key: 'hero', name: 'Hero Slides Banner', fields: [{ name: 'heading', label: 'Slide Heading Title', type: 'textarea' }, { name: 'subtitle', label: 'Slide Subtitle description', type: 'textarea' }, { name: 'image', label: 'Custom Banner Image (PC Upload / Library)', type: 'image' }, { name: 'ctaText', label: 'Button Text', type: 'text' }, { name: 'ctaLink', label: 'Button Link', type: 'text' }] },
    { key: 'trustStatsStrip', name: 'Trust Statistics Strip', fields: [] },
    { key: 'exploreTopPicks', name: "Explore Top Picks (Prabhuji Style)", fields: [] },
    { key: 'shopBestsellersCarousel', name: 'Bestselling Carousel (Prabhuji Style)', fields: [] },
    { key: 'shopByCategory', name: 'Shop by Category Carousel', fields: [{ name: 'heading', label: 'Header Title', type: 'text' }, { name: 'subtitle', label: 'Header Subtitle', type: 'text' }] },
    { key: 'popularHings', name: 'Popular Hings Section', fields: [] },
    { key: 'bestSellers', name: 'Best Sellers Carousel', fields: [{ name: 'heading', label: 'Header Title', type: 'text' }, { name: 'subtitle', label: 'Header Subtext', type: 'text' }, { name: 'videoUrl', label: 'Video Upload (.mp4 or YouTube link)', type: 'video' }] },
    { key: 'promoBanners', name: 'Promotional Banners Grid', fields: [] },
    { key: 'brandStory', name: 'About Preview (Brand Story)', fields: [{ name: 'heading', label: 'Story Header', type: 'text' }, { name: 'subtitle', label: 'Story Label', type: 'text' }, { name: 'image', label: 'Side Image (PC Upload / Library)', type: 'image' }] },
    { key: 'whyChoose', name: 'Why Choose Us', fields: [{ name: 'heading', label: 'Header Title', type: 'text' }, { name: 'subtitle', label: 'Header Subtitle', type: 'text' }, { name: 'image', label: 'Side Image (PC Upload / Library)', type: 'image' }] },
    { key: 'productReviews', name: 'Product Reviews Slider', fields: [] },
    { key: 'hingBenefits', name: 'Benefits of Hing Grid', fields: [{ name: 'heading', label: 'Header Title', type: 'text' }, { name: 'subtitle', label: 'Header Subtitle', type: 'text' }, { name: 'image', label: 'Side Image (PC Upload / Library)', type: 'image' }] },
    { key: 'ingredientsQuality', name: 'Ingredients & Quality Preview', fields: [{ name: 'heading', label: 'Header Title', type: 'text' }, { name: 'subtitle', label: 'Header Subtitle', type: 'text' }, { name: 'image', label: 'Quality Image (PC Upload / Library)', type: 'image' }] },
    { key: 'manufacturingProcess', name: 'Manufacturing Process', fields: [{ name: 'heading', label: 'Header Title', type: 'text' }, { name: 'subtitle', label: 'Header Subtitle', type: 'text' }] },
    { key: 'testimonials', name: 'Customer Testimonials', fields: [{ name: 'heading', label: 'Header Title', type: 'text' }, { name: 'subtitle', label: 'Header Subtitle', type: 'text' }] },
    { key: 'certifications', name: 'Certifications Standards', fields: [{ name: 'heading', label: 'Header Title', type: 'text' }, { name: 'subtitle', label: 'Header Subtitle', type: 'text' }] },
    { key: 'faqs', name: 'FAQs Accordion Preview', fields: [{ name: 'heading', label: 'Header Title', type: 'text' }, { name: 'subtitle', label: 'Header Subtitle', type: 'text' }] },
    { key: 'blogs', name: 'Latest Blogs Feed', fields: [{ name: 'heading', label: 'Header Title', type: 'text' }, { name: 'subtitle', label: 'Header Subtitle', type: 'text' }] },
    { key: 'finalCTA', name: 'Final Call to Action', fields: [] },
    { key: 'contactPreview', name: 'Contact Info Preview', fields: [{ name: 'heading', label: 'Header Title', type: 'text' }, { name: 'subtitle', label: 'Header Subtitle', type: 'text' }] },
    { key: 'newsletter', name: 'Newsletter Stay Connected', fields: [{ name: 'heading', label: 'Header Title', type: 'text' }, { name: 'subtitle', label: 'Header Subtitle', type: 'text' }] },
    { key: 'socialFeed', name: 'As Seen on Social (Reels)', fields: [{ name: 'video1', label: 'Video 1 (MP4 from PC)', type: 'video' }, { name: 'link1', label: 'Link 1 (Instagram)', type: 'text' }, { name: 'video2', label: 'Video 2 (MP4 from PC)', type: 'video' }, { name: 'link2', label: 'Link 2 (Instagram)', type: 'text' }, { name: 'video3', label: 'Video 3 (MP4 from PC)', type: 'video' }, { name: 'link3', label: 'Link 3 (Instagram)', type: 'text' }, { name: 'video4', label: 'Video 4 (MP4 from PC)', type: 'video' }, { name: 'link4', label: 'Link 4 (Instagram)', type: 'text' }] },
    { key: 'footer', name: 'Footer Settings', fields: [] },
  ];

  return (
    <div className="space-y-6 text-left">
      
      {/* Page Header with Draft Status & Action Buttons */}
      <div className="bg-white border border-[#E8DDD0] p-6 shadow-sm rounded-sm">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-3">
              <h2 className="font-serif text-xl font-bold text-[#2D0B0C] uppercase tracking-wider">
                Homepage Block Management
              </h2>
              {isDraftDirty ? (
                <span className="inline-flex items-center gap-1.5 bg-amber-50 text-amber-900 border border-amber-300 text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full shadow-xs">
                  <span className="w-2 h-2 rounded-full bg-amber-500 animate-pulse"></span>
                  Unpublished Draft
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 bg-emerald-50 text-emerald-800 border border-emerald-300 text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full">
                  <Check size={11} className="text-emerald-600" />
                  Live Synced
                </span>
              )}
            </div>
            <p className="font-sans text-[12px] text-[#5C534E] mt-1.5">
              Edit any section or upload media from your desktop. All edits save to your <strong className="text-[#8D1B1C]">Draft Preview</strong> instantly, and only appear on the public website when you click <strong className="text-[#8D1B1C]">Publish Changes</strong>.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {/* Live Preview Button */}
            <button
              type="button"
              onClick={() => {
                setIframeKey(Date.now());
                setShowPreviewModal(true);
              }}
              className="flex items-center gap-2 bg-white border-2 border-[#8D1B1C] text-[#8D1B1C] text-[11px] font-bold tracking-widest uppercase px-4 py-2.5 hover:bg-[#FAF6F0] transition-colors rounded-sm shadow-xs"
            >
              <Eye className="w-4 h-4" />
              Live Preview
            </button>

            {/* Discard Draft Button (if dirty) */}
            {isDraftDirty && (
              <button
                type="button"
                onClick={handleDiscardDraft}
                title="Discard all unpublished draft edits"
                className="flex items-center gap-1.5 bg-gray-100 hover:bg-gray-200 text-gray-700 text-[11px] font-bold tracking-wider uppercase px-3.5 py-2.5 transition-colors rounded-sm border border-gray-300"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Discard
              </button>
            )}

            {/* Final Publish Button */}
            <button
              type="button"
              onClick={handlePublish}
              className={`flex items-center gap-2 text-white text-[11px] font-bold tracking-widest uppercase px-6 py-2.5 transition-all rounded-sm shadow-sm ${
                isDraftDirty 
                  ? 'bg-[#8D1B1C] hover:bg-[#6c1415] hover:scale-102 ring-2 ring-amber-400/40' 
                  : 'bg-[#3E0F12] hover:bg-[#2D0B0C]'
              }`}
            >
              <Save className="w-4 h-4" />
              Publish Changes
            </button>
          </div>
        </div>
      </div>

      {/* Success/Error Alerts */}
      {success && (
        <div className="bg-emerald-50 border border-emerald-300 text-emerald-900 p-4 text-[12px] flex items-center gap-2.5 rounded-sm shadow-sm animate-fadeIn">
          <Check className="w-4.5 h-4.5 text-emerald-600 shrink-0" />
          <span className="font-semibold">{success}</span>
        </div>
      )}

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-800 p-4 text-[12px] flex items-center gap-2.5 rounded-sm">
          <AlertCircle className="w-4.5 h-4.5 text-red-600 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Blocks Listing */}
      <div className="bg-white border border-[#E8DDD0] shadow-sm rounded-sm overflow-hidden divide-y divide-[#E8DDD0]">
        {(data.blocks.layoutOrder || sectionsList.map(s => s.key))
          .filter(key => sectionsList.find(s => s.key === key)) // Ensure valid key
          .map((key, index) => {
          const sec = sectionsList.find(s => s.key === key);
          const blockState = data.blocks[sec.key] || { enabled: true };
          const isExpanded = expandedSection === sec.key;

          return (
            <div key={sec.key} className="p-4 sm:p-5 hover:bg-[#FAF6F0]/20 transition-colors">
              
              {/* Head row */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4">
                <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
                  <div className="flex flex-col gap-1 shrink-0 bg-gray-100 p-1 rounded-sm border border-gray-200">
                    <button 
                      onClick={() => handleMoveUp(index)} 
                      disabled={index === 0} 
                      title="Move section up"
                      className="text-gray-400 hover:text-gray-800 disabled:opacity-30 p-0.5 cursor-pointer"
                    >
                      <ArrowUp size={14} />
                    </button>
                    <button 
                      onClick={() => handleMoveDown(index)} 
                      disabled={index === (data.blocks.layoutOrder?.length || sectionsList.length) - 1} 
                      title="Move section down"
                      className="text-gray-400 hover:text-gray-800 disabled:opacity-30 p-0.5 cursor-pointer"
                    >
                      <ArrowDown size={14} />
                    </button>
                  </div>

                  <button
                    onClick={() => handleToggleBlock(sec.key)}
                    aria-label={blockState.enabled ? 'Disable block' : 'Enable block'}
                    title={blockState.enabled ? 'Click to hide from homepage' : 'Click to show on homepage'}
                    className={`p-1.5 rounded-sm border transition-colors shrink-0 cursor-pointer ${
                      blockState.enabled 
                        ? 'bg-[#163728]/10 border-[#163728]/25 text-[#163728]' 
                        : 'bg-gray-100 border-gray-200 text-gray-400'
                    }`}
                  >
                    {blockState.enabled ? <Eye className="w-4.5 h-4.5" /> : <EyeOff className="w-4.5 h-4.5" />}
                  </button>

                  <div className="min-w-0 flex-1">
                    <h4 className={`text-[12px] sm:text-[13px] font-bold uppercase tracking-wider truncate ${blockState.enabled ? 'text-[#2D0B0C]' : 'text-gray-400 line-through'}`}>
                      {sec.name}
                    </h4>
                    <span className="text-[9px] uppercase font-bold tracking-widest text-[#C8922A] block">
                      {blockState.enabled ? 'Active / Visible' : 'Disabled / Hidden'}
                    </span>
                  </div>
                </div>

                {sec.fields.length > 0 && (
                  <button
                    onClick={() => setExpandedSection(isExpanded ? null : sec.key)}
                    className={`text-[10px] uppercase font-bold tracking-widest px-3 py-1.5 border transition-colors shrink-0 self-start sm:self-auto rounded-sm cursor-pointer ${
                      isExpanded
                        ? 'bg-[#3E0F12] text-white border-[#3E0F12]'
                        : 'text-[#3E0F12] border-[#E8DDD0] hover:bg-[#FAF6F0]'
                    }`}
                  >
                    {isExpanded ? 'Collapse' : 'Edit Section & Media'}
                  </button>
                )}
              </div>

              {/* Expansion edit area */}
              {isExpanded && blockState.enabled && (
                <div className="mt-5 p-4 sm:p-5 bg-[#FAF6F0]/50 border border-[#E8DDD0] rounded-sm space-y-4 animate-fadeIn">
                  <div className="grid grid-cols-1 gap-4">
                    {sec.fields.map((f) => (
                      <div key={f.name} className="space-y-1.5">
                        <label className="text-[10px] uppercase tracking-wider text-[#5C534E] font-bold flex items-center justify-between">
                          <span>{f.label}</span>
                          {f.type === 'image' && (
                            <span className="text-emerald-700 font-semibold normal-case text-[9px] bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                              ⚡ Auto-Optimized to WebP
                            </span>
                          )}
                        </label>
                        {f.type === 'video' ? (
                          <VideoUploadInput
                            value={blockState[f.name] || ''}
                            onChange={(val) => handleFieldChange(sec.key, f.name, val)}
                          />
                        ) : f.type === 'image' ? (
                          <ImageUploadInput
                            value={blockState[f.name] || ''}
                            onChange={(val) => handleFieldChange(sec.key, f.name, val)}
                          />
                        ) : f.type === 'textarea' ? (
                          <textarea
                            value={blockState[f.name] || ''}
                            onChange={(e) => handleFieldChange(sec.key, f.name, e.target.value)}
                            className="w-full border border-[#D4A64A]/30 bg-white px-3.5 py-2.5 text-[12px] text-[#2D0B0C] placeholder-[#9E9087] focus:outline-none focus:border-[#3E0F12] rounded-sm transition-colors"
                            rows={3}
                          />
                        ) : (
                          <input
                            type="text"
                            value={blockState[f.name] || ''}
                            onChange={(e) => handleFieldChange(sec.key, f.name, e.target.value)}
                            className="w-full border border-[#D4A64A]/30 bg-white px-3.5 py-2.5 text-[12px] text-[#2D0B0C] placeholder-[#9E9087] focus:outline-none focus:border-[#3E0F12] rounded-sm transition-colors"
                          />
                        )}
                      </div>
                    ))}
                  </div>

                  {/* BrandStory Special Sub-Blocks */}
                  {sec.key === 'brandStory' && data.brandStory && (
                    <div className="space-y-4 pt-4 border-t border-[#E8DDD0]">
                      <h5 className="text-[11px] uppercase tracking-wider font-bold text-[#163728]">Detailed Story Preview Content</h5>
                      <div className="space-y-1">
                        <label className="text-[10px] uppercase tracking-wider text-[#5C534E] font-bold">Main Text Paragraph</label>
                        <textarea
                          rows={3}
                          value={data.brandStory.body ? data.brandStory.body[0] : ''}
                          onChange={(e) => {
                            const updated = JSON.parse(JSON.stringify(data));
                            if (!updated.brandStory.body) updated.brandStory.body = [''];
                            updated.brandStory.body[0] = e.target.value;
                            persistDraftUpdate(updated);
                          }}
                          className="w-full border border-[#D4A64A]/30 bg-white px-3.5 py-2.5 text-[12px] text-[#2D0B0C] focus:outline-none focus:border-[#3E0F12] rounded-sm transition-colors"
                        />
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div className="space-y-1">
                          <label className="text-[10px] uppercase tracking-wider text-[#5C534E] font-bold">Button CTA Label</label>
                          <input
                            type="text"
                            value={data.brandStory.ctaLabel || ''}
                            onChange={(e) => handleNestedFieldChange('brandStory', 'ctaLabel', e.target.value)}
                            className="w-full border border-[#D4A64A]/30 bg-white px-3.5 py-2 text-[12px] focus:outline-none focus:border-[#3E0F12] rounded-sm"
                          />
                        </div>
                        <div className="space-y-1">
                          <label className="text-[10px] uppercase tracking-wider text-[#5C534E] font-bold">Button CTA Redirect Link</label>
                          <input
                            type="text"
                            value={data.brandStory.ctaLink || ''}
                            onChange={(e) => handleNestedFieldChange('brandStory', 'ctaLink', e.target.value)}
                            className="w-full border border-[#D4A64A]/30 bg-white px-3.5 py-2 text-[12px] focus:outline-none focus:border-[#3E0F12] rounded-sm"
                          />
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Newsletter Special Sub-Blocks */}
                  {sec.key === 'newsletter' && data.newsletterContent && (
                    <div className="space-y-4 pt-4 border-t border-[#E8DDD0]">
                      <h5 className="text-[11px] uppercase tracking-wider font-bold text-[#163728]">Newsletter Text Content</h5>
                      <div className="space-y-1">
                        <label className="text-[10px] uppercase tracking-wider text-[#5C534E] font-bold">Paragraph Description</label>
                        <input
                          type="text"
                          value={data.newsletterContent.subtext || ''}
                          onChange={(e) => handleNestedFieldChange('newsletterContent', 'subtext', e.target.value)}
                          className="w-full border border-[#D4A64A]/30 bg-white px-3.5 py-2 text-[12px] focus:outline-none focus:border-[#3E0F12] rounded-sm"
                        />
                      </div>
                    </div>
                  )}

                </div>
              )}

            </div>
          );
        })}
      </div>

      {/* ───────────────────────────────────────────────────────────── */}
      {/* LIVE PREVIEW MODAL (Desktop & Mobile Simulation)               */}
      {/* ───────────────────────────────────────────────────────────── */}
      {showPreviewModal && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex flex-col p-2 sm:p-4">
          
          {/* Preview Modal Header */}
          <div className="bg-[#2D0B0C] text-white px-4 py-3 rounded-t-xl flex items-center justify-between border-b border-[#E6B747]/30 shadow-lg">
            <div className="flex items-center gap-3">
              <span className="font-serif font-bold text-sm tracking-wider uppercase flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse"></span>
                Homepage Live Draft Preview
              </span>
              <span className="text-[10px] uppercase tracking-wider text-amber-200 bg-black/40 px-2 py-0.5 rounded hidden sm:inline">
                Draft Sandbox Mode
              </span>
            </div>

            {/* Device Switcher (Desktop vs Mobile) */}
            <div className="flex items-center gap-2 bg-black/40 p-1 rounded-lg border border-white/10">
              <button
                type="button"
                onClick={() => setPreviewDevice('desktop')}
                className={`flex items-center gap-1.5 px-3 py-1 rounded text-xs font-bold transition-all ${
                  previewDevice === 'desktop' ? 'bg-[#E6B747] text-[#2D0B0C]' : 'text-gray-300 hover:text-white'
                }`}
              >
                <Monitor size={14} />
                <span className="hidden sm:inline">Desktop</span>
              </button>
              <button
                type="button"
                onClick={() => setPreviewDevice('mobile')}
                className={`flex items-center gap-1.5 px-3 py-1 rounded text-xs font-bold transition-all ${
                  previewDevice === 'mobile' ? 'bg-[#E6B747] text-[#2D0B0C]' : 'text-gray-300 hover:text-white'
                }`}
              >
                <Smartphone size={14} />
                <span className="hidden sm:inline">Mobile (390px)</span>
              </button>
            </div>

            {/* Actions: Refresh, Open Tab, Close */}
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setIframeKey(Date.now())}
                title="Reload Preview"
                className="p-1.5 hover:bg-white/10 rounded transition-colors text-gray-200"
              >
                <RefreshCw size={16} />
              </button>
              <a
                href="/home?preview=draft"
                target="_blank"
                rel="noreferrer"
                title="Open Draft in New Tab"
                className="p-1.5 hover:bg-white/10 rounded transition-colors text-gray-200"
              >
                <ExternalLink size={16} />
              </a>
              <button
                type="button"
                onClick={() => setShowPreviewModal(false)}
                className="p-1.5 bg-white/10 hover:bg-red-600 rounded transition-colors text-white"
                aria-label="Close Preview"
              >
                <X size={18} />
              </button>
            </div>
          </div>

          {/* Preview Modal Frame Container */}
          <div className="flex-1 bg-stone-900 rounded-b-xl overflow-hidden flex items-center justify-center p-2 relative">
            <div 
              className={`h-full transition-all duration-300 bg-white rounded-lg overflow-hidden shadow-2xl border-4 ${
                previewDevice === 'mobile' 
                  ? 'w-[390px] border-stone-800' 
                  : 'w-full border-stone-800'
              }`}
            >
              <iframe
                key={iframeKey}
                src="/home?preview=draft"
                title="Homepage Draft Preview"
                className="w-full h-full border-0"
              />
            </div>
          </div>

          {/* Bottom Bar with Direct Publish in Preview */}
          <div className="bg-[#1f0708] px-4 py-2.5 rounded-b-xl flex items-center justify-between text-xs text-stone-300 border-t border-white/10 mt-1">
            <span className="text-[11px]">
              Satisfied with the draft? Click <strong>Publish Now</strong> to apply changes to the live website.
            </span>
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setShowPreviewModal(false)}
                className="px-3 py-1 text-gray-300 hover:text-white"
              >
                Continue Editing
              </button>
              <button
                type="button"
                onClick={() => {
                  handlePublish();
                  setShowPreviewModal(false);
                }}
                className="bg-[#8D1B1C] hover:bg-[#a32021] text-white font-bold px-4 py-1.5 rounded uppercase tracking-wider text-[10px] shadow"
              >
                Publish Now
              </button>
            </div>
          </div>

        </div>
      )}

    </div>
  );
}
