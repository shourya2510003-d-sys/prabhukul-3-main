import React, { useState, useEffect, useRef } from 'react';
import { Link, Outlet, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { 
  LayoutDashboard, Home, ShoppingBag, FolderHeart, FileImage,
  BookOpen, MessageSquare, HelpCircle, Image, Phone, Award,
  Settings, LogOut, Menu, X, Search, Bell, ExternalLink,
  ChevronRight, Package, Users, Coins, UserCheck, Flame, CheckCircle, Clock,
  Globe
} from 'lucide-react';
import { checkAuth, logout, getAdminSettings, updateAdminActivity } from '../services/db';
import { db } from '../services/firebase';
import { collection, onSnapshot, query, orderBy, limit } from 'firebase/firestore';
import logoImg from '../assets/images/logo-transparent.png';

const menuItems = [
  { name: 'Dashboard',           path: '/admin/dashboard',     icon: LayoutDashboard, badgeKey: null, category: 'CORE' },
  { name: 'Orders',              path: '/admin/orders',        icon: Package,         badgeKey: 'orders', category: 'SALES' },
  { name: 'Enquiries / Leads',   path: '/admin/leads',         icon: Users,           badgeKey: 'leads', category: 'SALES' },
  { name: 'Customers & Loyalty', path: '/admin/customers',     icon: UserCheck,       badgeKey: 'customers', category: 'SALES' },
  { name: 'Products Catalog',    path: '/admin/products',      icon: ShoppingBag,     badgeKey: null, category: 'CATALOG' },
  { name: 'Categories',          path: '/admin/categories',     icon: FolderHeart,     badgeKey: null, category: 'CATALOG' },
  { name: 'Homepage Sections',   path: '/admin/homepage',       icon: Home,            badgeKey: null, category: 'STOREFRONT' },
  { name: 'Search Console & SEO', path: '/admin/search-console', icon: Globe,           badgeKey: null, category: 'STOREFRONT' },
  { name: 'Blogs & Articles',    path: '/admin/blogs',          icon: BookOpen,        badgeKey: null, category: 'STOREFRONT' },
  { name: 'Reviews & Feedback',  path: '/admin/testimonials',   icon: MessageSquare,   badgeKey: null, category: 'STOREFRONT' },
  { name: 'FAQs',                path: '/admin/faqs',           icon: HelpCircle,      badgeKey: null, category: 'STOREFRONT' },
  { name: 'Media Library',       path: '/admin/media',          icon: Image,           badgeKey: null, category: 'SETTINGS' },
  { name: 'Settings & Contact',  path: '/admin/settings',       icon: Settings,        badgeKey: null, category: 'SETTINGS' },
];

function SidebarLink({ item, isActive, badgeCount }) {
  const Icon = item.icon;
  return (
    <Link
      to={item.path}
      className={`group relative flex items-center justify-between px-4 py-2.5 rounded-xl transition-all duration-200 ${
        isActive
          ? 'bg-gradient-to-r from-[#E6B747]/20 to-[#E6B747]/5 text-[#E6B747] border border-[#E6B747]/20 shadow-sm'
          : 'text-gray-400 hover:bg-white/5 hover:text-white'
      }`}
    >
      <div className="flex items-center gap-3">
        <Icon className={`w-4 h-4 shrink-0 transition-colors ${isActive ? 'text-[#E6B747]' : 'text-gray-500 group-hover:text-gray-200'}`} />
        <span className="text-[12px] font-semibold tracking-wide">{item.name}</span>
      </div>

      <div className="flex items-center gap-1.5">
        {badgeCount > 0 && (
          <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-rose-500 text-white animate-pulse shadow-sm shadow-rose-500/50">
            {badgeCount > 99 ? '99+' : badgeCount}
          </span>
        )}
        {isActive && <ChevronRight className="w-3 h-3 text-[#E6B747]/60" />}
      </div>
    </Link>
  );
}

export default function AdminLayout() {
  const [syncTick, setSyncTick] = useState(0);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [showNotificationsMenu, setShowNotificationsMenu] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const isAuthenticated = checkAuth();

  // Realtime notification state
  const [counts, setCounts] = useState({
    leads: 0,
    orders: 0,
    customers: 0
  });
  const [recentNotifications, setRecentNotifications] = useState([]);
  const notifDropdownRef = useRef(null);

  // Close notifications dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (notifDropdownRef.current && !notifDropdownRef.current.contains(e.target)) {
        setShowNotificationsMenu(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Track User Activity & 10-minute Inactivity Auto-Logout
  useEffect(() => {
    if (!isAuthenticated) return;

    const handleUserActivity = () => {
      updateAdminActivity();
    };

    // User interaction listeners
    window.addEventListener('mousemove', handleUserActivity);
    window.addEventListener('mousedown', handleUserActivity);
    window.addEventListener('keydown', handleUserActivity);
    window.addEventListener('scroll', handleUserActivity, true);
    window.addEventListener('touchstart', handleUserActivity);

    // Periodic check every 15 seconds to see if 10 minutes elapsed without activity
    const interval = setInterval(() => {
      if (!checkAuth()) {
        logout();
        navigate('/admin/login', { replace: true });
      }
    }, 15000);

    return () => {
      window.removeEventListener('mousemove', handleUserActivity);
      window.removeEventListener('mousedown', handleUserActivity);
      window.removeEventListener('keydown', handleUserActivity);
      window.removeEventListener('scroll', handleUserActivity, true);
      window.removeEventListener('touchstart', handleUserActivity);
      clearInterval(interval);
    };
  }, [isAuthenticated, navigate]);

  // Listen for sync events
  useEffect(() => {
    const handleSync = () => setSyncTick(t => t + 1);
    window.addEventListener('pk_data_updated', handleSync);
    return () => window.removeEventListener('pk_data_updated', handleSync);
  }, []);

  // Realtime listener for Firestore Leads, Orders & Customers
  useEffect(() => {
    if (!isAuthenticated) return;

    // 1. Leads Listener
    let unsubLeads = () => {};
    try {
      unsubLeads = onSnapshot(collection(db, 'leads'), (snap) => {
        const unreadLeads = snap.docs.filter(d => (d.data().status || 'New') === 'New').length;
        setCounts(prev => ({ ...prev, leads: unreadLeads }));
        
        // Add to recent notifications list
        const items = snap.docs.slice(0, 5).map(d => {
          const data = d.data();
          return {
            id: d.id,
            type: 'LEAD',
            title: `New Enquiry: ${data.name || 'Anonymous'}`,
            subtitle: data.categoryTitle || data.category || 'General',
            link: '/admin/leads',
            time: data.submittedAtFormatted || 'Recent',
            priority: data.leadPriority || 'HOT'
          };
        });
        setRecentNotifications(prev => {
          const others = prev.filter(p => p.type !== 'LEAD');
          return [...items, ...others].slice(0, 8);
        });
      }, err => console.log('Leads listener fallback:', err));
    } catch (e) {}

    // 2. Orders Listener
    let unsubOrders = () => {};
    try {
      unsubOrders = onSnapshot(collection(db, 'orders'), (snap) => {
        const pendingOrders = snap.docs.filter(d => (d.data().shippingStatus || 'PENDING') === 'PENDING').length;
        setCounts(prev => ({ ...prev, orders: pendingOrders }));

        const items = snap.docs.slice(0, 5).map(d => {
          const data = d.data();
          return {
            id: d.id,
            type: 'ORDER',
            title: `New Order: ₹${data.totalAmount || 0}`,
            subtitle: data.customer?.name ? `By ${data.customer.name}` : 'Customer Order',
            link: '/admin/orders',
            time: 'Recent',
            priority: 'HOT'
          };
        });
        setRecentNotifications(prev => {
          const others = prev.filter(p => p.type !== 'ORDER');
          return [...items, ...others].slice(0, 8);
        });
      }, err => console.log('Orders listener fallback:', err));
    } catch (e) {}

    // 3. Customers Listener
    let unsubCustomers = () => {};
    try {
      unsubCustomers = onSnapshot(collection(db, 'customers'), (snap) => {
        setCounts(prev => ({ ...prev, customers: snap.docs.length }));
      }, err => console.log('Customers listener fallback:', err));
    } catch (e) {}

    return () => {
      unsubLeads();
      unsubOrders();
      unsubCustomers();
    };
  }, [isAuthenticated]);

  if (!isAuthenticated) return <Navigate to="/admin/login" replace />;

  const handleLogout = () => { logout(); navigate('/admin/login'); };

  const totalNewAlerts = (counts.leads || 0) + (counts.orders || 0);
  const currentPageName = menuItems.find(m => m.path === location.pathname)?.name || 'Admin Panel';

  // Admin Notification Phone Settings
  const adminSettings = getAdminSettings() || {};
  const alertPhone = adminSettings.adminAlertPhone || '917017268682';

  const Sidebar = ({ onClose }) => (
    <div className="flex flex-col h-full bg-gradient-to-b from-[#111111] via-[#141414] to-[#0d0d0d] relative overflow-hidden">
      {/* Shine overlay */}
      <div className="absolute inset-0 bg-gradient-to-br from-white/[0.03] via-transparent to-transparent pointer-events-none" />
      {/* Gold top border */}
      <div className="absolute top-0 left-0 right-0 h-[1px] bg-gradient-to-r from-transparent via-[#E6B747]/40 to-transparent" />

      {/* Brand with Transparent Logo */}
      <div className="px-5 py-5 border-b border-white/5 shrink-0 z-10">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl overflow-hidden bg-transparent flex items-center justify-center border border-[#E6B747]/40 shadow-lg shadow-[#E6B747]/10 p-1 shrink-0">
              <img loading="lazy" decoding="async" src={logoImg} alt="Prabhukul" className="w-full h-full object-contain" />
            </div>
            <div>
              <h1 className="font-serif text-sm font-bold !text-white tracking-widest uppercase leading-none">Prabhukul</h1>
              <span className="text-[9px] tracking-[0.2em] text-[#E6B747] font-semibold uppercase mt-1 block">Admin Panel</span>
            </div>
          </div>
          {onClose && <button onClick={onClose} className="text-gray-500 hover:text-white lg:hidden"><X className="w-5 h-5" /></button>}
        </div>
      </div>

      {/* Nav with Live Badges and Grouping */}
      <nav className="flex-1 overflow-y-auto px-3 py-3 space-y-1 z-10 scrollbar-thin">
        {['CORE', 'SALES', 'CATALOG', 'STOREFRONT', 'SETTINGS'].map(cat => {
          const catItems = menuItems.filter(m => m.category === cat);
          if (catItems.length === 0) return null;

          const catLabels = {
            CORE: 'Overview',
            SALES: 'Sales & Growth',
            CATALOG: 'Product Store',
            STOREFRONT: 'Content & SEO',
            SETTINGS: 'Configuration'
          };

          return (
            <div key={cat} className="space-y-0.5 pt-2 first:pt-0">
              <div className="text-[9px] font-bold uppercase tracking-[0.18em] text-gray-500/80 px-3 py-1 flex items-center justify-between">
                <span>{catLabels[cat]}</span>
                {cat === 'SALES' && totalNewAlerts > 0 && (
                  <span className="text-[9px] text-rose-400 font-bold uppercase tracking-wider animate-pulse flex items-center gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-rose-500"></span> {totalNewAlerts}
                  </span>
                )}
              </div>
              {catItems.map(item => {
                const badgeCount = item.badgeKey ? (counts[item.badgeKey] || 0) : 0;
                return (
                  <SidebarLink
                    key={item.name}
                    item={item}
                    badgeCount={badgeCount}
                    isActive={location.pathname === item.path || (item.path === '/admin/dashboard' && location.pathname === '/admin')}
                  />
                );
              })}
            </div>
          );
        })}
      </nav>

      {/* Admin Mobile WhatsApp Alert Display in Sidebar Bottom */}
      <div className="px-4 py-2.5 mx-3 mb-2 rounded-xl bg-white/[0.03] border border-white/10 z-10">
        <div className="flex items-center justify-between">
          <span className="text-[9px] text-gray-400 uppercase tracking-widest font-bold">Alert Mobile</span>
          <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping"></span>
        </div>
        <p className="font-mono text-xs text-[#E6B747] font-bold mt-1">+{alertPhone}</p>
        <Link to="/admin/settings" className="text-[9px] text-gray-400 hover:text-white underline mt-0.5 block">
          Change alert number
        </Link>
      </div>

      {/* Bottom */}
      <div className="px-3 py-4 border-t border-white/5 shrink-0 z-10 space-y-2">
        <a
          href="/"
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center gap-3 px-4 py-2.5 rounded-xl text-gray-400 hover:bg-white/5 hover:text-white transition-all group"
        >
          <ExternalLink className="w-4 h-4 shrink-0 text-gray-600 group-hover:text-gray-300" />
          <span className="text-[12px] font-semibold">Visit Website</span>
        </a>
        <button
          onClick={handleLogout}
          className="w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-gray-400 hover:bg-red-900/20 hover:text-red-400 transition-all group"
        >
          <LogOut className="w-4 h-4 shrink-0 text-gray-600 group-hover:text-red-400" />
          <span className="text-[12px] font-semibold">Logout</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="h-screen w-screen overflow-hidden flex bg-[#FDFBF7]">

      {/* Desktop Sidebar - Collapsible with 3-slash button */}
      <aside 
        className={`hidden lg:flex flex-col shrink-0 h-screen shadow-xl shadow-black/20 z-40 select-none transition-all duration-300 ease-in-out overflow-hidden ${
          sidebarCollapsed ? 'w-0' : 'w-60'
        }`}
      >
        <Sidebar />
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div className="fixed inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setMobileOpen(false)} />
          <aside className="relative w-64 h-full shadow-2xl">
            <Sidebar onClose={() => setMobileOpen(false)} />
          </aside>
        </div>
      )}

      {/* Main content - this window scrolls smoothly while sidebar stays completely fixed */}
      <div className="flex-1 h-screen overflow-y-auto overflow-x-hidden flex flex-col min-w-0">

        {/* Top Header */}
        <header className="h-16 bg-white/95 backdrop-blur-md sticky top-0 z-30 border-b border-[#F0E8DF] flex items-center justify-between px-5 shrink-0 shadow-sm">
          <div className="flex items-center gap-4">
            {/* 3-slash hamburger button toggles drawer on mobile & collapses sidebar on desktop */}
            <button
              onClick={() => {
                if (window.innerWidth < 1024) {
                  setMobileOpen(true);
                } else {
                  setSidebarCollapsed(!sidebarCollapsed);
                }
              }}
              title={sidebarCollapsed ? "Show Sidebar" : "Hide Sidebar"}
              className="p-2 rounded-lg border border-[#E8DDD0] text-gray-700 hover:text-[#8D1B1C] hover:bg-[#FAF6F0] active:scale-95 transition-all flex items-center justify-center cursor-pointer shadow-xs"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-2 text-sm font-semibold text-gray-400">
              <Package className="w-4 h-4" />
              <span className="text-gray-300">/</span>
              <span className="text-[#2D0B0C] font-bold">{currentPageName}</span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {/* Search */}
            <div className="hidden md:flex items-center bg-[#FAF6F0] border border-[#E8DDD0] rounded-full px-4 py-2 w-56 focus-within:ring-2 focus-within:ring-[#E6B747]/30 transition-all">
              <Search className="w-3.5 h-3.5 text-gray-400 mr-2 shrink-0" />
              <input
                type="text"
                placeholder="Search CRM..."
                className="bg-transparent border-none outline-none text-xs w-full text-gray-700 placeholder-gray-400"
              />
            </div>

            {/* Notification Bell with Badge & Dropdown */}
            <div className="relative" ref={notifDropdownRef}>
              <button 
                onClick={() => setShowNotificationsMenu(!showNotificationsMenu)}
                className="relative p-2.5 text-gray-500 hover:text-[#8D1B1C] transition-colors rounded-xl hover:bg-[#FAF6F0] border border-transparent hover:border-[#E8DDD0]"
                title="Notifications"
              >
                <Bell className="w-5 h-5" />
                {totalNewAlerts > 0 && (
                  <span className="absolute -top-1 -right-1 min-w-[20px] h-5 px-1 bg-rose-600 text-white rounded-full text-[10px] font-bold flex items-center justify-center border-2 border-white shadow-sm animate-bounce">
                    {totalNewAlerts}
                  </span>
                )}
              </button>

              {/* Notification Popover Menu */}
              {showNotificationsMenu && (
                <div className="absolute right-0 mt-2 w-80 sm:w-96 bg-white rounded-2xl shadow-2xl border border-[#E8DDD0] z-50 overflow-hidden text-left animate-in fade-in duration-150">
                  <div className="p-4 bg-gradient-to-r from-[#8D1B1C] to-[#5c1112] text-white flex items-center justify-between">
                    <div>
                      <h4 className="font-serif font-bold text-sm">Realtime Notifications</h4>
                      <p className="text-[10px] text-amber-200 mt-0.5">Alert Phone: +{alertPhone}</p>
                    </div>
                    <Link
                      to="/admin/settings"
                      onClick={() => setShowNotificationsMenu(false)}
                      className="text-[10px] bg-white/20 hover:bg-white/30 px-2.5 py-1 rounded-full text-white font-semibold transition-colors"
                    >
                      Config
                    </Link>
                  </div>

                  <div className="max-h-80 overflow-y-auto divide-y divide-gray-100 p-1">
                    {recentNotifications.length === 0 ? (
                      <div className="p-6 text-center text-xs text-gray-400">
                        No pending alerts. You're all caught up!
                      </div>
                    ) : (
                      recentNotifications.map((notif, idx) => (
                        <Link
                          key={idx}
                          to={notif.link}
                          onClick={() => setShowNotificationsMenu(false)}
                          className="p-3 hover:bg-[#FAF6F0] transition-colors flex items-start gap-3 rounded-xl block"
                        >
                          <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${
                            notif.type === 'ORDER' ? 'bg-amber-100 text-amber-800' : 'bg-rose-100 text-rose-800'
                          }`}>
                            {notif.type === 'ORDER' ? <Package className="w-4 h-4" /> : <Users className="w-4 h-4" />}
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="text-xs font-bold text-gray-800 truncate">{notif.title}</p>
                            <p className="text-[11px] text-gray-500 truncate">{notif.subtitle}</p>
                            <span className="text-[9px] text-[#C8922A] font-semibold mt-1 inline-block">{notif.time}</span>
                          </div>
                          <span className="w-2 h-2 rounded-full bg-rose-500 shrink-0 mt-1.5"></span>
                        </Link>
                      ))
                    )}
                  </div>

                  <div className="p-3 bg-gray-50 border-t border-gray-100 flex items-center justify-between text-xs">
                    <Link
                      to="/admin/leads"
                      onClick={() => setShowNotificationsMenu(false)}
                      className="font-bold text-[#8D1B1C] hover:underline"
                    >
                      Leads ({counts.leads})
                    </Link>
                    <a
                      href={`https://wa.me/${alertPhone.replace(/[^0-9]/g, '')}?text=${encodeURIComponent(`🔔 Prabhukul Admin WhatsApp Alert Connected!\nActive Number: +${alertPhone}\nYou will receive live customer inquiries and orders here.`)}`}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 font-bold text-emerald-700 bg-emerald-100 hover:bg-emerald-200 px-2.5 py-1 rounded-lg text-[11px] transition-colors"
                      title="Open WhatsApp with current alert status"
                    >
                      <MessageSquare className="w-3.5 h-3.5" /> Test WhatsApp
                    </a>
                    <Link
                      to="/admin/orders"
                      onClick={() => setShowNotificationsMenu(false)}
                      className="font-bold text-[#8D1B1C] hover:underline"
                    >
                      Orders ({counts.orders})
                    </Link>
                  </div>
                </div>
              )}
            </div>

            {/* Visit Website button (desktop) */}
            <a
              href="/"
              target="_blank"
              rel="noopener noreferrer"
              className="hidden sm:flex items-center gap-1.5 text-[11px] font-bold border border-[#8D1B1C]/30 text-[#8D1B1C] px-3 py-1.5 rounded-lg hover:bg-[#8D1B1C] hover:text-white transition-all"
            >
              <ExternalLink className="w-3 h-3" /> Visit Site
            </a>

            {/* Admin avatar */}
            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-[#8D1B1C] to-[#3E0F12] flex items-center justify-center text-[#E6B747] font-bold text-sm shadow-md">
              A
            </div>
          </div>
        </header>

        {/* Page content */}
        <main className="flex-1 p-5 lg:p-7">
          <div className="max-w-[1400px] mx-auto">
            <Outlet key={syncTick} />
          </div>
        </main>
      </div>
    </div>
  );
}

