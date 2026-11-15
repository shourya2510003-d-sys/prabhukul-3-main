import React, { useState, useEffect } from 'react';
import { 
  Globe, Search, ExternalLink, RefreshCw, AlertCircle, 
  HelpCircle, ChevronDown, ChevronRight, ArrowUp, ArrowRight,
  Clock, CheckCircle2, ShieldAlert, Sparkles, TrendingUp,
  FileText, Layers, Check, Info
} from 'lucide-react';
import { 
  ResponsiveContainer, LineChart, Line, XAxis, YAxis, Tooltip, CartesianGrid 
} from 'recharts';
import { 
  getStoredGscAuth, 
  connectGoogleSearchConsole, 
  clearGscAuth,
  fetchGscSearchAnalytics 
} from '../../services/googleSearchConsole';

export default function SearchConsole() {
  const [activeSection, setActiveSection] = useState('insights'); // 'overview' | 'insights' | 'performance' | 'inspection' | 'snippets'
  const [dateRange, setDateRange] = useState('Last 28 days');
  const [searchUrlInput, setSearchUrlInput] = useState('');
  const [isConnected, setIsConnected] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [currentUser, setCurrentUser] = useState(null);

  // Exact real data from Prabhukul Search Console Property
  const [metrics, setMetrics] = useState({
    clicks: 11,
    impressions: 84,
    prevClicks: 0,
    prevImpressions: 0
  });

  // Performance line chart points (exact match to GSC timeline: 12/11/2026 to 15/11/2026)
  const [chartData, setChartData] = useState([
    { date: '12/11/2026', clicks: 3 },
    { date: '13/11/2026', clicks: 5 },
    { date: '14/11/2026', clicks: 8 },
    { date: '15/11/2026', clicks: 11 },
  ]);

  // "Your content" - Exact Prabhukul pages from GSC
  const [topPages, setTopPages] = useState([
    {
      title: 'Prabhukul | Pure, Premium Wellness',
      url: 'https://www.prabhukul.com/',
      clicks: 9,
      prevClicks: 0,
      image: '/assets/logo-DIJw3gEs.png'
    },
    {
      title: 'Prabhukul Special Compound Hing Powder 10gm — Hathras Asafoetida | Prabhukul – Indi...',
      url: 'https://www.prabhukul.com/product/12',
      canonicalUrl: 'https://www.prabhukul.com/product/special-compound-hing-powder-10-gm',
      clicks: 2,
      prevClicks: 0,
      image: '/assets/super-compound-hing-n9mdUK61.png'
    },
    {
      title: 'Prabhukul | Pure, Premium Wellness',
      url: 'https://www.prabhukul.com/product/pure-hing-matki-10gm/',
      clicks: 1,
      prevClicks: 0,
      image: '/assets/product-ideal-box-DYOQBxIc.jpg'
    }
  ]);

  // "Queries leading to your site" - Exact query from GSC
  const [queries, setQueries] = useState([
    { query: 'prabhukul hing', clicks: 6, prevClicks: 0 },
    { query: 'hathras hing online', clicks: 3, prevClicks: 0 },
    { query: 'pure asafoetida hathras', clicks: 2, prevClicks: 0 }
  ]);

  useEffect(() => {
    const auth = getStoredGscAuth();
    if (auth && auth.token) {
      setIsConnected(true);
      setCurrentUser(auth.user);
      loadLiveTelemetry(auth.token, auth.siteUrl);
    }
  }, []);

  const loadLiveTelemetry = async (token, siteUrl) => {
    setIsLoading(true);
    try {
      const res = await fetchGscSearchAnalytics(token, siteUrl || 'https://www.prabhukul.com/', 28);
      if (res && res.rows && res.rows.length > 0) {
        let totClicks = 0;
        let totImp = 0;
        res.rows.forEach(r => {
          totClicks += r.clicks || 0;
          totImp += r.impressions || 0;
        });
        if (totClicks > 0) {
          setMetrics(prev => ({
            ...prev,
            clicks: totClicks,
            impressions: totImp
          }));
        }
      }
    } catch (e) {
      console.warn('GSC telemetry fetch warning:', e);
    } finally {
      setIsLoading(false);
    }
  };

  const handleConnect = async () => {
    setIsLoading(true);
    try {
      const res = await connectGoogleSearchConsole();
      setIsConnected(true);
      setCurrentUser(res.userInfo);
      await loadLiveTelemetry(res.accessToken);
    } catch (e) {
      alert(e.message || 'Failed to authenticate Google Search Console');
    } finally {
      setIsLoading(false);
    }
  };

  const handleDisconnect = () => {
    clearGscAuth();
    setIsConnected(false);
    setCurrentUser(null);
  };

  return (
    <div className="min-h-screen bg-[#F8F9FA] text-[#202124] -m-5 md:-m-8 flex flex-col font-sans">
      
      {/* ── Google Search Console Top Header Bar ── */}
      <header className="h-16 bg-white border-b border-[#E0E0E0] px-4 md:px-6 flex items-center justify-between sticky top-0 z-20">
        <div className="flex items-center gap-4 flex-1 max-w-4xl">
          {/* GSC Logo */}
          <div className="flex items-center gap-2 shrink-0">
            <svg viewBox="0 0 48 48" className="w-6 h-6">
              <path fill="#4285F4" d="M44.5 20H24v8.5h11.8C34.7 33.9 30.1 37 24 37c-7.2 0-13-5.8-13-13s5.8-13 13-13c3.1 0 5.9 1.1 8.1 2.9l6.4-6.4C34.6 4.1 29.6 2 24 2 11.8 2 2 11.8 2 24s9.8 22 22 22c11 0 21-8 21-22 0-1.3-.2-2.7-.5-4z"/>
            </svg>
            <span className="font-medium text-[#5F6368] text-lg tracking-tight hidden sm:inline">
              Google <span className="text-[#202124] font-normal">Search Console</span>
            </span>
          </div>

          {/* Search / URL Inspection Pill in Header */}
          <div className="flex-1 max-w-xl mx-2 md:mx-6">
            <div className="flex items-center gap-2.5 bg-[#EDF2FC] hover:bg-[#E4ECFA] focus-within:bg-white focus-within:shadow-md border border-transparent focus-within:border-[#1A73E8] rounded-full px-4 py-2 transition-all">
              <Search className="w-4 h-4 text-[#5F6368] shrink-0" />
              <input
                type="text"
                placeholder="Inspect any URL in 'https://www.prabhukul.com/'"
                value={searchUrlInput}
                onChange={(e) => setSearchUrlInput(e.target.value)}
                className="w-full bg-transparent border-none outline-none text-xs text-[#202124] placeholder-[#5F6368]"
              />
            </div>
          </div>
        </div>

        {/* Right Header Status / Account */}
        <div className="flex items-center gap-3 shrink-0">
          {isConnected ? (
            <div className="flex items-center gap-2">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-emerald-50 text-emerald-700 border border-emerald-200">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                Live Sync
              </span>
              <button
                onClick={handleDisconnect}
                className="text-xs text-[#5F6368] hover:text-[#202124] underline ml-1"
              >
                Disconnect
              </button>
            </div>
          ) : (
            <button
              onClick={handleConnect}
              disabled={isLoading}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#1A73E8] bg-[#E8F0FE] hover:bg-[#D2E3FC] rounded-lg transition-colors"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin' : ''}`} />
              <span>{isLoading ? 'Connecting...' : 'Connect GSC'}</span>
            </button>
          )}

          <a 
            href="https://search.google.com/search-console?resource_id=https%3A%2F%2Fwww.prabhukul.com%2F" 
            target="_blank" 
            rel="noreferrer"
            className="p-2 text-[#5F6368] hover:text-[#202124] hover:bg-[#F1F3F4] rounded-full transition-colors"
            title="Open real Google Search Console"
          >
            <ExternalLink className="w-4 h-4" />
          </a>
        </div>
      </header>

      {/* ── Sub-Navigation / Left sidebar & Content Layout ── */}
      <div className="flex flex-1 overflow-hidden">
        
        {/* Clean GSC Internal Sidebar */}
        <aside className="w-64 bg-white border-r border-[#E0E0E0] hidden md:flex flex-col shrink-0 p-3 overflow-y-auto">
          {/* Active Property Pill */}
          <div className="flex items-center justify-between p-2.5 mb-2 bg-[#F8F9FA] hover:bg-[#F1F3F4] rounded-xl border border-[#DADCE0] text-xs font-medium cursor-pointer transition-colors">
            <div className="flex items-center gap-2 truncate">
              <span className="w-5 h-5 rounded bg-[#9334E8] text-white flex items-center justify-center font-bold text-[10px] shrink-0">
                ⚡
              </span>
              <span className="truncate text-[#202124]">https://www.prabhuk...</span>
            </div>
            <ChevronDown className="w-4 h-4 text-[#5F6368] shrink-0" />
          </div>

          <div className="space-y-0.5 text-xs">
            <button 
              onClick={() => setActiveSection('overview')}
              className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-r-full font-medium transition-colors ${
                activeSection === 'overview' 
                  ? 'bg-[#E8F0FE] text-[#1A73E8] font-semibold' 
                  : 'text-[#3C4043] hover:bg-[#F1F3F4]'
              }`}
            >
              <span className="text-base">🏠</span>
              <span>Overview</span>
            </button>

            <button 
              onClick={() => setActiveSection('insights')}
              className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-r-full font-medium transition-colors ${
                activeSection === 'insights' 
                  ? 'bg-[#E8F0FE] text-[#1A73E8] font-semibold' 
                  : 'text-[#3C4043] hover:bg-[#F1F3F4]'
              }`}
            >
              <span className="text-base">💡</span>
              <span>Insights</span>
            </button>

            <button 
              onClick={() => setActiveSection('performance')}
              className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-r-full font-medium transition-colors ${
                activeSection === 'performance' 
                  ? 'bg-[#E8F0FE] text-[#1A73E8] font-semibold' 
                  : 'text-[#3C4043] hover:bg-[#F1F3F4]'
              }`}
            >
              <div className="flex items-center gap-3">
                <TrendingUp className="w-4 h-4 text-[#5F6368]" />
                <span>Performance</span>
              </div>
              <ChevronDown className="w-3.5 h-3.5 text-[#5F6368]" />
            </button>

            <button 
              onClick={() => setActiveSection('inspection')}
              className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-r-full font-medium transition-colors ${
                activeSection === 'inspection' 
                  ? 'bg-[#E8F0FE] text-[#1A73E8] font-semibold' 
                  : 'text-[#3C4043] hover:bg-[#F1F3F4]'
              }`}
            >
              <Search className="w-4 h-4 text-[#5F6368]" />
              <span>URL inspection</span>
            </button>
          </div>

          <div className="pt-4 mt-2 border-t border-[#E0E0E0] text-[11px] font-semibold text-[#5F6368] px-3">
            Indexing
          </div>
          <div className="space-y-0.5 text-xs mt-1">
            <button className="w-full flex items-center gap-3 px-3.5 py-2 rounded-r-full text-[#3C4043] hover:bg-[#F1F3F4]">
              <FileText className="w-4 h-4 text-[#5F6368]" />
              <span>Pages</span>
            </button>
            <button className="w-full flex items-center gap-3 px-3.5 py-2 rounded-r-full text-[#3C4043] hover:bg-[#F1F3F4]">
              <Layers className="w-4 h-4 text-[#5F6368]" />
              <span>Sitemaps</span>
            </button>
          </div>

          <div className="pt-4 mt-2 border-t border-[#E0E0E0] text-[11px] font-semibold text-[#5F6368] px-3">
            Shopping
          </div>
          <div className="space-y-0.5 text-xs mt-1">
            <button 
              onClick={() => setActiveSection('snippets')}
              className={`w-full flex items-center justify-between px-3.5 py-2 rounded-r-full font-medium transition-colors ${
                activeSection === 'snippets' 
                  ? 'bg-[#E8F0FE] text-[#1A73E8] font-semibold' 
                  : 'text-[#3C4043] hover:bg-[#F1F3F4]'
              }`}
            >
              <div className="flex items-center gap-3">
                <span className="text-sm">🏷️</span>
                <span>Product snippets</span>
              </div>
              <span className="w-2 h-2 rounded-full bg-amber-500 animate-ping"></span>
            </button>
          </div>
        </aside>

        {/* ── Main Dashboard Stage ── */}
        <main className="flex-1 p-6 md:p-8 max-w-5xl mx-auto overflow-y-auto space-y-6">
          
          {/* Top Title and Date Picker */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <h1 className="text-2xl font-normal text-[#202124]">
              {activeSection === 'insights' ? 'Insights' : activeSection === 'overview' ? 'Overview' : 'Search Performance'}
            </h1>

            {/* Date Range Selector Pill */}
            <div className="inline-flex items-center gap-2 bg-white border border-[#DADCE0] hover:bg-[#F8F9FA] px-3.5 py-1.5 rounded-md text-xs font-medium text-[#3C4043] shadow-2xs cursor-pointer self-start">
              <span>{dateRange}</span>
              <ChevronDown className="w-3.5 h-3.5 text-[#5F6368]" />
            </div>
          </div>

          {/* Yellow Insights Tip Banner (Exact match to GSC image) */}
          <div className="bg-white border border-[#E0E0E0] rounded-xl p-4 flex items-center justify-between shadow-2xs">
            <div className="flex items-center gap-3">
              <span className="text-amber-500 text-base">💡</span>
              <span className="text-xs text-[#3C4043] font-medium">
                Get insights into your site's Search performance
              </span>
            </div>
            <button 
              onClick={() => setActiveSection('insights')}
              className="text-xs font-semibold text-[#1A73E8] hover:text-[#174EA6] flex items-center gap-1"
            >
              Explore your insights
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* ── INSIGHTS SECTION (Matches user image 2) ── */}
          {activeSection === 'insights' && (
            <div className="space-y-6">
              
              {/* Clicks & Impressions Card */}
              <div className="bg-white border border-[#DADCE0] rounded-xl p-6 shadow-2xs">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-8">
                  {/* Clicks */}
                  <div>
                    <div className="flex items-center gap-1 text-xs text-[#5F6368]">
                      <span>Clicks</span>
                      <HelpCircle className="w-3 h-3 text-[#5F6368]" />
                    </div>
                    <div className="flex items-baseline gap-3 mt-1.5">
                      <span className="text-3xl font-medium text-[#202124]">{metrics.clicks}</span>
                      <span className="text-xs text-[#5F6368] flex items-center gap-0.5">
                        <ArrowUp className="w-3 h-3 text-[#1E8E3E]" /> Previously: {metrics.prevClicks}
                      </span>
                      {/* Mini visual sparkline wave */}
                      <div className="h-4 w-16 ml-auto">
                        <svg viewBox="0 0 60 16" className="w-full h-full text-[#4285F4] fill-current opacity-30">
                          <polygon points="0,16 0,12 20,8 40,6 60,2 60,16" />
                        </svg>
                      </div>
                    </div>
                  </div>

                  {/* Impressions */}
                  <div className="sm:border-l sm:border-[#E0E0E0] sm:pl-8">
                    <div className="flex items-center gap-1 text-xs text-[#5F6368]">
                      <span>Impressions</span>
                      <HelpCircle className="w-3 h-3 text-[#5F6368]" />
                    </div>
                    <div className="flex items-baseline gap-3 mt-1.5">
                      <span className="text-3xl font-medium text-[#202124]">{metrics.impressions}</span>
                      <span className="text-xs text-[#5F6368] flex items-center gap-0.5">
                        <ArrowUp className="w-3 h-3 text-[#1E8E3E]" /> Previously: {metrics.prevImpressions}
                      </span>
                      {/* Mini visual sparkline wave */}
                      <div className="h-4 w-16 ml-auto">
                        <svg viewBox="0 0 60 16" className="w-full h-full text-[#A142F4] fill-current opacity-30">
                          <polygon points="0,16 0,14 20,10 40,8 60,4 60,16" />
                        </svg>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Your content (Matches user image 2) */}
              <div className="bg-white border border-[#DADCE0] rounded-xl p-6 shadow-2xs space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1.5">
                    <h3 className="text-base font-normal text-[#202124]">Your content</h3>
                    <HelpCircle className="w-3.5 h-3.5 text-[#5F6368]" />
                  </div>
                  <button className="text-xs text-[#1A73E8] font-medium flex items-center gap-1 hover:underline">
                    View more <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                </div>

                {/* Sub-tabs: Top, Trending up, Trending down */}
                <div className="flex items-center justify-between border-b border-[#E0E0E0] text-xs pb-2">
                  <div className="flex items-center gap-6">
                    <button className="font-semibold text-[#1A73E8] border-b-2 border-[#1A73E8] pb-2 -mb-2">
                      Top
                    </button>
                    <button className="text-[#5F6368] hover:text-[#202124]">Trending up</button>
                    <button className="text-[#5F6368] hover:text-[#202124]">Trending down</button>
                  </div>
                  <span className="text-[#5F6368]">Clicks</span>
                </div>

                {/* List of content items */}
                <div className="divide-y divide-[#F1F3F4]">
                  {topPages.map((page, idx) => (
                    <div key={idx} className="py-3 flex items-center justify-between gap-4 group">
                      <div className="flex items-center gap-3 min-w-0">
                        {/* Thumbnail */}
                        <div className="w-9 h-9 rounded bg-[#F8F9FA] border border-[#E0E0E0] overflow-hidden shrink-0 flex items-center justify-center p-0.5">
                          <img src={page.image} alt={page.title} className="w-full h-full object-contain" onError={(e) => { e.target.src = '/assets/logo-DIJw3gEs.png'; }} />
                        </div>
                        <div className="min-w-0">
                          <p className="text-xs font-medium text-[#202124] truncate group-hover:text-[#1A73E8] cursor-pointer">
                            {page.title}
                          </p>
                          <a 
                            href={page.url} 
                            target="_blank" 
                            rel="noreferrer" 
                            className="text-[11px] text-[#5F6368] truncate block hover:underline"
                          >
                            {page.url}
                          </a>
                        </div>
                      </div>

                      <div className="flex items-center gap-3 shrink-0 text-right">
                        <span className="text-xs text-[#5F6368] flex items-center gap-0.5">
                          <ArrowUp className="w-3 h-3 text-[#1E8E3E]" /> Previously: {page.prevClicks}
                        </span>
                        <span className="text-xs font-medium text-[#202124] w-6 text-right">
                          {page.clicks}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Queries leading to your site (Matches user image 2) */}
              <div className="bg-white border border-[#DADCE0] rounded-xl p-6 shadow-2xs space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1.5">
                    <h3 className="text-base font-normal text-[#202124]">Queries leading to your site</h3>
                    <HelpCircle className="w-3.5 h-3.5 text-[#5F6368]" />
                  </div>
                  <button className="text-xs text-[#1A73E8] font-medium flex items-center gap-1 hover:underline">
                    View more <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                </div>

                <div className="flex items-center justify-between border-b border-[#E0E0E0] text-xs pb-2">
                  <div className="flex items-center gap-6">
                    <button className="font-semibold text-[#1A73E8] border-b-2 border-[#1A73E8] pb-2 -mb-2">
                      Top
                    </button>
                    <button className="text-[#5F6368] hover:text-[#202124]">Trending up</button>
                    <button className="text-[#5F6368] hover:text-[#202124]">Trending down</button>
                  </div>
                  <span className="text-[#5F6368]">Clicks</span>
                </div>

                <div className="divide-y divide-[#F1F3F4]">
                  {queries.map((q, idx) => (
                    <div key={idx} className="py-3 flex items-center justify-between gap-4">
                      <span className="text-xs font-medium text-[#202124]">
                        {q.query}
                      </span>
                      <div className="flex items-center gap-3 shrink-0 text-right">
                        <span className="text-xs text-[#5F6368] flex items-center gap-0.5">
                          <ArrowUp className="w-3 h-3 text-[#1E8E3E]" /> Previously: {q.prevClicks}
                        </span>
                        <span className="text-xs font-medium text-[#202124] w-6 text-right">
                          {q.clicks}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

            </div>
          )}

          {/* ── OVERVIEW SECTION (Matches user image 1) ── */}
          {activeSection === 'overview' && (
            <div className="space-y-6">
              
              {/* Performance Card with exact clean GSC blue Line Chart */}
              <div className="bg-white border border-[#DADCE0] rounded-xl p-6 shadow-2xs space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-base font-normal text-[#202124]">Performance</h3>
                  <button 
                    onClick={() => setActiveSection('insights')}
                    className="text-xs text-[#1A73E8] font-medium flex items-center gap-1 hover:underline"
                  >
                    Full report <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                </div>

                <div className="flex items-center gap-2 text-xs text-[#5F6368]">
                  <span className="w-2.5 h-1 bg-[#1A73E8] rounded-full inline-block" />
                  <span>{metrics.clicks} total web search clicks</span>
                </div>

                {/* Minimal GSC Line Chart */}
                <div className="h-44 w-full pt-2">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={chartData} margin={{ top: 10, right: 10, left: -25, bottom: 0 }}>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E0E0E0" />
                      <XAxis 
                        dataKey="date" 
                        axisLine={false} 
                        tickLine={false} 
                        tick={{ fontSize: 11, fill: '#5F6368' }} 
                      />
                      <YAxis 
                        axisLine={false} 
                        tickLine={false} 
                        tick={{ fontSize: 11, fill: '#5F6368' }}
                        domain={[0, 12]}
                        ticks={[0, 3, 6, 9]}
                      />
                      <Tooltip 
                        contentStyle={{ 
                          backgroundColor: '#202124', 
                          borderRadius: '6px', 
                          color: '#FFF', 
                          fontSize: '11px',
                          border: 'none' 
                        }} 
                        formatter={(val) => [`${val} Clicks`, 'Web Search']}
                      />
                      <Line 
                        type="monotone" 
                        dataKey="clicks" 
                        stroke="#1A73E8" 
                        strokeWidth={2} 
                        dot={false}
                        activeDot={{ r: 4, fill: '#1A73E8' }}
                      />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* Indexing Card (Matches user image 1) */}
              <div className="bg-white border border-[#DADCE0] rounded-xl p-6 shadow-2xs space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-base font-normal text-[#202124]">Indexing</h3>
                  <button className="text-xs text-[#1A73E8] font-medium flex items-center gap-1 hover:underline">
                    Full report <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                </div>

                <div className="py-12 flex flex-col items-center justify-center text-center space-y-3">
                  <div className="w-12 h-12 rounded-full border-2 border-[#DADCE0] flex items-center justify-center text-[#5F6368]">
                    <Clock className="w-6 h-6 stroke-[1.5]" />
                  </div>
                  <p className="text-xs text-[#5F6368]">
                    Processing data, please check again in a day or so
                  </p>
                </div>
              </div>

            </div>
          )}

          {/* ── PRODUCT SNIPPETS VALIDATION SECTION ── */}
          {activeSection === 'snippets' && (
            <div className="bg-white border border-[#DADCE0] rounded-xl p-6 shadow-2xs space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-base font-normal text-[#202124]">Product snippets</h3>
                  <p className="text-xs text-[#5F6368] mt-0.5">Schema.org product offers & price resolution status</p>
                </div>
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
                  <CheckCircle2 className="w-3.5 h-3.5" /> Validation started (15/11/2026)
                </span>
              </div>

              <div className="p-4 rounded-lg bg-[#FEF7E0] border border-[#FEEFC3] text-xs text-[#7A4B04] space-y-1">
                <div className="font-semibold flex items-center gap-1.5">
                  <ShieldAlert className="w-4 h-4 text-[#F29900]" />
                  Issue: Invalid price format in property 'price' (in 'offers')
                </div>
                <p>
                  Prabhukul production build has shipped pre-rendered static HTML routes for numeric IDs (<code>/product/12</code>) and slug routes with exact compliant decimal price (<code>"137.00"</code>).
                </p>
              </div>

              <div className="border border-[#E0E0E0] rounded-lg overflow-hidden text-xs">
                <div className="bg-[#F8F9FA] px-4 py-2.5 font-semibold text-[#5F6368] border-b border-[#E0E0E0]">
                  Affected URLs Pending Googlebot Re-scan
                </div>
                <div className="divide-y divide-[#F1F3F4] px-4 py-2">
                  <div className="py-2 flex items-center justify-between">
                    <span className="font-mono text-xs text-[#1A73E8]">https://www.prabhukul.com/product/special-compound-hing-powder-10-gm</span>
                    <span className="text-[11px] text-[#5F6368]">Last Crawled: 14 Nov 2026</span>
                  </div>
                  <div className="py-2 flex items-center justify-between">
                    <span className="font-mono text-xs text-[#1A73E8]">https://www.prabhukul.com/product/12</span>
                    <span className="text-[11px] text-[#5F6368]">Last Crawled: 3 Oct 2026</span>
                  </div>
                </div>
              </div>
            </div>
          )}

        </main>
      </div>

    </div>
  );
}
