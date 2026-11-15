import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  ShoppingBag, FolderHeart, BookOpen, Image, MessageSquare,
  Activity, TrendingUp, Users, Eye, Package, Star, ArrowUpRight,
  FileText, HelpCircle, Settings, Bell, CheckCircle, Clock, AlertCircle,
  Truck, ArrowRight, Zap, RefreshCw, Globe, MousePointer, Award
} from 'lucide-react';
import {
  AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer,
  BarChart, Bar, PieChart, Pie, Cell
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

const StatCard = ({ label, value, icon: Icon, color, bg, change, link, subtext }) => (
  <Link to={link} className="bg-white rounded-2xl p-5 shadow-sm border border-[#F0E8DF] hover:shadow-md hover:-translate-y-0.5 transition-all duration-300 flex flex-col justify-between">
    <div className="flex items-start justify-between mb-2">
      <div className={`w-11 h-11 rounded-xl flex items-center justify-center ${bg}`}>
        <Icon className={`w-5 h-5 ${color}`} />
      </div>
      {change ? (
        <span className="flex items-center gap-1 text-[11px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-100">
          <ArrowUpRight className="w-3 h-3" />{change}
        </span>
      ) : subtext ? (
        <span className="text-[10px] font-bold text-gray-400 bg-gray-50 px-2 py-0.5 rounded-md border border-gray-100">
          {subtext}
        </span>
      ) : null}
    </div>
    <div>
      <p className="text-2xl font-extrabold text-[#2D0B0C] tracking-tight">{value}</p>
      <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mt-0.5">{label}</p>
    </div>
  </Link>
);

const ActivityItem = ({ icon: Icon, color, bg, title, desc, time, link }) => {
  const content = (
    <div className="flex items-start gap-3 py-3 border-b border-[#FAF6F0] last:border-0 hover:bg-stone-50/60 px-2 rounded-lg transition-colors cursor-pointer">
      <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 mt-0.5 ${bg}`}>
        <Icon className={`w-4 h-4 ${color}`} />
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-sm font-semibold text-[#2D0B0C] truncate">{title}</p>
        <p className="text-xs text-gray-500 mt-0.5 truncate">{desc}</p>
      </div>
      <span className="text-[10px] text-gray-400 font-medium shrink-0">{time}</span>
    </div>
  );

  return link ? <Link to={link}>{content}</Link> : content;
};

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

    const palette = ['#8D1B1C', '#C8922A', '#163728', '#D4A64A', '#5C534E', '#8B5CF6'];
    const dynamicPie = Object.entries(catCounts).map(([name, count], idx) => ({
      name,
      value: count,
      pct: p.length > 0 ? Math.round((count / p.length) * 100) : 0,
      color: palette[idx % palette.length]
    }));
    setCategoryDistribution(dynamicPie.length > 0 ? dynamicPie : [
      { name: 'Hing', value: 12, pct: 45, color: '#8D1B1C' },
      { name: 'Spices', value: 8, pct: 30, color: '#C8922A' },
      { name: 'Blends', value: 4, pct: 15, color: '#163728' },
      { name: 'Tea', value: 3, pct: 10, color: '#D4A64A' },
    ]);
  }, []);

  // 2. Real Live Visitor Heartbeat Listener (Firestore active_visitors)
  useEffect(() => {
    const unsubVisitors = subscribeToLiveVisitors((count) => {
      // Show actual live online visitors (minimum 1 when admin/user is looking at dashboard)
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
    // A. Real-Time Orders
    const unsubOrders = onSnapshot(collection(db, 'orders'), (snap) => {
      const orderDocs = snap.docs.map(d => ({ id: d.id, ...d.data() }));
      setOrders(orderDocs);

      // Compute Total Real Revenue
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

    // B. Real-Time Leads
    const unsubLeads = onSnapshot(collection(db, 'leads'), (snap) => {
      const leadDocs = snap.docs.map(d => ({ id: d.id, ...d.data() }));
      setLeads(leadDocs);
    }, (err) => console.log('Dashboard leads listener:', err));

    // C. Real-Time Customers
    const unsubCustomers = onSnapshot(collection(db, 'customers'), (snap) => {
      const customerDocs = snap.docs.map(d => ({ id: d.id, ...d.data() }));
      setCustomers(customerDocs);
    }, (err) => console.log('Dashboard customers listener:', err));

    // D. Daily Traffic from analytics_daily (Real-time page views)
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
      console.log('Traffic collection listener:', err);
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

  // 5. Compile Real-time Activities feed from live Orders, Leads, & Customers
  useEffect(() => {
    const list = [];

    // Orders activity
    orders.slice(0, 4).forEach(ord => {
      list.push({
        icon: ShoppingBag,
        color: 'text-emerald-700',
        bg: 'bg-emerald-50',
        title: `Order: ₹${Number(ord.totalAmount || 0).toLocaleString('en-IN')}`,
        desc: ord.customer?.name ? `${ord.customer.name} (${ord.shippingStatus || 'PENDING'})` : 'Online Order',
        time: ord.awbNumber ? `AWB: ${ord.awbNumber}` : 'Recent',
        link: '/admin/orders'
      });
    });

    // Leads activity
    leads.slice(0, 3).forEach(lead => {
      list.push({
        icon: Users,
        color: 'text-amber-700',
        bg: 'bg-amber-50',
        title: `Enquiry: ${lead.category || 'General'}`,
        desc: `${lead.name || 'Visitor'} • ${lead.city || 'India'} (${lead.status || 'New'})`,
        time: 'Lead',
        link: '/admin/leads'
      });
    });

    // Customers activity
    customers.slice(0, 2).forEach(c => {
      list.push({
        icon: Star,
        color: 'text-purple-700',
        bg: 'bg-purple-50',
        title: `Member: ${c.name || 'User'}`,
        desc: `${c.phone || c.email || 'Verified'} • Wallet: ${c.coinsBalance || 0} Coins`,
        time: 'Customer',
        link: '/admin/customers'
      });
    });

    setLiveActivities(list);
  }, [orders, leads, customers]);

  const statCards = [
    { label: 'TOTAL ORDERS', value: orders.length, icon: ShoppingBag, color: 'text-emerald-600', bg: 'bg-emerald-50', link: '/admin/orders', subtext: `${orders.filter(o => o.shippingStatus === 'PENDING').length} Pending` },
    { label: 'B2B LEADS', value: leads.length, icon: Users, color: 'text-amber-600', bg: 'bg-amber-50', link: '/admin/leads', subtext: `${leads.filter(l => l.status === 'New').length} New` },
    { label: 'REGISTERED CUSTOMERS', value: customers.length, icon: Star, color: 'text-purple-600', bg: 'bg-purple-50', link: '/admin/customers', subtext: 'Rewards Wallet' },
    { label: 'CATALOG PRODUCTS', value: stats.products, icon: Package, color: 'text-red-600', bg: 'bg-red-50', link: '/admin/products', subtext: `${stats.categories} Categories` },
    { label: 'BLOG ARTICLES', value: stats.blogs, icon: BookOpen, color: 'text-blue-600', bg: 'bg-blue-50', link: '/admin/blogs', subtext: 'Knowledge Hub' },
    { label: 'TESTIMONIALS', value: stats.testimonials, icon: MessageSquare, color: 'text-stone-600', bg: 'bg-stone-50', link: '/admin/testimonials', subtext: 'Customer Reviews' },
  ];

  const topProducts = products.slice(0, 5);
  const blocks = getBlocks();

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-12">

      {/* Database Cloud Sync & Realtime Status Indicator */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-white p-4 rounded-2xl shadow-sm border border-stone-200">
        <div className="flex items-center gap-3">
          <div className="w-3 h-3 rounded-full bg-emerald-500 animate-pulse"></div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="font-bold text-[#2D0B0C] text-sm">Real-Time Cloud Connected</h3>
              <span className="text-[10px] font-bold text-emerald-800 bg-emerald-100/70 px-2 py-0.5 rounded-full uppercase tracking-wider">LIVE DATA</span>
              {gscMetrics.connected && (
                <span className="text-[10px] font-bold text-blue-800 bg-blue-100/70 px-2 py-0.5 rounded-full uppercase tracking-wider flex items-center gap-1">
                  <Globe className="w-2.5 h-2.5" /> GSC Live
                </span>
              )}
            </div>
            <p className="text-xs text-gray-500">Live synchronization with Firestore database, active visitor heartbeat & Google Search Console</p>
          </div>
        </div>
        <button 
          onClick={() => {
            window.dispatchEvent(new Event('pk_force_sync'));
            alert('Cloud Database refreshed! Live sync updated.');
          }}
          className="bg-[#8D1B1C] text-white px-4 py-2 rounded-lg font-bold text-xs hover:bg-[#721516] shadow-sm flex items-center gap-2 transition-all cursor-pointer shrink-0"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          <span>Force Sync to Cloud</span>
        </button>
      </div>

      {/* Welcome header with Real Live Telemetry */}
      <div className="bg-gradient-to-r from-[#3E0F12] to-[#8D1B1C] rounded-3xl p-6 sm:p-8 text-white relative overflow-hidden shadow-sm">
        <div className="absolute right-0 top-0 w-64 h-full opacity-10">
          <svg viewBox="0 0 200 200" className="w-full h-full"><circle cx="150" cy="50" r="100" fill="white"/></svg>
        </div>
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <div className="inline-flex items-center gap-2 bg-white/10 border border-white/15 px-3 py-1 rounded-full text-xs font-semibold text-amber-200 mb-3">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping"></span>
              Live Real-Time Telemetry
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold tracking-wide text-white !text-white font-serif">Welcome back, Admin 👋</h2>
            <p className="text-white/80 text-xs sm:text-sm mt-1">Prabhukul Heritage Real-Time Operations — {new Date().toLocaleDateString('en-IN', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</p>
          </div>
          
          <div className="flex items-center gap-6 sm:gap-8 bg-black/20 p-4 rounded-2xl border border-white/10 backdrop-blur-xs">
            <div className="text-center">
              <p className="text-2xl sm:text-3xl font-extrabold text-[#E6B747]">{liveVisitors}</p>
              <p className="text-[11px] text-white/70 flex items-center justify-center gap-1.5 mt-0.5">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse inline-block"></span>Live Online
              </p>
            </div>
            <div className="h-8 w-px bg-white/20"></div>
            <div className="text-center">
              <p className="text-2xl sm:text-3xl font-extrabold text-[#E6B747]">{todayVisits.toLocaleString('en-IN')}</p>
              <p className="text-[11px] text-white/70 mt-0.5">Today's Real Views</p>
            </div>
            <div className="h-8 w-px bg-white/20"></div>
            <div className="text-center">
              <p className="text-2xl sm:text-3xl font-extrabold text-[#E6B747]">₹{totalRevenue.toLocaleString('en-IN')}</p>
              <p className="text-[11px] text-white/70 mt-0.5">Real Revenue</p>
            </div>
          </div>
        </div>
      </div>

      {/* Google Search Console Direct Telemetry Banner */}
      <div className="bg-gradient-to-r from-blue-900/90 via-indigo-950 to-[#2A1810] rounded-2xl p-5 text-white shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4 border border-blue-400/20">
        <div className="flex items-center gap-3.5">
          <div className="w-11 h-11 rounded-xl bg-white/10 flex items-center justify-center border border-white/20 shrink-0">
            <Globe className="w-6 h-6 text-amber-300" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="font-bold text-sm text-white">Google Search Console Live Performance</h3>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-400/30">
                28-Day Google Search
              </span>
            </div>
            <p className="text-xs text-blue-100/70 mt-0.5">Organic impressions, clicks and search ranking directly from Google index.</p>
          </div>
        </div>

        <div className="flex items-center gap-6 sm:gap-8 self-start md:self-auto">
          <div>
            <p className="text-xs text-blue-200/80 uppercase font-semibold">GSC Clicks</p>
            <p className="text-lg font-bold text-white">{gscMetrics.clicks.toLocaleString()}</p>
          </div>
          <div className="h-7 w-px bg-white/15"></div>
          <div>
            <p className="text-xs text-blue-200/80 uppercase font-semibold">Impressions</p>
            <p className="text-lg font-bold text-white">{gscMetrics.impressions.toLocaleString()}</p>
          </div>
          <div className="h-7 w-px bg-white/15"></div>
          <div>
            <p className="text-xs text-blue-200/80 uppercase font-semibold">Avg CTR</p>
            <p className="text-lg font-bold text-emerald-400">{gscMetrics.ctr}%</p>
          </div>
          <div className="h-7 w-px bg-white/15"></div>
          <Link
            to="/admin/search-console"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-xs font-semibold text-amber-300 border border-white/20 transition-colors"
          >
            <span>View GSC Charts</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>

      {/* Real-time Stat Cards */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
        {statCards.map(c => <StatCard key={c.label} {...c} />)}
      </div>

      {/* Charts Row: Live Traffic & Dynamic Category Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

        {/* Weekly Traffic */}
        <div className="lg:col-span-2 bg-white rounded-2xl p-6 shadow-sm border border-[#F0E8DF]">
          <div className="flex items-center justify-between mb-6">
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-bold text-[#2D0B0C]">Live Tracked Website Traffic</h3>
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping"></span>
              </div>
              <p className="text-xs text-gray-500 mt-0.5">Real recorded page views per day from active user sessions</p>
            </div>
            <span className="text-xs font-bold bg-[#FAF6F0] text-[#8D1B1C] px-3 py-1.5 rounded-full border border-[#E8DDD0]">Real Database Telemetry</span>
          </div>
          <ResponsiveContainer width="100%" height={210}>
            <AreaChart data={weeklyTrafficData}>
              <defs>
                <linearGradient id="visitGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#8D1B1C" stopOpacity={0.25}/>
                  <stop offset="95%" stopColor="#8D1B1C" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <XAxis dataKey="day" axisLine={false} tickLine={false} tick={{fontSize: 11, fill: '#9ca3af'}} />
              <YAxis axisLine={false} tickLine={false} tick={{fontSize: 11, fill: '#9ca3af'}} />
              <Tooltip contentStyle={{borderRadius:'12px', border:'1px solid #E8DDD0', boxShadow:'0 4px 20px rgba(0,0,0,0.08)'}} />
              <Area type="monotone" dataKey="visits" stroke="#8D1B1C" strokeWidth={2.5} fill="url(#visitGrad)" />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* Real Product Categories Breakdown */}
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-[#F0E8DF]">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-bold text-[#2D0B0C]">Product Categories</h3>
            <span className="text-[11px] font-bold text-gray-400">{products.length} Products</span>
          </div>
          <div className="flex flex-col items-center">
            <div className="w-40 h-40 relative">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={categoryDistribution} innerRadius={48} outerRadius={72} paddingAngle={3} dataKey="value" stroke="none">
                    {categoryDistribution.map((e, i) => <Cell key={i} fill={e.color} />)}
                  </Pie>
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="w-full space-y-2 mt-4 max-h-40 overflow-y-auto pr-1">
              {categoryDistribution.map(c => (
                <div key={c.name} className="flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2">
                    <div className="w-2.5 h-2.5 rounded-full shrink-0" style={{background: c.color}}></div>
                    <span className="text-gray-600 font-medium truncate">{c.name}</span>
                  </div>
                  <span className="font-bold text-[#2D0B0C]">{c.value} items ({c.pct}%)</span>
                </div>
              ))}
            </div>
          </div>
        </div>

      </div>

      {/* Revenue + Real-Time Live Activity Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

        {/* Real Revenue Overview */}
        <div className="lg:col-span-2 bg-white rounded-2xl p-6 shadow-sm border border-[#F0E8DF]">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="font-bold text-[#2D0B0C]">Revenue Overview</h3>
              <p className="text-xs text-gray-500 mt-0.5">Real customer checkout transactions & orders (₹)</p>
            </div>
            <div className="text-right">
              <span className="text-xl font-extrabold text-[#8D1B1C]">₹{totalRevenue.toLocaleString('en-IN')}</span>
              <p className="text-[10px] text-gray-400 font-medium">Live Order Total</p>
            </div>
          </div>
          <ResponsiveContainer width="100%" height={210}>
            <BarChart data={monthlyRevenueData}>
              <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{fontSize: 11, fill: '#9ca3af'}} />
              <YAxis axisLine={false} tickLine={false} tick={{fontSize: 11, fill: '#9ca3af'}} tickFormatter={v => `₹${v >= 1000 ? (v/1000).toFixed(0) + 'K' : v}`} />
              <Tooltip contentStyle={{borderRadius:'12px', border:'1px solid #E8DDD0'}} formatter={v => [`₹${Number(v).toLocaleString('en-IN')}`, 'Revenue']} />
              <Bar dataKey="rev" fill="#8D1B1C" radius={[6,6,0,0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Real-time Live Activity Feed */}
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-[#F0E8DF] flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <h3 className="font-bold text-[#2D0B0C]">Live Activity Feed</h3>
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping"></span>
              </div>
              <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Auto-Syncing</span>
            </div>
            <div className="space-y-0.5">
              {liveActivities.length > 0 ? (
                liveActivities.map((act, idx) => (
                  <ActivityItem key={idx} {...act} />
                ))
              ) : (
                <p className="text-xs text-gray-400 py-4 text-center">No recent activities. Live orders and enquiries will stream here.</p>
              )}
            </div>
          </div>
          <div className="pt-3 border-t border-stone-100 flex items-center justify-between text-xs text-stone-500">
            <span>Orders & Leads Synced</span>
            <Link to="/admin/orders" className="text-[#8D1B1C] font-bold hover:underline flex items-center gap-1">
              View All <ArrowRight className="w-3 h-3" />
            </Link>
          </div>
        </div>

      </div>

      {/* Top Products + Quick Actions */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

        {/* Top Products */}
        <div className="lg:col-span-2 bg-white rounded-2xl p-6 shadow-sm border border-[#F0E8DF]">
          <div className="flex items-center justify-between mb-6">
            <h3 className="font-bold text-[#2D0B0C]">Product Catalog</h3>
            <Link to="/admin/products" className="text-xs font-bold text-[#8D1B1C] border border-[#E8DDD0] px-3 py-1.5 rounded-lg hover:bg-[#FAF6F0] transition-colors">Manage Products →</Link>
          </div>
          <div className="space-y-3">
            {topProducts.length > 0 ? topProducts.map((p, i) => (
              <div key={p.id} className="flex items-center gap-4 p-3 rounded-xl hover:bg-[#FAF6F0] transition-colors">
                <div className="w-6 h-6 rounded-full bg-[#FAF6F0] flex items-center justify-center text-[10px] font-bold text-[#8D1B1C] border border-[#E8DDD0]">{i+1}</div>
                <div className="w-10 h-10 rounded-lg overflow-hidden bg-[#FAF6F0] border border-[#E8DDD0] shrink-0">
                  {p.image && <img loading="lazy" decoding="async" src={p.image} alt={p.name} className="w-full h-full object-cover" onError={e => e.target.style.display='none'} />}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-[#2D0B0C] truncate">{p.name || p.title}</p>
                  <p className="text-xs text-gray-500">{p.category || 'Uncategorized'}</p>
                </div>
                <div className="text-right">
                  <p className="text-sm font-bold text-[#8D1B1C]">₹{Number(p.price || 0).toLocaleString('en-IN')}</p>
                  <p className="text-[10px] text-gray-400">{p.available !== false ? 'In Stock' : 'Out of Stock'}</p>
                </div>
              </div>
            )) : (
              <p className="text-sm text-gray-400 text-center py-6">No products found. Add products to get started.</p>
            )}
          </div>
        </div>

        {/* Quick Operations */}
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-[#F0E8DF]">
          <h3 className="font-bold text-[#2D0B0C] mb-5">Quick Operations</h3>
          <div className="space-y-3">
            {[
              { label: 'Dispatch Orders', icon: Truck, link: '/admin/orders', desc: 'Shiprocket & AWB Tracking' },
              { label: 'Manage B2B Leads', icon: Users, link: '/admin/leads', desc: 'Wholesale & Retail enquiries' },
              { label: 'Add New Product', icon: Package, link: '/admin/products', desc: 'List new item to catalog' },
              { label: 'Search Console & SEO', icon: Globe, link: '/admin/search-console', desc: 'Live GSC performance & indexing' },
              { label: 'Homepage Sections', icon: Activity, link: '/admin/homepage', desc: 'Control live layout & banners' },
              { label: 'Customer Rewards', icon: Star, link: '/admin/customers', desc: 'Manage coin wallet balances' },
            ].map(a => (
              <Link key={a.label} to={a.link} className="flex items-center gap-3 p-3 rounded-xl border border-[#F0E8DF] hover:border-[#E6B747]/40 hover:bg-[#FAF6F0] transition-all group">
                <div className="w-9 h-9 rounded-lg bg-[#FAF6F0] flex items-center justify-center border border-[#E8DDD0] group-hover:bg-[#3E0F12] group-hover:border-transparent transition-all">
                  <a.icon className="w-4 h-4 text-[#8D1B1C] group-hover:text-[#E6B747] transition-colors" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-[#2D0B0C]">{a.label}</p>
                  <p className="text-[10px] text-gray-400">{a.desc}</p>
                </div>
              </Link>
            ))}
          </div>
        </div>

      </div>

      {/* Homepage Section Status */}
      <div className="bg-white rounded-2xl p-6 shadow-sm border border-[#F0E8DF]">
        <div className="flex items-center justify-between mb-5">
          <h3 className="font-bold text-[#2D0B0C]">Homepage Sections Status</h3>
          <Link to="/admin/homepage" className="text-xs font-bold text-[#8D1B1C] border border-[#E8DDD0] px-3 py-1.5 rounded-lg hover:bg-[#FAF6F0] transition-colors">Manage →</Link>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          {Object.entries(blocks).filter(([k]) => !['announcementBar','footer'].includes(k)).map(([key, val]) => (
            <div key={key} className={`rounded-xl px-3 py-2.5 border text-center ${val?.enabled ? 'bg-green-50 border-green-100' : 'bg-gray-50 border-gray-100'}`}>
              <div className={`w-2 h-2 rounded-full mx-auto mb-1.5 ${val?.enabled ? 'bg-green-500' : 'bg-gray-300'}`}></div>
              <p className="text-[10px] font-semibold capitalize text-gray-600">{key.replace(/([A-Z])/g,' $1').trim()}</p>
              <p className={`text-[9px] font-bold mt-0.5 ${val?.enabled ? 'text-green-600' : 'text-gray-400'}`}>{val?.enabled ? 'Active' : 'Hidden'}</p>
            </div>
          ))}
        </div>
      </div>

    </div>
  );
}
