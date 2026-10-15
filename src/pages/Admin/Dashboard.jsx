import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  ShoppingBag, FolderHeart, BookOpen, Image, MessageSquare,
  Activity, TrendingUp, Users, Eye, Package, Star, ArrowUpRight,
  FileText, HelpCircle, Settings, Bell, CheckCircle, Clock, AlertCircle
} from 'lucide-react';
import {
  AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer,
  BarChart, Bar, PieChart, Pie, Cell
} from 'recharts';
import {
  getProducts, getCategories, getBlogs, getMedia,
  getTestimonials, getBlocks, getFAQs
} from '../../services/db';

const visitData = [
  { day: 'Mon', visits: 240 }, { day: 'Tue', visits: 320 },
  { day: 'Wed', visits: 280 }, { day: 'Thu', visits: 450 },
  { day: 'Fri', visits: 390 }, { day: 'Sat', visits: 520 },
  { day: 'Sun', visits: 610 },
];

const revenueData = [
  { month: 'Apr', rev: 18400 }, { month: 'May', rev: 23100 },
  { month: 'Jun', rev: 19800 }, { month: 'Jul', rev: 28500 },
  { month: 'Aug', rev: 32400 }, { month: 'Sep', rev: 27600 },
];

const categoryPieData = [
  { name: 'Hing', value: 42, color: '#8D1B1C' },
  { name: 'Spices', value: 28, color: '#E6B747' },
  { name: 'Blends', value: 18, color: '#C8922A' },
  { name: 'Tea', value: 12, color: '#FAF6F0' },
];

const StatCard = ({ label, value, icon: Icon, color, bg, change, link }) => (
  <Link to={link} className="bg-white rounded-2xl p-5 shadow-sm border border-[#F0E8DF] hover:shadow-md hover:-translate-y-0.5 transition-all duration-300 flex flex-col gap-3">
    <div className="flex items-start justify-between">
      <div className={`w-11 h-11 rounded-xl flex items-center justify-center ${bg}`}>
        <Icon className={`w-5 h-5 ${color}`} />
      </div>
      {change && (
        <span className="flex items-center gap-1 text-xs font-bold text-green-600 bg-green-50 px-2 py-1 rounded-full">
          <ArrowUpRight className="w-3 h-3" />{change}
        </span>
      )}
    </div>
    <div>
      <p className="text-2xl font-extrabold text-[#2D0B0C]">{value}</p>
      <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mt-0.5">{label}</p>
    </div>
  </Link>
);

const ActivityItem = ({ icon: Icon, color, bg, title, desc, time }) => (
  <div className="flex items-start gap-3 py-3 border-b border-[#FAF6F0] last:border-0">
    <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 mt-0.5 ${bg}`}>
      <Icon className={`w-4 h-4 ${color}`} />
    </div>
    <div className="flex-1 min-w-0">
      <p className="text-sm font-semibold text-[#2D0B0C] truncate">{title}</p>
      <p className="text-xs text-gray-500 mt-0.5">{desc}</p>
    </div>
    <span className="text-[10px] text-gray-400 font-medium shrink-0">{time}</span>
  </div>
);

export default function Dashboard() {
  const [stats, setStats] = useState({ products: 0, categories: 0, blogs: 0, media: 0, testimonials: 0, faqs: 0 });
  const [products, setProducts] = useState([]);
  const [siteVisits, setSiteVisits] = useState(4820);
  const [liveVisitors, setLiveVisitors] = useState(12);

  useEffect(() => {
    const p = getProducts();
    setProducts(p);
    setStats({
      products: p.length,
      categories: getCategories().length,
      blogs: getBlogs().length,
      media: getMedia().length,
      testimonials: getTestimonials().length,
      faqs: getFAQs().length,
    });

    // Simulate real-time visitors
    const iv = setInterval(() => {
      setLiveVisitors(v => Math.max(8, Math.min(30, v + Math.floor(Math.random() * 3) - 1)));
      setSiteVisits(v => v + Math.floor(Math.random() * 3));
    }, 3000);
    return () => clearInterval(iv);
  }, []);

  const statCards = [
    { label: 'Total Products', value: stats.products, icon: Package, color: 'text-[#8D1B1C]', bg: 'bg-red-50', change: '+2 this week', link: '/admin/products' },
    { label: 'Categories', value: stats.categories, icon: FolderHeart, color: 'text-[#E6B747]', bg: 'bg-yellow-50', change: null, link: '/admin/categories' },
    { label: 'Blog Articles', value: stats.blogs, icon: BookOpen, color: 'text-green-600', bg: 'bg-green-50', change: '+1 today', link: '/admin/blogs' },
    { label: 'Media Files', value: stats.media, icon: Image, color: 'text-purple-600', bg: 'bg-purple-50', change: null, link: '/admin/media' },
    { label: 'Testimonials', value: stats.testimonials, icon: MessageSquare, color: 'text-blue-600', bg: 'bg-blue-50', change: '+3 new', link: '/admin/testimonials' },
    { label: 'FAQs', value: stats.faqs, icon: HelpCircle, color: 'text-orange-600', bg: 'bg-orange-50', change: null, link: '/admin/faqs' },
  ];

  const topProducts = products.slice(0, 5);

  const blocks = getBlocks();
  const activeBlockCount = Object.values(blocks).filter(b => b?.enabled).length;

  return (
    <div className="space-y-6 pb-10">

      <div className="flex justify-between items-center bg-white p-4 rounded-2xl shadow-sm border border-red-100">
        <div>
          <h3 className="font-bold text-red-900">Database Sync</h3>
          <p className="text-xs text-gray-500">Force upload local data to Firebase if it's missing</p>
        </div>
        <button 
          onClick={() => {
            window.dispatchEvent(new Event('pk_force_sync'));
            alert('Force Sync triggered! Check console for details.');
          }}
          className="bg-[#8D1B1C] text-white px-4 py-2 rounded-md font-bold text-sm hover:bg-[#6a1415] shadow-sm flex items-center gap-2"
        >
          <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 2v6h-6"></path><path d="M3 12a9 9 0 0 1 15-6.7L21 8"></path><path d="M3 22v-6h6"></path><path d="M21 12a9 9 0 0 1-15 6.7L3 16"></path></svg>
          Force Sync to Cloud
        </button>
      </div>

      {/* Welcome header */}
      <div className="bg-gradient-to-r from-[#3E0F12] to-[#8D1B1C] rounded-3xl p-6 text-white relative overflow-hidden">
        <div className="absolute right-0 top-0 w-64 h-full opacity-10">
          <svg viewBox="0 0 200 200" className="w-full h-full"><circle cx="150" cy="50" r="100" fill="white"/></svg>
        </div>
        <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-2xl font-extrabold tracking-wide text-white !text-white">Welcome back, Admin 👋</h2>
            <p className="text-white/80 text-sm mt-1">Prabhukul Heritage Dashboard — {new Date().toLocaleDateString('en-IN', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</p>
          </div>
          <div className="flex items-center gap-6">
            <div className="text-center">
              <p className="text-2xl font-extrabold text-[#E6B747]">{liveVisitors}</p>
              <p className="text-xs text-white/60 flex items-center gap-1 mt-0.5"><span className="w-1.5 h-1.5 rounded-full bg-green-400 animate-pulse inline-block"></span>Live Visitors</p>
            </div>
            <div className="text-center">
              <p className="text-2xl font-extrabold text-[#E6B747]">{siteVisits.toLocaleString()}</p>
              <p className="text-xs text-white/60 mt-0.5">Today's Visits</p>
            </div>
            <div className="text-center">
              <p className="text-2xl font-extrabold text-[#E6B747]">{activeBlockCount}</p>
              <p className="text-xs text-white/60 mt-0.5">Active Sections</p>
            </div>
          </div>
        </div>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
        {statCards.map(c => <StatCard key={c.label} {...c} />)}
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

        {/* Weekly Traffic */}
        <div className="lg:col-span-2 bg-white rounded-2xl p-6 shadow-sm border border-[#F0E8DF]">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="font-bold text-[#2D0B0C]">Weekly Website Traffic</h3>
              <p className="text-xs text-gray-500 mt-0.5">Real-time simulated page visits</p>
            </div>
            <span className="text-xs font-bold bg-[#FAF6F0] text-[#8D1B1C] px-3 py-1.5 rounded-full border border-[#E8DDD0]">This Week</span>
          </div>
          <ResponsiveContainer width="100%" height={200}>
            <AreaChart data={visitData}>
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

        {/* Category Breakdown Pie */}
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-[#F0E8DF]">
          <h3 className="font-bold text-[#2D0B0C] mb-6">Product Categories</h3>
          <div className="flex flex-col items-center">
            <div className="w-40 h-40 relative">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={categoryPieData} innerRadius={48} outerRadius={72} paddingAngle={3} dataKey="value" stroke="none">
                    {categoryPieData.map((e, i) => <Cell key={i} fill={e.color} />)}
                  </Pie>
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="w-full space-y-2 mt-4">
              {categoryPieData.map(c => (
                <div key={c.name} className="flex items-center justify-between text-sm">
                  <div className="flex items-center gap-2">
                    <div className="w-2.5 h-2.5 rounded-full" style={{background: c.color}}></div>
                    <span className="text-gray-600 font-medium">{c.name}</span>
                  </div>
                  <span className="font-bold text-[#2D0B0C]">{c.value}%</span>
                </div>
              ))}
            </div>
          </div>
        </div>

      </div>

      {/* Revenue + Activity Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

        {/* Revenue */}
        <div className="lg:col-span-2 bg-white rounded-2xl p-6 shadow-sm border border-[#F0E8DF]">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="font-bold text-[#2D0B0C]">Revenue Overview</h3>
              <p className="text-xs text-gray-500 mt-0.5">Monthly estimated revenue (₹)</p>
            </div>
            <span className="text-lg font-extrabold text-[#8D1B1C]">₹1.49L</span>
          </div>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={revenueData}>
              <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{fontSize: 11, fill: '#9ca3af'}} />
              <YAxis axisLine={false} tickLine={false} tick={{fontSize: 11, fill: '#9ca3af'}} tickFormatter={v => `₹${(v/1000).toFixed(0)}K`} />
              <Tooltip contentStyle={{borderRadius:'12px', border:'1px solid #E8DDD0'}} formatter={v => [`₹${v.toLocaleString('en-IN')}`, 'Revenue']} />
              <Bar dataKey="rev" fill="#8D1B1C" radius={[6,6,0,0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Recent Activity */}
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-[#F0E8DF]">
          <h3 className="font-bold text-[#2D0B0C] mb-4">Recent Activity</h3>
          <div className="space-y-0">
            <ActivityItem icon={Package} color="text-[#8D1B1C]" bg="bg-red-50" title="New product added" desc="Hing Compound 100g" time="2m ago" />
            <ActivityItem icon={MessageSquare} color="text-blue-600" bg="bg-blue-50" title="New testimonial" desc="Customer review approved" time="15m ago" />
            <ActivityItem icon={BookOpen} color="text-green-600" bg="bg-green-50" title="Blog published" desc="Benefits of Hing article" time="1h ago" />
            <ActivityItem icon={Image} color="text-purple-600" bg="bg-purple-50" title="Media uploaded" desc="3 new product images" time="2h ago" />
            <ActivityItem icon={Settings} color="text-[#E6B747]" bg="bg-yellow-50" title="Settings updated" desc="Homepage hero text edited" time="3h ago" />
          </div>
        </div>

      </div>

      {/* Top Products + Quick Actions */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

        {/* Top Products */}
        <div className="lg:col-span-2 bg-white rounded-2xl p-6 shadow-sm border border-[#F0E8DF]">
          <div className="flex items-center justify-between mb-6">
            <h3 className="font-bold text-[#2D0B0C]">Product Catalog</h3>
            <Link to="/admin/products" className="text-xs font-bold text-[#8D1B1C] border border-[#E8DDD0] px-3 py-1.5 rounded-lg hover:bg-[#FAF6F0] transition-colors">View All →</Link>
          </div>
          <div className="space-y-3">
            {topProducts.length > 0 ? topProducts.map((p, i) => (
              <div key={p.id} className="flex items-center gap-4 p-3 rounded-xl hover:bg-[#FAF6F0] transition-colors">
                <div className="w-6 h-6 rounded-full bg-[#FAF6F0] flex items-center justify-center text-[10px] font-bold text-[#8D1B1C] border border-[#E8DDD0]">{i+1}</div>
                <div className="w-10 h-10 rounded-lg overflow-hidden bg-[#FAF6F0] border border-[#E8DDD0] shrink-0">
                  {p.image && <img loading="lazy" decoding="async" src={p.image} alt={p.name} className="w-full h-full object-cover" onError={e => e.target.style.display='none'} />}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-[#2D0B0C] truncate">{p.name}</p>
                  <p className="text-xs text-gray-500">{p.category || 'Uncategorized'}</p>
                </div>
                <div className="text-right">
                  <p className="text-sm font-bold text-[#8D1B1C]">₹{Number(p.price).toLocaleString('en-IN')}</p>
                  <p className="text-[10px] text-gray-400">{p.available !== false ? 'In Stock' : 'Out of Stock'}</p>
                </div>
              </div>
            )) : (
              <p className="text-sm text-gray-400 text-center py-6">No products found. Add products to get started.</p>
            )}
          </div>
        </div>

        {/* Quick Actions */}
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-[#F0E8DF]">
          <h3 className="font-bold text-[#2D0B0C] mb-5">Quick Actions</h3>
          <div className="space-y-3">
            {[
              { label: 'Add New Product', icon: Package, link: '/admin/products', desc: 'List a catalog item' },
              { label: 'Write Blog Post', icon: BookOpen, link: '/admin/blogs', desc: 'Create & publish article' },
              { label: 'Manage Sections', icon: Activity, link: '/admin/homepage', desc: 'Toggle homepage blocks' },
              { label: 'Upload Media', icon: Image, link: '/admin/media', desc: 'Add images & assets' },
              { label: 'View Testimonials', icon: Star, link: '/admin/testimonials', desc: 'Customer reviews' },
              { label: 'Update FAQs', icon: HelpCircle, link: '/admin/faqs', desc: 'Edit help content' },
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
