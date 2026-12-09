import React, { useEffect, useState } from 'react';
import {
  Sparkles,
  Search,
  Globe,
  ShieldCheck,
  History,
  Settings,
  BarChart3,
  PackageSearch,
  Swords,
  CheckCircle2,
  AlertTriangle,
  Loader2,
  Save,
  Send,
  RefreshCw,
} from 'lucide-react';
import { getProducts } from '../../../services/db';

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:4000';

const TABS = [
  { id: 'dashboard', label: 'SEO Dashboard', icon: BarChart3 },
  { id: 'analysis', label: 'Product Analysis', icon: PackageSearch },
  { id: 'keywords', label: 'Keyword Research', icon: Search },
  { id: 'competitors', label: 'Competitor Research', icon: Swords },
  { id: 'generator', label: 'Content Generator', icon: Sparkles },
  { id: 'international', label: 'International SEO', icon: Globe },
  { id: 'validation', label: 'SEO Validation', icon: ShieldCheck },
  { id: 'history', label: 'Generation History', icon: History },
  { id: 'usage', label: 'API Usage & Settings', icon: Settings },
];

const MARKETS = ['India', 'USA', 'UK', 'UAE', 'Australia', 'Global'];
const DFS_COUNTRIES = ['India', 'United States', 'United Kingdom', 'UAE', 'Australia'];

export default function SeoStudio() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [products, setProducts] = useState([]);
  const [selectedProductId, setSelectedProductId] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  // Analysis state
  const [analysis, setAnalysis] = useState(null);
  const [missingChecklist, setMissingChecklist] = useState([]);
  const [verifiedFacts, setVerifiedFacts] = useState({ ingredients: '', usageInstructions: '' });

  // Keyword & Competitor state
  const [seedKeyword, setSeedKeyword] = useState('');
  const [dfsCountry, setDfsCountry] = useState('India');
  const [keywords, setKeywords] = useState([]);
  const [competitors, setCompetitors] = useState([]);

  // Generation & Market Versions state
  const [selectedMarkets, setSelectedMarkets] = useState(['India', 'USA', 'UK', 'UAE', 'Australia']);
  const [generation, setGeneration] = useState(null);
  const [marketVersions, setMarketVersions] = useState([]);
  const [activeMarket, setActiveMarket] = useState('India');

  // Validation, History & Usage state
  const [validationReport, setValidationReport] = useState(null);
  const [historyData, setHistoryData] = useState({ generations: [], auditLogs: [] });
  const [usageData, setUsageData] = useState({ logs: [], totalCostUsd: 0, configuredProviders: {} });

  useEffect(() => {
    const list = getProducts();
    setProducts(list);
    if (list.length > 0) {
      setSelectedProductId(String(list[0].id));
      setSeedKeyword(list[0].title);
    }
    fetchUsage();
    fetchHistory();
  }, []);

  const selectedProduct = products.find((p) => String(p.id) === String(selectedProductId));

  const fetchUsage = async () => {
    try {
      const res = await fetch(`${API_BASE}/api/seo/usage`);
      if (res.ok) setUsageData(await res.json());
    } catch {
      // ignore
    }
  };

  const fetchHistory = async () => {
    try {
      const res = await fetch(`${API_BASE}/api/seo/history`);
      if (res.ok) setHistoryData(await res.json());
    } catch {
      // ignore
    }
  };

  const runProductAnalysis = async () => {
    if (!selectedProduct) return;
    setLoading(true);
    setError('');
    setNotice('');
    try {
      const res = await fetch(`${API_BASE}/api/seo/analyze`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ product: selectedProduct }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Analysis failed');
      setAnalysis(data.visionAnalysis);
      setMissingChecklist(data.missingChecklist || []);
      setNotice('Product intelligence analysis completed.');
      fetchUsage();
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };

  const runKeywordResearch = async () => {
    if (!seedKeyword.trim()) return;
    setLoading(true);
    setError('');
    setNotice('');
    try {
      const res = await fetch(`${API_BASE}/api/seo/keywords`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          productId: selectedProduct?.id,
          seedKeyword: seedKeyword.trim(),
          country: dfsCountry,
        }),
      });
      const data = await res.json();
      if (data.unavailable) {
        setNotice(data.message);
        setKeywords([]);
      } else if (data.success) {
        setKeywords(data.keywords || []);
        setNotice(`Fetched ${data.keywords?.length || 0} keywords from DataForSEO (${dfsCountry}).`);
      } else {
        throw new Error(data.error || 'Keyword research failed');
      }
      fetchUsage();
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };

  const runCompetitorResearch = async () => {
    if (!seedKeyword.trim()) return;
    setLoading(true);
    setError('');
    setNotice('');
    try {
      const res = await fetch(`${API_BASE}/api/seo/competitors`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          productId: selectedProduct?.id,
          keyword: seedKeyword.trim(),
          country: dfsCountry,
        }),
      });
      const data = await res.json();
      if (data.unavailable) {
        setNotice(data.message);
        setCompetitors([]);
      } else if (data.success) {
        setCompetitors(data.competitors || []);
        setNotice(`Analyzed ${data.competitors?.length || 0} SERP competitors.`);
      } else {
        throw new Error(data.error || 'Competitor research failed');
      }
      fetchUsage();
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };

  const runContentGeneration = async () => {
    if (!selectedProduct) return;
    setLoading(true);
    setError('');
    setNotice('');
    try {
      const res = await fetch(`${API_BASE}/api/seo/generate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          product: selectedProduct,
          markets: selectedMarkets,
          verifiedFacts,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Generation failed');
      setGeneration(data.generation);
      setMarketVersions(data.marketVersions || []);
      if (data.marketVersions?.length > 0) {
        setActiveMarket(data.marketVersions[0].market);
      }
      setNotice(`Generated ${data.marketVersions?.length || 0} localized SEO market versions.`);
      fetchHistory();
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };

  const activeMarketVersion = marketVersions.find((m) => m.market === activeMarket) || marketVersions[0];

  const updateActiveMarketField = (field, value) => {
    setMarketVersions((prev) =>
      prev.map((m) => (m.market === activeMarket ? { ...m, [field]: value } : m))
    );
  };

  const runValidation = async () => {
    if (!generation || !activeMarketVersion) return;
    setLoading(true);
    setError('');
    try {
      const res = await fetch(`${API_BASE}/api/seo/validate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          generationId: generation.id,
          marketVersion: activeMarketVersion,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Validation failed');
      setValidationReport(data.report);
      setActiveTab('validation');
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };

  const handlePublish = async (status) => {
    if (!generation) return;
    setLoading(true);
    setError('');
    setNotice('');
    try {
      const res = await fetch(`${API_BASE}/api/seo/publish`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          generationId: generation.id,
          productId: selectedProduct?.id,
          marketVersion: activeMarketVersion,
          status,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Publish failed');
      setGeneration(data.generation);
      setNotice(`Content ${status === 'PUBLISHED' ? 'published to product' : 'saved as ' + status} successfully.`);
      fetchHistory();
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-gradient-to-r from-[#2D0B0C] to-[#5C1113] text-white p-6 rounded-xl shadow-md flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#E6B747]/20 border border-[#E6B747]/40 text-[#E6B747] text-[10px] font-bold uppercase tracking-wider mb-2">
            <Sparkles className="w-3 h-3" />
            <span>Prabhukul AI SEO Content Studio</span>
          </div>
          <h1 className="font-serif text-2xl sm:text-3xl font-bold">AI Product SEO Automation</h1>
          <p className="text-xs text-[#E8DDD0]/80 mt-1">
            Product Intelligence • DataForSEO Keyword &amp; SERP Research • National &amp; International SEO • Quality Validation
          </p>
        </div>

        {/* Product Selector */}
        <div className="min-w-[260px]">
          <label className="block text-[10px] uppercase tracking-wider text-[#E6B747] font-bold mb-1">
            Select Prabhukul Product
          </label>
          <select
            value={selectedProductId}
            onChange={(e) => {
              setSelectedProductId(e.target.value);
              const p = products.find((item) => String(item.id) === e.target.value);
              if (p) setSeedKeyword(p.title);
            }}
            className="w-full px-3 py-2 rounded-lg bg-white text-[#2D0B0C] text-xs font-semibold border border-[#E6B747]/40 focus:outline-none"
          >
            {products.map((p) => (
              <option key={p.id} value={p.id}>
                {p.title} (₹{p.price})
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="flex flex-wrap gap-1.5 bg-white p-2 rounded-xl border border-[#E8DDD0] shadow-2xs">
        {TABS.map((t) => {
          const Icon = t.icon;
          const active = activeTab === t.id;
          return (
            <button
              key={t.id}
              onClick={() => setActiveTab(t.id)}
              className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                active
                  ? 'bg-[#8D1B1C] text-white shadow-xs'
                  : 'text-[#5C534E] hover:bg-[#FAF6F0] hover:text-[#2D0B0C]'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{t.label}</span>
            </button>
          );
        })}
      </div>

      {/* Alerts */}
      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 p-3.5 rounded-xl text-xs flex items-center gap-2">
          <AlertTriangle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}
      {notice && (
        <div className="bg-amber-50 border border-amber-200 text-amber-900 p-3.5 rounded-xl text-xs flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0 text-amber-600" />
          <span>{notice}</span>
        </div>
      )}

      {/* TAB 1: SEO DASHBOARD */}
      {activeTab === 'dashboard' && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-white p-5 rounded-xl border border-[#E8DDD0] shadow-2xs">
            <p className="text-[11px] uppercase font-bold text-[#8D1B1C]">Total Generations</p>
            <p className="text-3xl font-extrabold text-[#2D0B0C] mt-1">{historyData.generations?.length || 0}</p>
            <p className="text-xs text-[#5C534E] mt-1">Stored in PostgreSQL (`seo_generations`)</p>
          </div>
          <div className="bg-white p-5 rounded-xl border border-[#E8DDD0] shadow-2xs">
            <p className="text-[11px] uppercase font-bold text-[#8D1B1C]">API Spend Tracked</p>
            <p className="text-3xl font-extrabold text-[#2D0B0C] mt-1">${usageData.totalCostUsd || 0}</p>
            <p className="text-xs text-[#5C534E] mt-1">DataForSEO + AI Vision/Text</p>
          </div>
          <div className="bg-white p-5 rounded-xl border border-[#E8DDD0] shadow-2xs">
            <p className="text-[11px] uppercase font-bold text-[#8D1B1C]">Quick Workflow</p>
            <button
              onClick={() => setActiveTab('analysis')}
              className="mt-2 px-4 py-2 bg-[#8D1B1C] text-white text-xs font-bold rounded-lg hover:bg-[#6c1415] cursor-pointer"
            >
              Start Product Analysis →
            </button>
          </div>
        </div>
      )}

      {/* TAB 2: PRODUCT ANALYSIS */}
      {activeTab === 'analysis' && selectedProduct && (
        <div className="bg-white p-6 rounded-xl border border-[#E8DDD0] space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#F2EAE0] pb-4">
            <div className="flex items-center gap-4">
              <img src={selectedProduct.image} alt={selectedProduct.title} className="w-16 h-16 object-contain rounded-lg border p-1" />
              <div>
                <h2 className="font-serif text-lg font-bold text-[#2D0B0C]">{selectedProduct.title}</h2>
                <p className="text-xs text-[#5C534E]">Category: {selectedProduct.category} • Price: ₹{selectedProduct.price}</p>
              </div>
            </div>
            <button
              onClick={runProductAnalysis}
              disabled={loading}
              className="px-4 py-2.5 bg-[#8D1B1C] text-white text-xs font-bold rounded-lg hover:bg-[#6c1415] flex items-center gap-2 cursor-pointer disabled:opacity-50"
            >
              {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <PackageSearch className="w-4 h-4" />}
              <span>Run Product &amp; Vision Analysis</span>
            </button>
          </div>

          {missingChecklist.length > 0 && (
            <div className="bg-amber-50 border border-amber-200 p-4 rounded-xl space-y-3">
              <p className="text-xs font-bold text-amber-900">Verification Checklist (Missing Facts — Never Invented):</p>
              <ul className="list-disc pl-5 text-xs text-amber-800 space-y-1">
                {missingChecklist.map((item, i) => <li key={i}>{item}</li>)}
              </ul>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                <input
                  type="text"
                  placeholder="Enter verified ingredients (optional)"
                  value={verifiedFacts.ingredients}
                  onChange={(e) => setVerifiedFacts((p) => ({ ...p, ingredients: e.target.value }))}
                  className="px-3 py-2 text-xs border rounded-lg bg-white"
                />
                <input
                  type="text"
                  placeholder="Enter verified usage instructions (optional)"
                  value={verifiedFacts.usageInstructions}
                  onChange={(e) => setVerifiedFacts((p) => ({ ...p, usageInstructions: e.target.value }))}
                  className="px-3 py-2 text-xs border rounded-lg bg-white"
                />
              </div>
            </div>
          )}

          {analysis && (
            <div className="bg-[#FAF6F0] p-4 rounded-xl border border-[#E8DDD0] text-xs space-y-1.5">
              <p><strong>AI Provider:</strong> {analysis.aiProvider}</p>
              <p><strong>Product Type:</strong> {analysis.productType}</p>
              <p><strong>Visible Packaging:</strong> {analysis.visiblePackaging}</p>
              <p><strong>Visible Text:</strong> {analysis.visibleText}</p>
            </div>
          )}
        </div>
      )}

      {/* TAB 3: KEYWORD RESEARCH */}
      {activeTab === 'keywords' && (
        <div className="bg-white p-6 rounded-xl border border-[#E8DDD0] space-y-4">
          <div className="flex flex-col sm:flex-row gap-3">
            <input
              type="text"
              value={seedKeyword}
              onChange={(e) => setSeedKeyword(e.target.value)}
              placeholder="Seed keyword (e.g. pure hathras hing)"
              className="flex-1 px-3 py-2 text-xs border rounded-lg"
            />
            <select
              value={dfsCountry}
              onChange={(e) => setDfsCountry(e.target.value)}
              className="px-3 py-2 text-xs border rounded-lg bg-white"
            >
              {DFS_COUNTRIES.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
            <button
              onClick={runKeywordResearch}
              disabled={loading}
              className="px-4 py-2 bg-[#8D1B1C] text-white text-xs font-bold rounded-lg flex items-center gap-2 cursor-pointer"
            >
              {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Search className="w-4 h-4" />}
              <span>Fetch DataForSEO Keywords</span>
            </button>
          </div>

          {keywords.length > 0 && (
            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left border-collapse">
                <thead>
                  <tr className="border-b bg-[#FAF6F0] text-[#2D0B0C]">
                    <th className="p-2.5">Keyword</th>
                    <th className="p-2.5">Country</th>
                    <th className="p-2.5">Volume</th>
                    <th className="p-2.5">Competition</th>
                    <th className="p-2.5">CPC</th>
                    <th className="p-2.5">Intent</th>
                  </tr>
                </thead>
                <tbody>
                  {keywords.map((k) => (
                    <tr key={k.id} className="border-b">
                      <td className="p-2.5 font-semibold">{k.keyword}</td>
                      <td className="p-2.5">{k.country}</td>
                      <td className="p-2.5">{k.searchVolume ?? 'Unavailable'}</td>
                      <td className="p-2.5">{k.competition ?? 'Unavailable'}</td>
                      <td className="p-2.5">{k.cpc != null ? `$${k.cpc}` : 'Unavailable'}</td>
                      <td className="p-2.5">{k.searchIntent}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* TAB 4: COMPETITOR RESEARCH */}
      {activeTab === 'competitors' && (
        <div className="bg-white p-6 rounded-xl border border-[#E8DDD0] space-y-4">
          <div className="flex flex-col sm:flex-row gap-3">
            <input
              type="text"
              value={seedKeyword}
              onChange={(e) => setSeedKeyword(e.target.value)}
              className="flex-1 px-3 py-2 text-xs border rounded-lg"
            />
            <button
              onClick={runCompetitorResearch}
              disabled={loading}
              className="px-4 py-2 bg-[#8D1B1C] text-white text-xs font-bold rounded-lg flex items-center gap-2 cursor-pointer"
            >
              {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Swords className="w-4 h-4" />}
              <span>Analyze SERP Competitors</span>
            </button>
          </div>
          {competitors.map((c) => (
            <div key={c.id} className="p-3.5 border rounded-xl bg-[#FAF6F0]/60 text-xs space-y-1">
              <p className="font-bold text-[#2D0B0C]">{c.competitorTitle}</p>
              <p className="text-emerald-700 truncate">{c.competitorUrl}</p>
              <p className="text-[#5C534E]">{c.metaDescription}</p>
            </div>
          ))}
        </div>
      )}

      {/* TAB 5 & 6: CONTENT GENERATOR & INTERNATIONAL SEO */}
      {(activeTab === 'generator' || activeTab === 'international') && (
        <div className="bg-white p-6 rounded-xl border border-[#E8DDD0] space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b pb-4">
            <div className="flex flex-wrap gap-2">
              {MARKETS.map((m) => (
                <label key={m} className="inline-flex items-center gap-1.5 text-xs bg-[#FAF6F0] px-2.5 py-1 rounded-lg border cursor-pointer">
                  <input
                    type="checkbox"
                    checked={selectedMarkets.includes(m)}
                    onChange={(e) =>
                      setSelectedMarkets((prev) =>
                        e.target.checked ? [...prev, m] : prev.filter((x) => x !== m)
                      )
                    }
                  />
                  <span>{m}</span>
                </label>
              ))}
            </div>

            <button
              onClick={runContentGeneration}
              disabled={loading}
              className="px-4 py-2.5 bg-[#8D1B1C] text-white text-xs font-bold rounded-lg flex items-center gap-2 cursor-pointer"
            >
              {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <RefreshCw className="w-4 h-4" />}
              <span>Generate Localized SEO Content</span>
            </button>
          </div>

          {marketVersions.length > 0 && (
            <div className="space-y-4">
              <div className="flex flex-wrap gap-2">
                {marketVersions.map((mv) => (
                  <button
                    key={mv.market}
                    onClick={() => setActiveMarket(mv.market)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer ${
                      activeMarket === mv.market ? 'bg-[#2D0B0C] text-white' : 'bg-stone-100 text-stone-700'
                    }`}
                  >
                    {mv.market} ({mv.languageVariant})
                  </button>
                ))}
              </div>

              {activeMarketVersion && (
                <div className="grid grid-cols-1 gap-3 text-xs">
                  <div>
                    <label className="font-bold block mb-1">SEO Title</label>
                    <input
                      value={activeMarketVersion.seoTitle}
                      onChange={(e) => updateActiveMarketField('seoTitle', e.target.value)}
                      className="w-full p-2 border rounded-lg"
                    />
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="font-bold block mb-1">Meta Title</label>
                      <input
                        value={activeMarketVersion.metaTitle}
                        onChange={(e) => updateActiveMarketField('metaTitle', e.target.value)}
                        className="w-full p-2 border rounded-lg"
                      />
                    </div>
                    <div>
                      <label className="font-bold block mb-1">Image ALT Text</label>
                      <input
                        value={activeMarketVersion.imageAlt}
                        onChange={(e) => updateActiveMarketField('imageAlt', e.target.value)}
                        className="w-full p-2 border rounded-lg"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="font-bold block mb-1">Meta Description</label>
                    <textarea
                      rows={2}
                      value={activeMarketVersion.metaDescription}
                      onChange={(e) => updateActiveMarketField('metaDescription', e.target.value)}
                      className="w-full p-2 border rounded-lg"
                    />
                  </div>
                  <div>
                    <label className="font-bold block mb-1">Detailed Product Description</label>
                    <textarea
                      rows={4}
                      value={activeMarketVersion.detailedDesc}
                      onChange={(e) => updateActiveMarketField('detailedDesc', e.target.value)}
                      className="w-full p-2 border rounded-lg"
                    />
                  </div>

                  <div className="flex flex-wrap gap-2 pt-2">
                    <button
                      onClick={runValidation}
                      className="px-4 py-2 bg-amber-600 text-white font-bold rounded-lg flex items-center gap-1.5 cursor-pointer"
                    >
                      <ShieldCheck className="w-4 h-4" /> Validate Quality
                    </button>
                    <button
                      onClick={() => handlePublish('DRAFT')}
                      className="px-4 py-2 bg-stone-700 text-white font-bold rounded-lg flex items-center gap-1.5 cursor-pointer"
                    >
                      <Save className="w-4 h-4" /> Save Draft
                    </button>
                    <button
                      onClick={() => handlePublish('PUBLISHED')}
                      className="px-4 py-2 bg-emerald-700 text-white font-bold rounded-lg flex items-center gap-1.5 cursor-pointer"
                    >
                      <Send className="w-4 h-4" /> Approve &amp; Publish
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* TAB 7: SEO VALIDATION */}
      {activeTab === 'validation' && (
        <div className="bg-white p-6 rounded-xl border border-[#E8DDD0] space-y-4">
          {!validationReport ? (
            <p className="text-xs text-[#5C534E]">Generate content first, then click &ldquo;Validate Quality&rdquo;.</p>
          ) : (
            <div className="space-y-4 text-xs">
              <div className="flex items-center justify-between bg-[#FAF6F0] p-4 rounded-xl border">
                <span className="font-bold text-sm text-[#2D0B0C]">Overall Content Quality Score</span>
                <span className="text-2xl font-extrabold text-[#8D1B1C]">{validationReport.overallScore} / 100</span>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div className="p-3 border rounded-lg">Keyword Relevance: <strong>{validationReport.keywordRelevance}/20</strong></div>
                <div className="p-3 border rounded-lg">Product Accuracy: <strong>{validationReport.productAccuracy}/20</strong></div>
                <div className="p-3 border rounded-lg">Content Quality: <strong>{validationReport.contentQuality}/20</strong></div>
                <div className="p-3 border rounded-lg">Intent Alignment: <strong>{validationReport.intentAlignment}/15</strong></div>
                <div className="p-3 border rounded-lg">Metadata: <strong>{validationReport.metadataScore}/10</strong></div>
                <div className="p-3 border rounded-lg">Image SEO: <strong>{validationReport.imageSeoScore}/5</strong></div>
                <div className="p-3 border rounded-lg">Technical SEO: <strong>{validationReport.technicalSeoScore}/10</strong></div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* TAB 8: GENERATION HISTORY */}
      {activeTab === 'history' && (
        <div className="bg-white p-6 rounded-xl border border-[#E8DDD0] space-y-3 text-xs">
          <h3 className="font-bold text-sm text-[#2D0B0C]">Recent SEO Generations</h3>
          {historyData.generations?.map((g) => (
            <div key={g.id} className="p-3 border rounded-lg flex items-center justify-between">
              <div>
                <p className="font-bold">{g.productTitle}</p>
                <p className="text-[#5C534E]">Markets: {g.marketVersions?.map((m) => m.market).join(', ')}</p>
              </div>
              <span className="px-2.5 py-1 rounded-full bg-[#FAF6F0] border font-bold text-[#8D1B1C]">{g.status}</span>
            </div>
          ))}
        </div>
      )}

      {/* TAB 9: API USAGE & SETTINGS */}
      {activeTab === 'usage' && (
        <div className="bg-white p-6 rounded-xl border border-[#E8DDD0] space-y-4 text-xs">
          <h3 className="font-bold text-sm text-[#2D0B0C]">Server-Side Provider Status</h3>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="p-3 border rounded-lg">
              DataForSEO: <strong>{usageData.configuredProviders?.dataForSeo ? 'Connected' : 'Missing Credentials'}</strong>
            </div>
            <div className="p-3 border rounded-lg">
              Gemini Vision/AI: <strong>{usageData.configuredProviders?.gemini ? 'Connected' : 'Missing Key'}</strong>
            </div>
            <div className="p-3 border rounded-lg">
              OpenAI Vision/AI: <strong>{usageData.configuredProviders?.openai ? 'Connected' : 'Missing Key'}</strong>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
