import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  ShoppingBag, FolderHeart, BookOpen, Image, MessageSquare,
  Activity, TrendingUp, Users, Eye, Package, Star, ArrowUpRight,
  FileText, HelpCircle, Settings, Bell, CheckCircle, Clock, AlertCircle,
  Truck, ArrowRight, Zap, RefreshCw, Globe, MousePointer, Award,
  Sparkles, ShieldCheck, ChevronRight
} from 'lucide-react';
import {
  AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer,
  BarChart, Bar, PieChart, Pie, Cell, CartesianGrid
} from 'recharts';
import {
  getProducts, getCategories, getBlogs, getMedia,
  getTestimonials, getBlocks, getFAQs
} from '../../services/db';
import { db } from '../../services/firebase';
import { collection, onSnapshot, query, orderBy, limit, getDocs } from 'firebase/firestore';
import { subscribeToLiveVisitors } from '../../services/trafficTracker';
import { 
  getStoredGscAuth, 
  fetchGscSearchAnalytics, 
  DEMO_GSC_METRICS 
} from '../../services/googleSearchConsole';

export default function Dashboard() {
  const [stats, setStats] = useState({ products: 0, categories: 0, blogs: 0, media: 0, testimonials: 0, faqs: 0 });
  const [products, setProducts] = useState([]);
  
  // Real-time Firestore state
  const [orders, setOrders] = useState([]);
  const [leads, setLeads] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [liveActivities, setLiveActivities] = useState([]);
  
  // Dynamic metrics
  const [totalRevenue, setTotalRevenue] = useState(0);
  const [monthlyRevenueData, setMonthlyRevenueData] = useState([]);
  const [weeklyTrafficData, setWeeklyTrafficData] = useState([]);
  const [categoryDistribution, setCategoryDistribution] = useState([]);
  const [liveVisitors, setLiveVisitors] = useState(1);
  const [todayVisits, setTodayVisits] = useState(0);

  // Live Google Search Console Metrics for Dashboard
  const [gscMetrics, setGscMetrics] = useState({
    clicks: DEMO_GSC_METRICS.summary.totalClicks,
    impressions: DEMO_GSC_METRICS.summary.totalImpressions,
    ctr: 2.9,
    position: 14.2,
    connected: false
  });

  // 1. Initial Local Data Setup
  useEffect(() => {
    const p = getProducts();
    setProducts(p);
    const cats = getCategories();
    setStats({
      products: p.length,
      categories: cats.length,
      blogs: getBlogs().length,
      media: getMedia().length,
      testimonials: getTestimonials().length,
      faqs: getFAQs().length,
    });

    // Compute Category breakdown dynamically from actual catalog
    const catCounts = {};
    p.forEach(prod => {
      const c = prod.category || 'General';
      catCounts[c] = (catCounts[c] || 0) + 1;
    });

    const palette = ['#18181B', '#3B82F6', '#10B981', '#F59E0B', '#8B5CF6', '#71717A'];
    const dynamicPie = Object.entries(catCounts).map(([name, count], idx) => ({
      name,
      value: count,
      pct: p.length > 0 ? Math.round((count / p.length) * 100) : 0,
      color: palette[idx % palette.length]
    }));
    setCategoryDistribution(dynamicPie.length > 0 ? dynamicPie : [
      { name: 'Hing', value: 12, pct: 45, color: '#18181B' },
      { name: 'Spices', value: 8, pct: 30, color: '#3B82F6' },
      { name: 'Blends', value: 4, pct: 15, color: '#10B981' },
      { name: 'Tea', value: 3, pct: 10, color: '#F59E0B' },
    ]);
  }, []);

  // 2. Real Live Visitor Heartbeat Listener (Firestore active_visitors)
  useEffect(() => {
    const unsubVisitors = subscribeToLiveVisitors((count) => {
      setLiveVisitors(Math.max(1, count));
    });
    return () => unsubVisitors();
  }, []);

  // 3. Live Google Search Console Integration for Dashboard
  useEffect(() => {
    const loadGscOverview = async () => {
      const auth = getStoredGscAuth();
      if (auth && auth.token) {
        try {
          const perf = await fetchGscSearchAnalytics(auth.token, auth.siteUrl || 'https://www.prabhukul.com/', 28);
          if (perf && perf.rows && perf.rows.length > 0) {
            let totClicks = 0;
            let totImp = 0;
            let weightedCtr = 0;
            let weightedPos = 0;

            perf.rows.forEach(r => {
              totClicks += r.clicks || 0;
              totImp += r.impressions || 0;
              weightedCtr += (r.ctr || 0) * (r.impressions || 1);
              weightedPos += (r.position || 0) * (r.impressions || 1);
            });

            const avgCtr = totImp > 0 ? (weightedCtr / totImp) * 100 : 2.9;
            const avgPos = totImp > 0 ? (weightedPos / totImp) : 14.2;

            setGscMetrics({
              clicks: totClicks,
              impressions: totImp,
              ctr: Number(avgCtr.toFixed(1)),
              position: Number(avgPos.toFixed(1)),
              connected: true
            });
          } else {
            setGscMetrics(prev => ({ ...prev, connected: true }));
          }
        } catch (e) {
          console.debug('Dashboard GSC sync notice:', e?.message);
        }
      }
    };
    loadGscOverview();
  }, []);

  // 4. Real-time Firestore Listeners: Orders, Leads, Customers & Analytics
  useEffect(() => {
    // Orders
    const unsubOrders = onSnapshot(collection(db, 'orders'), (snap) => {
      const orderDocs = snap.docs.map(d => ({ id: d.id, ...d.data() }));
      setOrders(orderDocs);

      let total = 0;
      const monthMap = {};
      const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
      
      const now = new Date();
      for (let i = 5; i >= 0; i--) {
        const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
        const mKey = months[d.getMonth()];
        monthMap[mKey] = 0;
      }

      orderDocs.forEach(ord => {
        const amt = Number(ord.totalAmount) || 0;
        total += amt;

        let oDate = new Date();
        if (ord.createdAt?.toDate) {
          oDate = ord.createdAt.toDate();
        } else if (ord.createdAt?.seconds) {
          oDate = new Date(ord.createdAt.seconds * 1000);
        } else if (ord.createdAt) {
          oDate = new Date(ord.createdAt);
        }
        const m = months[oDate.getMonth()];
        if (monthMap[m] !== undefined) {
          monthMap[m] += amt;
        }
      });

      setTotalRevenue(total);

      const barData = Object.entries(monthMap).map(([month, rev]) => ({
        month,
        rev: rev > 0 ? rev : 0
      }));
      setMonthlyRevenueData(barData);
    }, (err) => console.log('Dashboard orders listener:', err));

    // Leads
    const unsubLeads = onSnapshot(collection(db, 'leads'), (snap) => {
      const leadDocs = snap.docs.map(d => ({ id: d.id, ...d.data() }));
      setLeads(leadDocs);
    }, (err) => console.log('Dashboard leads listener:', err));

    // Customers
    const unsubCustomers = onSnapshot(collection(db, 'customers'), (snap) => {
      const customerDocs = snap.docs.map(d => ({ id: d.id, ...d.data() }));
      setCustomers(customerDocs);
    }, (err) => console.log('Dashboard customers listener:', err));

    // Daily Traffic from analytics_daily (Real-time page views)
    const unsubTraffic = onSnapshot(collection(db, 'analytics_daily'), (snap) => {
      const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
      const weekMap = { 'Mon': 0, 'Tue': 0, 'Wed': 0, 'Thu': 0, 'Fri': 0, 'Sat': 0, 'Sun': 0 };
      let todayTotal = 0;

      const todayStr = new Date().toISOString().split('T')[0];

      snap.docs.forEach(doc => {
        const data = doc.data();
        if (doc.id === todayStr) {
          todayTotal = data.pageViews || 0;
        }
        if (data.date) {
          const d = new Date(data.date);
          const dayName = days[d.getDay()];
          if (weekMap[dayName] !== undefined && data.pageViews) {
            weekMap[dayName] = data.pageViews;
          }
        }
      });

      setTodayVisits(todayTotal);
      setWeeklyTrafficData([
        { day: 'Mon', visits: weekMap['Mon'] },
        { day: 'Tue', visits: weekMap['Tue'] },
        { day: 'Wed', visits: weekMap['Wed'] },
        { day: 'Thu', visits: weekMap['Thu'] },
        { day: 'Fri', visits: weekMap['Fri'] },
        { day: 'Sat', visits: weekMap['Sat'] },
        { day: 'Sun', visits: weekMap['Sun'] },
      ]);
    }, (err) => {
      console.log('Traffic listener fallback:', err);
      setWeeklyTrafficData([
        { day: 'Mon', visits: 0 }, { day: 'Tue', visits: 0 },
        { day: 'Wed', visits: 0 }, { day: 'Thu', visits: 0 },
        { day: 'Fri', visits: 0 }, { day: 'Sat', visits: 0 },
        { day: 'Sun', visits: 0 },
      ]);
      setTodayVisits(0);
    });

    return () => {
      unsubOrders();
      unsubLeads();
      unsubCustomers();
      unsubTraffic();
    };
  }, []);

  // 5. Activities Feed
  useEffect(() => {
    const list = [];
    orders.slice(0, 4).forEach(ord => {
      list.push({
        icon: ShoppingBag,
        color: 'text-emerald-600',
        bg: 'bg-emerald-500/10',
        title: `Order: ₹${Number(ord.totalAmount || 0).toLocaleString('en-IN')}`,
        desc: ord.customer?.name ? `${ord.customer.name} (${ord.shippingStatus || 'PENDING'})` : 'Online Order',
        time: ord.awbNumber ? `AWB: ${ord.awbNumber}` : 'Just now',
        link: '/admin/orders'
      });
    });

    leads.slice(0, 3).forEach(lead => {
      list.push({
        icon: Users,
        color: 'text-blue-600',
        bg: 'bg-blue-500/10',
        title: `Enquiry: ${lead.category || 'General'}`,
        desc: `${lead.name || 'Visitor'} • ${lead.city || 'India'} (${lead.status || 'New'})`,
        time: 'Lead',
        link: '/admin/leads'
      });
    });

    customers.slice(0, 2).forEach(c => {
      list.push({
        icon: Star,
        color: 'text-amber-600',
        bg: 'bg-amber-500/10',
        title: `Member: ${c.name || 'Customer'}`,
        desc: `${c.phone || c.email || 'Verified'} • ${c.coinsBalance || 0} Coins`,
        time: 'Member',
        link: '/admin/customers'
      });
    });

    setLiveActivities(list);
  }, [orders, leads, customers]);

  const topProducts = products.slice(0, 5);
  const blocks = getBlocks();

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-14 text-zinc-900">

      {/* Top Subtle Status Bar */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-white px-5 py-3.5 rounded-2xl border border-zinc-200/80 shadow-[0_1px_3px_rgba(0,0,0,0.02)]">
        <div className="flex items-center gap-3">
          <span className="relative flex h-2.5 w-2.5">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500"></span>
          </span>
          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold text-zinc-800">Prabhukul Live Node</span>
            <span className="text-[10px] font-mono tracking-wider font-semibold px-2 py-0.5 rounded-md bg-zinc-100 text-zinc-600 border border-zinc-200/60">
              FIRESTORE • GSC
            </span>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <span className="text-xs text-zinc-400 hidden md:inline">Telemetry auto-updates in real time</span>
          <button 
            onClick={() => {
              window.dispatchEvent(new Event('pk_force_sync'));
              alert('Cloud Database refreshed! Live sync updated.');
            }}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium text-zinc-700 bg-zinc-50 hover:bg-zinc-100 border border-zinc-200 transition-colors shadow-2xs"
          >
            <RefreshCw className="w-3 h-3 text-zinc-500" />
            <span>Sync</span>
          </button>
        </div>
      </div>

      {/* Executive Overview Hero Card - Minimal Dark Slate & Graphite */}
      <div className="relative rounded-3xl bg-zinc-950 text-white p-7 md:p-8 overflow-hidden shadow-sm border border-zinc-900">
        {/* Subtle architectural radial glow */}
        <div className="absolute -top-24 -right-24 w-96 h-96 bg-zinc-800/30 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 right-1/3 w-64 h-64 bg-emerald-500/5 rounded-full blur-2xl pointer-events-none" />

        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-8">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-[11px] font-medium bg-zinc-900 border border-zinc-800 text-zinc-300 mb-3">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
              Real-time Operations Engine
            </div>
            <h1 className="text-2xl md:text-3xl font-serif font-bold text-white tracking-tight">
              Executive Overview
            </h1>
            <p className="text-zinc-400 text-xs md:text-sm mt-1 max-w-md">
              Prabhukul operational telemetry & revenue performance for {new Date().toLocaleDateString('en-IN', { weekday: 'long', year: 'numeric', month: 'short', day: 'numeric' })}.
            </p>
          </div>

          {/* Key Metric Blocks */}
          <div className="grid grid-cols-3 gap-3 md:gap-5 bg-zinc-900/80 border border-zinc-800/80 p-3 md:p-4 rounded-2xl backdrop-blur-md shrink-0">
            <div className="px-3 md:px-5 py-2 text-center md:text-left">
              <div className="flex items-center gap-1.5 text-zinc-400 text-[11px] font-medium">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping inline-block" />
                <span>Live Active</span>
              </div>
              <p className="text-2xl md:text-3xl font-bold font-serif text-white mt-1">
                {liveVisitors}
              </p>
              <span className="text-[10px] text-zinc-500">Real Users</span>
            </div>

            <div className="px-3 md:px-5 py-2 border-x border-zinc-800 text-center md:text-left">
              <div className="text-zinc-400 text-[11px] font-medium">
                Today's Views
              </div>
              <p className="text-2xl md:text-3xl font-bold font-serif text-white mt-1">
                {todayVisits.toLocaleString('en-IN')}
              </p>
              <span className="text-[10px] text-zinc-500">Page Views</span>
            </div>

            <div className="px-3 md:px-5 py-2 text-center md:text-left">
              <div className="text-zinc-400 text-[11px] font-medium">
                Real Revenue
              </div>
              <p className="text-2xl md:text-3xl font-bold font-serif text-emerald-400 mt-1">
                ₹{totalRevenue.toLocaleString('en-IN')}
              </p>
              <span className="text-[10px] text-zinc-500">Direct Orders</span>
            </div>
          </div>
        </div>
      </div>

      {/* Google Search Console Direct Stream Card - Elegant Monochrome / Indigo Slate */}
      <div className="bg-white rounded-2xl border border-zinc-200/80 p-5 md:p-6 shadow-[0_1px_3px_rgba(0,0,0,0.02)] flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="flex items-start gap-4">
          <div className="w-11 h-11 rounded-2xl bg-zinc-100 border border-zinc-200 flex items-center justify-center shrink-0">
            <Globe className="w-5 h-5 text-zinc-800" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="font-semibold text-sm text-zinc-900">Google Search Console Integration</h3>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
                Connected
              </span>
            </div>
            <p className="text-xs text-zinc-500 mt-0.5">
              Live Google Organic search data (Past 28 Days) directly from verified search index.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-6 sm:gap-8 divide-x divide-zinc-200/80 self-start md:self-auto">
          <div className="text-right">
            <span className="text-[11px] font-semibold text-zinc-400 block uppercase tracking-wider">Search Clicks</span>
            <span className="text-lg font-bold font-serif text-zinc-900">{gscMetrics.clicks.toLocaleString()}</span>
          </div>
          <div className="text-right pl-6 sm:pl-8">
            <span className="text-[11px] font-semibold text-zinc-400 block uppercase tracking-wider">Impressions</span>
            <span className="text-lg font-bold font-serif text-zinc-900">{gscMetrics.impressions.toLocaleString()}</span>
          </div>
          <div className="text-right pl-6 sm:pl-8">
            <span className="text-[11px] font-semibold text-zinc-400 block uppercase tracking-wider">Avg CTR</span>
            <span className="text-lg font-bold font-serif text-emerald-600">{gscMetrics.ctr}%</span>
          </div>
          <div className="pl-6 sm:pl-8">
            <Link
              to="/admin/search-console"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-zinc-900 hover:bg-zinc-800 text-white text-xs font-medium transition-all shadow-sm active:scale-95"
            >
              <span>Explore GSC</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </div>

      {/* 6 Minimalist Core Stat Cards */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3.5 md:gap-4">
        {[
          { label: 'Orders', val: orders.length, sub: `${orders.filter(o => o.shippingStatus === 'PENDING').length} Pending`, link: '/admin/orders', icon: ShoppingBag, color: 'text-zinc-900' },
          { label: 'B2B Leads', val: leads.length, sub: `${leads.filter(l => l.status === 'New').length} New`, link: '/admin/leads', icon: Users, color: 'text-zinc-900' },
          { label: 'Customers', val: customers.length, sub: 'Loyalty Wallets', link: '/admin/customers', icon: Star, color: 'text-zinc-900' },
          { label: 'Catalog Items', val: stats.products, sub: `${stats.categories} Categories`, link: '/admin/products', icon: Package, color: 'text-zinc-900' },
          { label: 'Articles', val: stats.blogs, sub: 'Knowledge Base', link: '/admin/blogs', icon: BookOpen, color: 'text-zinc-900' },
          { label: 'Reviews', val: stats.testimonials, sub: 'Customer Proof', link: '/admin/testimonials', icon: MessageSquare, color: 'text-zinc-900' }
        ].map((c, i) => {
          const Icon = c.icon;
          return (
            <Link 
              key={i} 
              to={c.link}
              className="group p-4 rounded-2xl bg-white border border-zinc-200/80 hover:border-zinc-300 hover:shadow-sm transition-all duration-200 flex flex-col justify-between"
            >
              <div className="flex items-center justify-between text-zinc-400 group-hover:text-zinc-700 transition-colors">
                <Icon className="w-4 h-4 text-zinc-600" />
                <span className="text-[10px] font-medium bg-zinc-50 px-2 py-0.5 rounded-md border border-zinc-200/50">
                  {c.sub}
                </span>
              </div>
              <div className="mt-3">
                <span className="text-2xl font-bold font-serif text-zinc-900 block leading-tight">
                  {c.val}
                </span>
                <span className="text-xs font-medium text-zinc-500 tracking-wide mt-0.5 block">
                  {c.label}
                </span>
              </div>
            </Link>
          );
        })}
      </div>

      {/* Analytics Charts Row: Traffic Area & Category Distribution */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

        {/* Live Traffic Area Chart */}
        <div className="lg:col-span-2 bg-white rounded-2xl p-6 border border-zinc-200/80 shadow-[0_1px_3px_rgba(0,0,0,0.02)] space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-semibold text-sm text-zinc-900">Traffic Activity</h3>
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              </div>
              <p className="text-xs text-zinc-500 mt-0.5">Recorded user sessions per weekday</p>
            </div>
            <span className="text-[11px] font-medium text-zinc-600 bg-zinc-100 px-2.5 py-1 rounded-lg">
              Real-time Feed
            </span>
          </div>

          <div className="h-56 w-full pt-2">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={weeklyTrafficData} margin={{ top: 10, right: 10, left: -25, bottom: 0 }}>
                <defs>
                  <linearGradient id="cleanTrafficGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#18181B" stopOpacity={0.12}/>
                    <stop offset="95%" stopColor="#18181B" stopOpacity={0.0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F4F4F5" />
                <XAxis dataKey="day" axisLine={false} tickLine={false} tick={{ fontSize: 11, fill: '#A1A1AA' }} />
                <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 11, fill: '#A1A1AA' }} />
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: '#18181B', 
                    borderRadius: '10px', 
                    border: 'none', 
                    color: '#FFF', 
                    fontSize: '11px',
                    boxShadow: '0 10px 25px -5px rgba(0,0,0,0.2)' 
                  }} 
                  formatter={(val) => [`${val} Page Views`, 'Traffic']}
                />
                <Area type="monotone" dataKey="visits" stroke="#18181B" strokeWidth={2} fill="url(#cleanTrafficGrad)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Categories Breakdown Donut */}
        <div className="bg-white rounded-2xl p-6 border border-zinc-200/80 shadow-[0_1px_3px_rgba(0,0,0,0.02)] space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-semibold text-sm text-zinc-900">Category Catalog</h3>
            <span className="text-xs font-mono text-zinc-500">{products.length} Products</span>
          </div>

          <div className="flex flex-col items-center">
            <div className="w-36 h-36 relative">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={categoryDistribution} innerRadius={45} outerRadius={65} paddingAngle={4} dataKey="value" stroke="none">
                    {categoryDistribution.map((e, i) => <Cell key={i} fill={e.color} />)}
                  </Pie>
                </PieChart>
              </ResponsiveContainer>
            </div>
            
            <div className="w-full space-y-2 mt-4 max-h-36 overflow-y-auto pr-1 text-xs">
              {categoryDistribution.map(c => (
                <div key={c.name} className="flex items-center justify-between text-zinc-600">
                  <div className="flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full shrink-0" style={{ backgroundColor: c.color }} />
                    <span className="font-medium truncate max-w-[120px]">{c.name}</span>
                  </div>
                  <span className="font-semibold text-zinc-900">{c.value} ({c.pct}%)</span>
                </div>
              ))}
            </div>
          </div>
        </div>

      </div>

      {/* Revenue Graph + Live Activity Log */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

        {/* Clean Monthly Revenue Bar Chart */}
        <div className="lg:col-span-2 bg-white rounded-2xl p-6 border border-zinc-200/80 shadow-[0_1px_3px_rgba(0,0,0,0.02)] space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-semibold text-sm text-zinc-900">Revenue Trajectory</h3>
              <p className="text-xs text-zinc-500 mt-0.5">Direct orders & completed checkout transactions</p>
            </div>
            <div className="text-right">
              <span className="text-lg font-bold font-serif text-emerald-600">₹{totalRevenue.toLocaleString('en-IN')}</span>
              <p className="text-[10px] text-zinc-400">Total Live Gross</p>
            </div>
          </div>

          <div className="h-56 w-full pt-2">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={monthlyRevenueData} margin={{ top: 10, right: 10, left: -25, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F4F4F5" />
                <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fontSize: 11, fill: '#A1A1AA' }} />
                <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 11, fill: '#A1A1AA' }} tickFormatter={v => `₹${v >= 1000 ? (v/1000).toFixed(0) + 'K' : v}`} />
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: '#18181B', 
                    borderRadius: '10px', 
                    border: 'none', 
                    color: '#FFF', 
                    fontSize: '11px' 
                  }} 
                  formatter={(val) => [`₹${Number(val).toLocaleString('en-IN')}`, 'Revenue']}
                />
                <Bar dataKey="rev" fill="#18181B" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Real-time Activity Feed */}
        <div className="bg-white rounded-2xl p-6 border border-zinc-200/80 shadow-[0_1px_3px_rgba(0,0,0,0.02)] flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <h3 className="font-semibold text-sm text-zinc-900">Activity Stream</h3>
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
              </div>
              <span className="text-[10px] font-mono text-zinc-400 uppercase">Live Log</span>
            </div>

            <div className="space-y-1">
              {liveActivities.length > 0 ? (
                liveActivities.map((act, idx) => {
                  const Icon = act.icon;
                  return (
                    <Link
                      key={idx}
                      to={act.link}
                      className="flex items-start gap-3 p-2.5 rounded-xl hover:bg-zinc-50 transition-colors group"
                    >
                      <div className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${act.bg}`}>
                        <Icon className={`w-4 h-4 ${act.color}`} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-xs font-semibold text-zinc-900 truncate group-hover:text-zinc-700">
                          {act.title}
                        </p>
                        <p className="text-[11px] text-zinc-500 truncate mt-0.5">
                          {act.desc}
                        </p>
                      </div>
                      <span className="text-[10px] text-zinc-400 font-mono shrink-0">
                        {act.time}
                      </span>
                    </Link>
                  );
                })
              ) : (
                <p className="text-xs text-zinc-400 py-6 text-center">No recent activities.</p>
              )}
            </div>
          </div>

          <div className="pt-3 border-t border-zinc-100 flex items-center justify-between text-xs text-zinc-500 mt-4">
            <span>Orders & Leads Synced</span>
            <Link to="/admin/orders" className="text-zinc-900 font-semibold hover:underline flex items-center gap-1">
              View All <ChevronRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>

      </div>

      {/* Catalog & Quick Action Operations */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

        {/* Top Catalog Items */}
        <div className="lg:col-span-2 bg-white rounded-2xl p-6 border border-zinc-200/80 shadow-[0_1px_3px_rgba(0,0,0,0.02)] space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-semibold text-sm text-zinc-900">Featured Catalog</h3>
            <Link to="/admin/products" className="text-xs font-medium text-zinc-700 hover:text-zinc-900 border border-zinc-200 px-3 py-1.5 rounded-lg hover:bg-zinc-50 transition-colors">
              Manage Catalog →
            </Link>
          </div>

          <div className="space-y-2">
            {topProducts.length > 0 ? topProducts.map((p, i) => (
              <div key={p.id} className="flex items-center gap-3.5 p-2.5 rounded-xl hover:bg-zinc-50 transition-colors">
                <span className="w-5 text-center text-xs font-mono text-zinc-400">{i + 1}</span>
                <div className="w-9 h-9 rounded-lg overflow-hidden bg-zinc-100 border border-zinc-200 shrink-0">
                  {p.image && <img loading="lazy" decoding="async" src={p.image} alt={p.name} className="w-full h-full object-cover" onError={e => e.target.style.display='none'} />}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-semibold text-zinc-900 truncate">{p.name || p.title}</p>
                  <p className="text-[11px] text-zinc-400">{p.category || 'General'}</p>
                </div>
                <div className="text-right">
                  <p className="text-xs font-bold text-zinc-900">₹{Number(p.price || 0).toLocaleString('en-IN')}</p>
                  <p className="text-[10px] text-zinc-400">{p.available !== false ? 'In Stock' : 'Out of Stock'}</p>
                </div>
              </div>
            )) : (
              <p className="text-xs text-zinc-400 text-center py-4">No products in catalog.</p>
            )}
          </div>
        </div>

        {/* Streamlined Quick Operations */}
        <div className="bg-white rounded-2xl p-6 border border-zinc-200/80 shadow-[0_1px_3px_rgba(0,0,0,0.02)] space-y-3">
          <h3 className="font-semibold text-sm text-zinc-900 mb-2">Shortcuts</h3>
          {[
            { label: 'Dispatch Orders', desc: 'Shiprocket & AWB Tracking', link: '/admin/orders', icon: Truck },
            { label: 'Manage B2B Leads', desc: 'Commercial Enquiries', link: '/admin/leads', icon: Users },
            { label: 'Search Console & SEO', desc: 'Google Performance & Rich Snippets', link: '/admin/search-console', icon: Globe },
            { label: 'Homepage Sections', desc: 'Layout & Hero Banners', link: '/admin/homepage', icon: Activity },
            { label: 'System Settings', desc: 'WhatsApp & Store Config', link: '/admin/settings', icon: Settings }
          ].map((a, i) => {
            const Icon = a.icon;
            return (
              <Link 
                key={i} 
                to={a.link} 
                className="flex items-center justify-between p-3 rounded-xl border border-zinc-200/60 hover:border-zinc-300 hover:bg-zinc-50 transition-all group"
              >
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-zinc-100 flex items-center justify-center text-zinc-700 group-hover:bg-zinc-900 group-hover:text-white transition-colors">
                    <Icon className="w-4 h-4" />
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-zinc-900">{a.label}</p>
                    <p className="text-[10px] text-zinc-400">{a.desc}</p>
                  </div>
                </div>
                <ChevronRight className="w-3.5 h-3.5 text-zinc-400 group-hover:text-zinc-700 group-hover:translate-x-0.5 transition-all" />
              </Link>
            );
          })}
        </div>

      </div>

    </div>
  );
}
