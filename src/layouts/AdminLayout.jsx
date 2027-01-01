import React, { useState, useEffect, useRef } from 'react';
import { Link, Outlet, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { 
  LayoutDashboard, Home, ShoppingBag, FolderHeart, FileImage,
  BookOpen, MessageSquare, HelpCircle, Image, Phone, Award,
  Settings, LogOut, Menu, X, Search, Bell, ExternalLink,
  ChevronRight, Package, Users, Coins, UserCheck, Flame, CheckCircle, Clock,
  Globe, Sparkles
} from 'lucide-react';
import { checkAuth, logout, getAdminSettings, updateAdminActivity } from '../services/db';
import { db } from '../services/firebase';
import { collection, onSnapshot, query, orderBy, limit } from 'firebase/firestore';
import logoImg from '../assets/images/logo-transparent.png';

const menuItems = [
  { name: 'Dashboard',             path: '/admin/dashboard',      icon: LayoutDashboard, badgeKey: null, category: 'CORE' },
  { name: 'Orders',                path: '/admin/orders',         icon: Package,         badgeKey: 'orders', category: 'SALES' },
  { name: 'Smart Offers & Promos', path: '/admin/offers',         icon: Sparkles,        badgeKey: null, category: 'MARKETING' },
  { name: 'Unlockable Deals & VIP', path: '/admin/growth',        icon: Flame,           badgeKey: null, category: 'MARKETING' },
  { name: 'Enquiries / Leads',     path: '/admin/leads',          icon: Users,           badgeKey: 'leads', category: 'SALES' },
  { name: 'Customers & Loyalty',   path: '/admin/customers',      icon: UserCheck,       badgeKey: 'customers', category: 'SALES' },
  { name: 'Products Catalog',      path: '/admin/products',       icon: ShoppingBag,     badgeKey: null, category: 'CATALOG' },
  { name: 'Categories',          path: '/admin/categories',     icon: FolderHeart,     badgeKey: null, category: 'CATALOG' },
  { name: 'Homepage Sections',   path: '/admin/homepage',       icon: Home,            badgeKey: null, category: 'STOREFRONT' },
  { name: 'Search Console & SEO', path: '/admin/search-console', icon: Globe,           badgeKey: null, category: 'STOREFRONT' },
  { name: 'AI SEO Content Studio', path: '/admin/seo-studio',    icon: Sparkles,        badgeKey: null, category: 'STOREFRONT' },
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
      className={`group relative flex items-center justify-between px-3.5 py-2.5 rounded-r-full transition-colors text-xs font-medium ${
        isActive
          ? 'bg-[#E8F0FE] text-[#1A73E8] font-semibold'
          : 'text-[#3C4043] hover:bg-[#F1F3F4] hover:text-[#202124]'
      }`}
    >
      <div className="flex items-center gap-3">
        <Icon className={`w-4 h-4 shrink-0 transition-colors ${isActive ? 'text-[#1A73E8]' : 'text-[#5F6368]'}`} />
        <span className="tracking-normal">{item.name}</span>
      </div>

      <div className="flex items-center gap-1.5">
        {badgeCount > 0 && (
          <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-[#1A73E8] text-white">
            {badgeCount > 99 ? '99+' : badgeCount}
          </span>
        )}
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

  // Track seen IDs in localStorage so badges clear once admin opens that section
  const getSeenSet = (key) => {
    try {
      return new Set(JSON.parse(localStorage.getItem(key) || '[]'));
    } catch {
      return new Set();
    }
  };
  const markAllSeen = (key, ids) => {
    try {
      const s = getSeenSet(key);
      ids.forEach((id) => s.add(id));
      localStorage.setItem(key, JSON.stringify([...s]));
    } catch {}
  };

  // Clear badge when admin visits Orders, Leads, or Customers
  useEffect(() => {
    if (location.pathname.startsWith('/admin/orders')) {
      setCounts((prev) => ({ ...prev, orders: 0 }));
    } else if (location.pathname.startsWith('/admin/leads')) {
      setCounts((prev) => ({ ...prev, leads: 0 }));
    } else if (location.pathname.startsWith('/admin/customers')) {
      setCounts((prev) => ({ ...prev, customers: 0 }));
    }
  }, [location.pathname]);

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
        const ids = snap.docs.map(d => d.id);
        if (window.location.pathname.startsWith('/admin/leads')) {
          markAllSeen('prabhukul_seen_leads', ids);
          setCounts(prev => ({ ...prev, leads: 0 }));
        } else {
          const seen = getSeenSet('prabhukul_seen_leads');
          const unreadLeads = snap.docs.filter(d => !seen.has(d.id) && (d.data().status || 'New') === 'New').length;
          setCounts(prev => ({ ...prev, leads: unreadLeads }));
        }
        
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
        const ids = snap.docs.map(d => d.id);
        if (window.location.pathname.startsWith('/admin/orders')) {
          markAllSeen('prabhukul_seen_orders', ids);
          setCounts(prev => ({ ...prev, orders: 0 }));
        } else {
          const seen = getSeenSet('prabhukul_seen_orders');
          const unseenOrders = snap.docs.filter(d => !seen.has(d.id)).length;
          setCounts(prev => ({ ...prev, orders: unseenOrders }));
        }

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
    <div className="flex flex-col h-full bg-white border-r border-[#E0E0E0] text-[#3C4043] select-none">
      {/* Brand Header */}
      <div className="h-16 px-5 border-b border-[#E0E0E0] flex items-center justify-between shrink-0">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg overflow-hidden bg-[#F8F9FA] border border-[#DADCE0] p-1 flex items-center justify-center shrink-0">
            <img loading="lazy" decoding="async" src={logoImg} alt="Prabhukul" className="w-full h-full object-contain" />
          </div>
          <div>
            <h1 className="font-normal text-sm text-[#202124] tracking-tight leading-none">
              Prabhukul <span className="text-[#5F6368] font-normal text-xs">Admin</span>
            </h1>
          </div>
        </div>
        {onClose && (
          <button onClick={onClose} className="text-[#5F6368] hover:text-[#202124] lg:hidden p-1 rounded-full hover:bg-[#F1F3F4]">
            <X className="w-5 h-5" />
          </button>
        )}
      </div>

      {/* Nav with Google-style Material Pills */}
      <nav className="flex-1 overflow-y-auto px-2 py-3 space-y-0.5 scrollbar-thin">
        {['CORE', 'SALES', 'CATALOG', 'STOREFRONT', 'SETTINGS'].map(cat => {
          const catItems = menuItems.filter(m => m.category === cat);
          if (catItems.length === 0) return null;

          const catLabels = {
            CORE: 'Main',
            SALES: 'Sales & Growth',
            CATALOG: 'Catalog',
            STOREFRONT: 'Storefront & Content',
            SETTINGS: 'System'
          };

          return (
            <div key={cat} className="space-y-0.5 pt-3 first:pt-0">
              <div className="text-[11px] font-medium text-[#5F6368] px-3.5 py-1 flex items-center justify-between">
                <span>{catLabels[cat]}</span>
                {cat === 'SALES' && totalNewAlerts > 0 && (
                  <span className="text-[10px] text-[#1A73E8] font-semibold bg-[#E8F0FE] px-2 py-0.2 rounded-full">
                    {totalNewAlerts}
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
      <div className="p-3 mx-2 mb-2 rounded-xl bg-[#F8F9FA] border border-[#E0E0E0]">
        <div className="flex items-center justify-between text-[11px] text-[#5F6368]">
          <span>Alerts Connected</span>
          <span className="w-2 h-2 rounded-full bg-[#1E8E3E]"></span>
        </div>
        <p className="font-mono text-xs text-[#202124] font-medium mt-1">+{alertPhone}</p>
      </div>

      {/* Bottom Actions */}
      <div className="px-2 py-3 border-t border-[#E0E0E0] shrink-0 space-y-0.5">
        <a
          href="/"
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center gap-3 px-3.5 py-2 rounded-r-full text-[#3C4043] hover:text-[#202124] hover:bg-[#F1F3F4] transition-all text-xs font-medium"
        >
          <ExternalLink className="w-4 h-4 text-[#5F6368]" />
          <span>Live Store</span>
        </a>
        <button
          onClick={handleLogout}
          className="w-full flex items-center gap-3 px-3.5 py-2 rounded-r-full text-[#3C4043] hover:text-[#D93025] hover:bg-[#FCE8E6] transition-all text-xs font-medium"
        >
          <LogOut className="w-4 h-4 text-[#5F6368]" />
          <span>Sign Out</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="h-screen w-screen overflow-hidden flex bg-[#F8F9FA] font-sans text-[#202124]">

      {/* Desktop Sidebar - Collapsible with 3-slash button */}
      <aside 
        className={`hidden lg:flex flex-col shrink-0 h-screen z-40 select-none transition-all duration-300 ease-in-out overflow-hidden ${
          sidebarCollapsed ? 'w-0' : 'w-64'
        }`}
      >
        <Sidebar />
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div className="fixed inset-0 bg-black/40 backdrop-blur-xs" onClick={() => setMobileOpen(false)} />
          <aside className="relative w-64 h-full shadow-2xl">
            <Sidebar onClose={() => setMobileOpen(false)} />
          </aside>
        </div>
      )}

      {/* Main content */}
      <div className="flex-1 h-screen overflow-y-auto overflow-x-hidden flex flex-col min-w-0 bg-[#F8F9FA]">

        {/* Top Header - Google Style Clean Bar */}
        <header className="h-16 bg-white sticky top-0 z-30 border-b border-[#E0E0E0] flex items-center justify-between px-3 sm:px-6 shrink-0">
          <div className="flex items-center gap-2 sm:gap-4 min-w-0">
            {/* 3-slash hamburger toggle for both mobile drawer and desktop collapse */}
            <button
              onClick={() => {
                if (window.innerWidth < 1024) {
                  setMobileOpen(true);
                } else {
                  setSidebarCollapsed(!sidebarCollapsed);
                }
              }}
              title={sidebarCollapsed ? "Show Sidebar" : "Hide Sidebar"}
              className="p-2 rounded-full text-[#5F6368] hover:bg-[#F1F3F4] hover:text-[#202124] transition-colors cursor-pointer shrink-0"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-2 text-sm text-[#5F6368] min-w-0">
              <span className="text-[#202124] font-medium text-sm sm:text-base truncate">{currentPageName}</span>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-4 shrink-0">
            {/* Search */}
            <div className="hidden md:flex items-center bg-[#EDF2FC] hover:bg-[#E4ECFA] focus-within:bg-white focus-within:shadow-md border border-transparent focus-within:border-[#1A73E8] rounded-full px-4 py-2 w-72 transition-all">
              <Search className="w-4 h-4 text-[#5F6368] mr-2 shrink-0" />
              <input
                type="text"
                placeholder="Search orders, leads, products..."
                className="bg-transparent border-none outline-none text-xs w-full text-[#202124] placeholder-[#5F6368]"
              />
            </div>

            {/* Notification Bell */}
            <div className="relative" ref={notifDropdownRef}>
              <button 
                onClick={() => setShowNotificationsMenu(!showNotificationsMenu)}
                className="relative p-2 text-[#5F6368] hover:text-[#202124] transition-colors rounded-full hover:bg-[#F1F3F4]"
                title="Notifications"
              >
                <Bell className="w-5 h-5" />
                {totalNewAlerts > 0 && (
                  <span className="absolute top-1 right-1 w-2 h-2 bg-[#D93025] rounded-full" />
                )}
              </button>

              {/* Notification Popover Menu */}
              {showNotificationsMenu && (
                <div className="fixed sm:absolute inset-x-2 sm:inset-x-auto right-0 sm:right-0 top-16 sm:top-auto sm:mt-2 w-auto sm:w-96 max-w-[calc(100vw-16px)] bg-white rounded-2xl shadow-2xl border border-[#DADCE0] z-50 overflow-hidden text-left animate-in fade-in duration-150">
                  <div className="p-4 bg-white border-b border-[#E0E0E0] flex items-center justify-between">
                    <div>
                      <h4 className="font-medium text-sm text-[#202124]">Notifications</h4>
                      <p className="text-[11px] text-[#5F6368] mt-0.5">Alert Phone: +{alertPhone}</p>
                    </div>
                    <Link
                      to="/admin/settings"
                      onClick={() => setShowNotificationsMenu(false)}
                      className="text-xs text-[#1A73E8] font-medium hover:underline"
                    >
                      Settings
                    </Link>
                  </div>

                  <div className="max-h-80 overflow-y-auto divide-y divide-[#F1F3F4] p-1">
                    {recentNotifications.length === 0 ? (
                      <div className="p-6 text-center text-xs text-[#5F6368]">
                        No pending alerts. You're all caught up!
                      </div>
                    ) : (
                      recentNotifications.map((notif, idx) => (
                        <Link
                          key={idx}
                          to={notif.link}
                          onClick={() => setShowNotificationsMenu(false)}
                          className="p-3 hover:bg-[#F8F9FA] transition-colors flex items-start gap-3 rounded-xl block"
                        >
                          <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${
                            notif.type === 'ORDER' ? 'bg-[#E8F0FE] text-[#1A73E8]' : 'bg-[#FEF7E0] text-[#B06000]'
                          }`}>
                            {notif.type === 'ORDER' ? <Package className="w-4 h-4" /> : <Users className="w-4 h-4" />}
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="text-xs font-medium text-[#202124] truncate">{notif.title}</p>
                            <p className="text-[11px] text-[#5F6368] truncate">{notif.subtitle}</p>
                            <span className="text-[10px] text-[#5F6368] mt-1 inline-block">{notif.time}</span>
                          </div>
                        </Link>
                      ))
                    )}
                  </div>

                  <div className="p-3 bg-[#F8F9FA] border-t border-[#E0E0E0] flex items-center justify-between text-xs">
                    <Link
                      to="/admin/leads"
                      onClick={() => setShowNotificationsMenu(false)}
                      className="font-medium text-[#1A73E8] hover:underline"
                    >
                      Leads ({counts.leads})
                    </Link>
                    <Link
                      to="/admin/orders"
                      onClick={() => setShowNotificationsMenu(false)}
                      className="font-medium text-[#1A73E8] hover:underline"
                    >
                      Orders ({counts.orders})
                    </Link>
                  </div>
                </div>
              )}
            </div>

            {/* Visit Store Button */}
            <a
              href="/"
              target="_blank"
              rel="noopener noreferrer"
              className="hidden sm:inline-flex items-center gap-1.5 text-xs font-medium border border-[#DADCE0] text-[#3C4043] px-3.5 py-1.5 rounded-full hover:bg-[#F8F9FA] transition-all bg-white"
            >
              <span>Visit Store</span>
              <ExternalLink className="w-3.5 h-3.5 text-[#5F6368]" />
            </a>

            {/* Account Icon / DP */}
            <Link 
              to="/admin/settings"
              title="Admin Profile Settings"
              className="w-8 h-8 rounded-full bg-[#1A73E8] border border-[#DADCE0] overflow-hidden flex items-center justify-center text-white font-medium text-xs hover:ring-2 hover:ring-[#1A73E8]/50 transition-all cursor-pointer shrink-0"
            >
              {adminSettings.adminAvatar ? (
                <img src={adminSettings.adminAvatar} alt="Admin" className="w-full h-full object-cover" />
              ) : (
                <span>{adminSettings.adminUsername?.charAt(0).toUpperCase() || 'A'}</span>
              )}
            </Link>
          </div>
        </header>

        {/* Page content */}
        <main className="flex-1 p-3 sm:p-6 md:p-8">
          <div className="max-w-6xl mx-auto">
            <Outlet key={syncTick} />
          </div>
        </main>
      </div>
    </div>
  );
}

